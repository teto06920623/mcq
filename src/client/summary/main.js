export default String.raw`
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
  openLocalBtn: document.getElementById('open-local-btn'),
  emptyOpenBtn: document.getElementById('empty-open-btn'),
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

var currentDocId = null;
var summaries = [];
var palmReject = true;
var metaTimer = null;

function setStatus(text, kind) {
  els.saveStatus.textContent = text;
  els.saveStatus.className = 'tb-status' + (kind ? ' ' + kind : '');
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
      getMeta(currentDocId).then(function (m) {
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
    metaTimer = setTimeout(function () {
      saveMeta(currentDocId, { lastPage: page, updatedAt: Date.now() }).catch(function () {});
    }, 300);
  },
  onError: function (err) {
    console.error(err);
    els.emptyCard.style.display = 'block';
    els.emptyTitle.textContent = 'تعذّر فتح ملف الـ PDF';
    els.emptyDesc.textContent = err && err.message ? err.message : 'تحقق من الملف أو اختر ملف PDF من جهازك.';
    setStatus('تعذّر التحميل', 'error');
  }
});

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

function openSummaryEntry(entry) {
  if (!entry) return;
  currentDocId = entry.id;
  inkEngine.setDoc(entry.id);
  setStatus('جارٍ التحميل...', 'saving');

  if (entry.hasRemote && entry.pdfUrl) {
    viewer.loadFromUrl(entry.pdfUrl);
    return;
  }

  getLocalFile(entry.id).then(function (saved) {
    if (saved && saved.blob) {
      setStatus('تم الفتح من ذاكرة المتصفح', '');
      viewer.loadFromBlob(saved.blob);
    } else {
      viewer.destroy();
      els.pageCount.textContent = '0';
      els.pageInput.value = '1';
      els.emptyCard.style.display = 'block';
      els.emptyTitle.textContent = entry.title;
      els.emptyDesc.textContent = 'اختر ملف PDF من جهازك لهذا الملخص. سيتم تخزينه محلياً في المتصفح مع كل ملاحظاتك المرسومة.';
      setStatus('في انتظار ملف PDF', '');
    }
  }).catch(function () {
    els.emptyCard.style.display = 'block';
    setStatus('في انتظار ملف PDF', '');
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
    })
    .catch(function (err) {
      console.warn('Could not persist PDF blob:', err);
      setStatus('مفتوح للجلسة فقط (مساحة المتصفح لا تكفي)', 'error');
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
  if (!confirm('هل تريد مسح كل الرسوم في الصفحة ' + p + '؟')) return;
  inkEngine.clearPage(p);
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
  var found = summaries.filter(function (s) { return s.id === id; })[0];
  openSummaryEntry(found);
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
      });
    } catch (e) {
      alert('تعذّر قراءة ملف الملاحظات JSON.');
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

fetch('/api/summaries')
  .then(function (res) {
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  })
  .then(function (list) {
    summaries = Array.isArray(list) ? list : [];
    els.summarySelect.innerHTML = '';
    summaries.forEach(function (s) {
      var opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.title;
      els.summarySelect.appendChild(opt);
    });
    if (summaries.length) {
      openSummaryEntry(summaries[0]);
    }
  })
  .catch(function (err) {
    console.error('Failed loading summaries list:', err);
    setStatus('تعذّر تحميل قائمة الملخصات', 'error');
  });
`;
