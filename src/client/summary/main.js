export default String.raw`
import { showToast, confirmDialog } from '/js/shared/notify.js';
import {
  getAllDocStrokes,
  importDocStrokes,
  saveLocalFile,
  getLocalFile,
  saveMeta,
  getMeta
} from '/js/summary/db.js';
import { createInkEngine } from '/js/summary/ink-engine.js';
import { createPdfViewer } from '/js/summary/pdf-viewer.js';

var els = {
  summarySelect: document.getElementById('summary-select'),
  kindBtns: Array.prototype.slice.call(document.querySelectorAll('.kind-btn')),
  openLocalBtn: document.getElementById('open-local-btn'),
  openDriveLink: document.getElementById('open-drive-link'),
  emptyOpenBtn: document.getElementById('empty-open-btn'),
  emptyDriveLink: document.getElementById('empty-drive-link'),
  fileInput: document.getElementById('pdf-file-input'),
  toolBtns: Array.prototype.slice.call(document.querySelectorAll('.tool-btn')),
  swatches: Array.prototype.slice.call(document.querySelectorAll('.swatch')),
  strokeWidth: document.getElementById('stroke-width'),
  widthVal: document.getElementById('width-val'),
  palmBtn: document.getElementById('palm-toggle-btn'),
  undoBtn: document.getElementById('undo-btn'),
  redoBtn: document.getElementById('redo-btn'),
  clearPageBtn: document.getElementById('clear-page-btn'),
  prevPageBtn: document.getElementById('prev-page-btn'),
  nextPageBtn: document.getElementById('next-page-btn'),
  pageInput: document.getElementById('page-input'),
  pageCount: document.getElementById('page-count'),
  zoomOutBtn: document.getElementById('zoom-out-btn'),
  zoomInBtn: document.getElementById('zoom-in-btn'),
  zoomVal: document.getElementById('zoom-val'),
  fitWidthBtn: document.getElementById('fit-width-btn'),
  exportBtn: document.getElementById('export-notes-btn'),
  importBtn: document.getElementById('import-notes-btn'),
  importInput: document.getElementById('notes-import-input'),
  saveStatus: document.getElementById('save-status'),
  scroller: document.getElementById('pdf-scroller'),
  pagesEl: document.getElementById('pdf-pages'),
  emptyCard: document.getElementById('reader-empty'),
  emptyTitle: document.getElementById('empty-title'),
  emptyDesc: document.getElementById('empty-desc')
};

var subjects = [];
var currentSubject = null;
var currentKind = 'summary';
var currentDocId = null;
var loadToken = 0;
var palmReject = true;
var metaTimer = null;

function setStatus(text, kind) {
  els.saveStatus.textContent = text;
  els.saveStatus.className = 'tb-status' + (kind ? ' ' + kind : '');
}

function kindLabel(kind) {
  return kind === 'lectures' ? 'المحاضرات' : 'الملخص';
}

function makeDocId(subjectId, kind) {
  return subjectId + '__' + kind;
}

function getDriveViewUrl(subject, kind) {
  if (!subject) return null;
  return kind === 'lectures' ? subject.lecturesViewUrl : subject.summaryViewUrl;
}

function hasRemoteMaterial(subject, kind) {
  if (!subject) return false;
  return kind === 'lectures' ? Boolean(subject.hasLectures) : Boolean(subject.hasSummary);
}

function setDriveLinks(url) {
  if (url) {
    els.openDriveLink.href = url;
    els.openDriveLink.hidden = false;
    els.emptyDriveLink.href = url;
    els.emptyDriveLink.hidden = false;
  } else {
    els.openDriveLink.hidden = true;
    els.openDriveLink.removeAttribute('href');
    els.emptyDriveLink.hidden = true;
    els.emptyDriveLink.removeAttribute('href');
  }
}

function updateKindButtons() {
  els.kindBtns.forEach(function (btn) {
    btn.classList.toggle('active', btn.dataset.kind === currentKind);
  });
}

function syncUrl() {
  if (!currentSubject) return;
  var q = '?subject=' + encodeURIComponent(currentSubject.id) + '&kind=' + encodeURIComponent(currentKind);
  window.history.replaceState({}, '', '/summary' + q);
}

function hasPdfMagic(bytes) {
  if (!bytes || bytes.length < 4) return false;
  for (var i = 0; i <= bytes.length - 4; i++) {
    if (bytes[i] === 0x25 && bytes[i + 1] === 0x50 && bytes[i + 2] === 0x44 && bytes[i + 3] === 0x46) {
      return true;
    }
  }
  return false;
}

function probePdfEndpoint(proxyUrl) {
  var controller = new AbortController();
  var abortedByUs = false;

  return fetch(proxyUrl, {
    method: 'GET',
    headers: { Range: 'bytes=0-1023' },
    signal: controller.signal
  }).then(function (res) {
    var ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok) {
      return res.json().catch(function () { return {}; }).then(function (body) {
        return {
          ok: false,
          code: body.error || 'HTTP_ERROR',
          message: body.message || ('تعذّر جلب الملف (HTTP ' + res.status + ').'),
          driveUrl: body.driveUrl || null
        };
      });
    }
    if (ct.indexOf('text/html') !== -1) {
      abortedByUs = true;
      controller.abort();
      return {
        ok: false,
        code: 'DRIVE_HTML_RESPONSE',
        message: 'Google Drive أرجع صفحة HTML بدلاً من ملف PDF.'
      };
    }
    if (!res.body || !res.body.getReader) {
      return { ok: true };
    }
    var reader = res.body.getReader();
    return reader.read().then(function (chunk) {
      var valid = hasPdfMagic(chunk && chunk.value) || ct.indexOf('application/pdf') !== -1;
      abortedByUs = true;
      try { reader.cancel(); } catch (e) {}
      try { controller.abort(); } catch (e) {}
      if (valid) return { ok: true };
      return {
        ok: false,
        code: 'INVALID_PDF',
        message: 'الرابط لم يرجع ملف PDF صالحاً.'
      };
    });
  }).catch(function (err) {
    if (abortedByUs) return { ok: true };
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: err && err.message ? err.message : 'تعذّر الاتصال برابط الملف.'
    };
  });
}

var inkEngine = createInkEngine({
  scroller: els.scroller,
  onStatus: setStatus,
  onUndoChange: function (canUndo, canRedo) {
    els.undoBtn.disabled = !canUndo;
    els.redoBtn.disabled = !canRedo;
  }
});

var viewer = createPdfViewer({
  scroller: els.scroller,
  pagesEl: els.pagesEl,
  inkEngine: inkEngine,
  onReady: function (info) {
    els.emptyCard.style.display = 'none';
    els.pageCount.textContent = String(info.numPages);
    els.pageInput.max = String(info.numPages);
    els.pageInput.value = '1';
    els.zoomVal.textContent = Math.round(info.scale * 100) + '%';
    setStatus('جاهز', '');

    if (currentDocId) {
      var docIdAtLoad = currentDocId;
      getMeta(docIdAtLoad).then(function (m) {
        if (currentDocId !== docIdAtLoad) return;
        if (m && m.lastPage && m.lastPage > 1 && m.lastPage <= info.numPages) {
          viewer.goToPage(m.lastPage);
        }
      });
    }
  },
  onPageChange: function (page, total) {
    els.pageInput.value = String(page);
    els.pageCount.textContent = String(total);
    if (!currentDocId) return;
    if (metaTimer) clearTimeout(metaTimer);
    var docIdAtScroll = currentDocId;
    metaTimer = setTimeout(function () {
      saveMeta(docIdAtScroll, { lastPage: page, updatedAt: Date.now() }).catch(function () {});
    }, 300);
  },
  onError: function (err) {
    console.error(err);
    els.emptyCard.style.display = 'block';
    els.emptyTitle.textContent = 'تعذّر عرض ملف الـ PDF';
    els.emptyDesc.textContent = (err && err.message) ? err.message : 'تحقق من صلاحيات رابط Google Drive أو اختر الملف من جهازك.';
    setStatus('تعذّر التحميل', 'error');
    showToast('تعذّر بث الملف داخل القارئ؛ يمكنك فتحه على Drive أو اختياره من جهازك.', { type: 'error', duration: 5000 });
  }
});

function showEmptyState(title, desc) {
  viewer.destroy();
  els.pageCount.textContent = '0';
  els.pageInput.value = '1';
  els.emptyCard.style.display = 'block';
  els.emptyTitle.textContent = title;
  els.emptyDesc.textContent = desc;
}

function selectTool(tool) {
  inkEngine.setTool(tool);
  els.scroller.setAttribute('data-tool', tool);
  els.toolBtns.forEach(function (b) {
    b.classList.toggle('active', b.dataset.tool === tool);
  });
}

function selectColor(color) {
  inkEngine.setColor(color);
  els.swatches.forEach(function (s) {
    s.classList.toggle('active', s.dataset.color === color);
  });
}

function updateZoomLabel(scale) {
  els.zoomVal.textContent = Math.round(scale * 100) + '%';
}

function openMaterial(subject, kind, notifyIfMissing) {
  if (!subject) return;
  currentSubject = subject;
  currentKind = kind === 'lectures' ? 'lectures' : 'summary';
  currentDocId = makeDocId(subject.id, currentKind);
  inkEngine.setDoc(currentDocId);
  els.summarySelect.value = subject.id;
  updateKindButtons();
  syncUrl();

  var myToken = ++loadToken;
  var driveViewUrl = getDriveViewUrl(subject, currentKind);
  setDriveLinks(driveViewUrl);

  var label = kindLabel(currentKind);
  setStatus('جارٍ التحميل...', 'saving');

  if (hasRemoteMaterial(subject, currentKind)) {
    var proxyUrl = '/api/pdf/' + encodeURIComponent(subject.id) + '/' + encodeURIComponent(currentKind);
    probePdfEndpoint(proxyUrl).then(function (probe) {
      if (myToken !== loadToken) return;
      if (probe.ok) {
        viewer.loadFromUrl(proxyUrl);
        return;
      }

      var openUrl = probe.driveUrl || driveViewUrl;
      getLocalFile(currentDocId).then(function (saved) {
        if (myToken !== loadToken) return;
        if (saved && saved.blob) {
          setStatus('تم الفتح من ذاكرة المتصفح', '');
          viewer.loadFromBlob(saved.blob);
          showToast('تعذّر بث ملف Drive مباشرة، تم فتح النسخة المحفوظة على جهازك.', {
            type: 'warning',
            duration: 5000
          });
        } else {
          showEmptyState(subject.title + ' — ' + label, probe.message);
          setStatus('تعذّر البث من Drive', 'error');
          showToast(probe.message, {
            type: 'warning',
            duration: 6000,
            actionLabel: openUrl ? 'فتح على Drive' : null,
            onAction: openUrl ? function () { window.open(openUrl, '_blank', 'noopener'); } : null
          });
        }
      });
    });
    return;
  }

  getLocalFile(currentDocId).then(function (saved) {
    if (myToken !== loadToken) return;
    if (saved && saved.blob) {
      setStatus('تم الفتح من ذاكرة المتصفح', '');
      viewer.loadFromBlob(saved.blob);
    } else {
      showEmptyState(
        subject.title + ' — ' + label,
        'جارٍ إضافة رابط ' + label + ' لهذه المادة. يمكنك مؤقتاً اختيار ملف PDF من جهازك وحفظه مع رسوماتك محلياً.'
      );
      setStatus('قيد الإضافة', '');
      if (notifyIfMissing) {
        showToast('جارٍ إضافة ' + label + ' لمادة ' + subject.title + '.', { type: 'info' });
      }
    }
  }).catch(function () {
    if (myToken !== loadToken) return;
    showEmptyState(subject.title + ' — ' + label, 'جارٍ إضافة ' + label + ' لهذه المادة.');
    setStatus('قيد الإضافة', '');
  });
}

function handleLocalFile(file) {
  if (!file) return;
  if (!currentDocId) {
    currentDocId = 'local-' + file.name.replace(/\W+/g, '_').toLowerCase();
    inkEngine.setDoc(currentDocId);
  }
  setStatus('جارٍ فتح الملف...', 'saving');
  viewer.loadFromBlob(file);

  saveLocalFile(currentDocId, file)
    .then(function () {
      setStatus('تم حفظ الملف محلياً', '');
      showToast('تم حفظ الملف محلياً في المتصفح مع رسوماتك.', { type: 'success', duration: 3000 });
    })
    .catch(function (err) {
      console.warn('Could not persist PDF blob:', err);
      setStatus('مفتوح للجلسة فقط', 'error');
      showToast('الملف مفتوح للجلسة فقط لأن مساحة المتصفح لا تكفي لحفظه.', { type: 'warning', duration: 5000 });
    });
}

els.toolBtns.forEach(function (btn) {
  btn.addEventListener('click', function () { selectTool(btn.dataset.tool); });
});

els.swatches.forEach(function (sw) {
  sw.addEventListener('click', function () { selectColor(sw.dataset.color); });
});

els.strokeWidth.addEventListener('input', function () {
  var val = parseFloat(els.strokeWidth.value);
  els.widthVal.textContent = String(val);
  inkEngine.setWidth(val);
});

els.palmBtn.addEventListener('click', function () {
  palmReject = !palmReject;
  inkEngine.setPalmReject(palmReject);
  els.palmBtn.classList.toggle('active', palmReject);
  els.palmBtn.textContent = palmReject ? 'قلم فقط' : 'قلم + لمس';
});

els.undoBtn.addEventListener('click', function () { inkEngine.undo(); });
els.redoBtn.addEventListener('click', function () { inkEngine.redo(); });

els.clearPageBtn.addEventListener('click', function () {
  var p = viewer.getActivePage();
  if (!viewer.getNumPages()) return;
  confirmDialog({
    badge: 'مسح الصفحة',
    title: 'مسح كل الرسوم في الصفحة ' + p + '؟',
    message: 'يمكنك التراجع بعد المسح بزر Undo ما لم تُغلق الصفحة.',
    confirmText: 'مسح',
    cancelText: 'إلغاء',
    danger: true
  }).then(function (ok) {
    if (!ok) return;
    inkEngine.clearPage(p);
  });
});

els.openLocalBtn.addEventListener('click', function () { els.fileInput.click(); });
els.emptyOpenBtn.addEventListener('click', function () { els.fileInput.click(); });
els.fileInput.addEventListener('change', function () {
  if (els.fileInput.files && els.fileInput.files[0]) {
    handleLocalFile(els.fileInput.files[0]);
  }
  els.fileInput.value = '';
});

els.prevPageBtn.addEventListener('click', function () {
  viewer.goToPage(viewer.getActivePage() - 1);
});
els.nextPageBtn.addEventListener('click', function () {
  viewer.goToPage(viewer.getActivePage() + 1);
});
els.pageInput.addEventListener('change', function () {
  var n = parseInt(els.pageInput.value, 10);
  if (!isNaN(n)) viewer.goToPage(n);
});

els.zoomOutBtn.addEventListener('click', function () {
  updateZoomLabel(viewer.setScale(viewer.getScale() - 0.15));
});
els.zoomInBtn.addEventListener('click', function () {
  updateZoomLabel(viewer.setScale(viewer.getScale() + 0.15));
});
els.fitWidthBtn.addEventListener('click', function () {
  updateZoomLabel(viewer.fitWidth());
});

els.summarySelect.addEventListener('change', function () {
  var id = els.summarySelect.value;
  var found = subjects.filter(function (s) { return s.id === id; })[0];
  openMaterial(found, currentKind, true);
});

els.kindBtns.forEach(function (btn) {
  btn.addEventListener('click', function () {
    if (!currentSubject) return;
    var nextKind = btn.dataset.kind;
    if (nextKind === currentKind) return;
    openMaterial(currentSubject, nextKind, true);
  });
});

els.exportBtn.addEventListener('click', function () {
  if (!currentDocId) return;
  getAllDocStrokes(currentDocId).then(function (pages) {
    var payload = JSON.stringify({
      version: 1,
      docId: currentDocId,
      exportedAt: new Date().toISOString(),
      pages: pages
    });
    var blob = new Blob([payload], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = currentDocId + '-notes.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast('تم تصدير الملاحظات بنجاح.', { type: 'success', duration: 2800 });
  });
});

els.importBtn.addEventListener('click', function () { els.importInput.click(); });
els.importInput.addEventListener('change', function () {
  var file = els.importInput.files && els.importInput.files[0];
  els.importInput.value = '';
  if (!file || !currentDocId) return;
  var reader = new FileReader();
  reader.onload = function () {
    try {
      var data = JSON.parse(String(reader.result || '{}'));
      if (!data.pages || typeof data.pages !== 'object') throw new Error('تنسيق غير صالح');
      importDocStrokes(currentDocId, data.pages).then(function () {
        inkEngine.refreshAllPages();
        setStatus('تم استيراد الملاحظات', '');
        showToast('تم استيراد الملاحظات بنجاح.', { type: 'success', duration: 3000 });
      });
    } catch (e) {
      showToast('تعذّر قراءة ملف الملاحظات JSON.', { type: 'error' });
    }
  };
  reader.readAsText(file);
});

window.addEventListener('keydown', function (e) {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
  if (e.code === 'Space') {
    inkEngine.setSpacePan(true);
    e.preventDefault();
    return;
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    if (e.shiftKey) inkEngine.redo();
    else inkEngine.undo();
    return;
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
    e.preventDefault();
    inkEngine.redo();
    return;
  }
  var k = e.key.toLowerCase();
  if (k === 'p') selectTool('pen');
  else if (k === 'h') selectTool('highlighter');
  else if (k === 'e') selectTool('eraser');
  else if (k === 'v') selectTool('pan');
  else if (k === '+' || k === '=') updateZoomLabel(viewer.setScale(viewer.getScale() + 0.15));
  else if (k === '-') updateZoomLabel(viewer.setScale(viewer.getScale() - 0.15));
});

window.addEventListener('keyup', function (e) {
  if (e.code === 'Space') {
    inkEngine.setSpacePan(false);
  }
});

fetch('/api/subjects')
  .then(function (res) {
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  })
  .then(function (list) {
    subjects = Array.isArray(list) ? list : [];
    els.summarySelect.innerHTML = '';
    subjects.forEach(function (s) {
      var opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.title;
      els.summarySelect.appendChild(opt);
    });

    var params = new URLSearchParams(window.location.search);
    var reqSubj = params.get('subject');
    var reqKind = params.get('kind') === 'lectures' ? 'lectures' : 'summary';

    var chosen = reqSubj
      ? subjects.filter(function (s) { return s.id === reqSubj; })[0]
      : (subjects.filter(function (s) { return s.hasSummary || s.hasLectures; })[0] || subjects[0]);

    if (chosen) {
      openMaterial(chosen, reqKind, false);
    }
  })
  .catch(function (err) {
    console.error('Failed loading subjects:', err);
    setStatus('تعذّر تحميل المواد', 'error');
    showToast('تعذّر تحميل قائمة المواد من الـ Worker.', { type: 'error' });
  });
`;
