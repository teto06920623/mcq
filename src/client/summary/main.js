export default String.raw`
import { showToast, showDialog, confirmDialog } from '/js/shared/notify.js';
import { showLoader, updateLoader, hideLoader, isLoaderOpen } from '/js/shared/loader.js';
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

var PDF_CACHE_NAME = 'mcq-pdf-cache-v1';

var els = {
  navSummary: document.getElementById('nav-summary'),
  subjectHub: document.getElementById('subject-hub'),
  hubGrid: document.getElementById('hub-grid'),
  hubOpenLocalBtn: document.getElementById('hub-open-local-btn'),
  backToHubBtn: document.getElementById('back-to-hub-btn'),
  activeDocLabel: document.getElementById('active-doc-label'),
  openLocalBtn: document.getElementById('open-local-btn'),
  refreshPdfBtn: document.getElementById('refresh-pdf-btn'),
  openDriveLink: document.getElementById('open-drive-link'),
  emptyOpenBtn: document.getElementById('empty-open-btn'),
  emptyDriveLink: document.getElementById('empty-drive-link'),
  emptyBackBtn: document.getElementById('empty-back-btn'),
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

var CARD_THEMES = [
  { accent: '#38bdf8', glow: 'rgba(56, 189, 248, 0.28)', soft: 'rgba(56, 189, 248, 0.12)' },
  { accent: '#a78bfa', glow: 'rgba(167, 139, 250, 0.28)', soft: 'rgba(167, 139, 250, 0.13)' },
  { accent: '#34d399', glow: 'rgba(52, 211, 153, 0.26)', soft: 'rgba(52, 211, 153, 0.12)' },
  { accent: '#fbbf24', glow: 'rgba(251, 191, 36, 0.24)', soft: 'rgba(251, 191, 36, 0.12)' }
];

var subjects = [];
var cachedDocs = new Set();
var currentSubject = null;
var currentKind = 'summary';
var currentDocId = null;
var activeCacheUrl = null;
var viewMode = 'hub';
var loadToken = 0;
var activeProbeCtrl = null;
var palmReject = false;
var metaTimer = null;

function hasCacheApi() {
  return typeof window.caches !== 'undefined' && window.caches && typeof window.caches.open === 'function';
}

function makeCacheUrl(subjectId, kind) {
  return new URL(
    '/__pdf_cache__/' + encodeURIComponent(subjectId) + '/' + encodeURIComponent(kind),
    window.location.origin
  ).href;
}

function getSourceKey(subject, kind) {
  if (!subject) return '';
  return kind === 'lectures'
    ? (subject.lecturesCacheKey || subject.lecturesViewUrl || '')
    : (subject.summaryCacheKey || subject.summaryViewUrl || '');
}

function checkCachedPdf(cacheUrl, expectedKey) {
  if (!hasCacheApi() || !cacheUrl) return Promise.resolve({ ok: false });
  return window.caches.open(PDF_CACHE_NAME).then(function (cache) {
    return cache.match(cacheUrl).then(function (res) {
      if (!res) return { ok: false };
      var savedKey = '';
      try {
        savedKey = decodeURIComponent(res.headers.get('x-mcq-source-key') || '');
      } catch (e) {
        savedKey = '';
      }
      if (res.body && typeof res.body.cancel === 'function') {
        res.body.cancel().catch(function () {});
      }
      if (expectedKey && savedKey !== expectedKey) {
        return cache.delete(cacheUrl).catch(function () {}).then(function () {
          return { ok: false };
        });
      }
      var size = parseInt(res.headers.get('content-length') || '0', 10) || 0;
      return { ok: true, size: size };
    });
  }).catch(function () {
    return { ok: false };
  });
}

function refreshCachedDocs() {
  if (!hasCacheApi() || !subjects.length) return Promise.resolve();
  var nextSet = new Set();
  var jobs = [];

  subjects.forEach(function (subject) {
    ['lectures', 'summary'].forEach(function (kind) {
      if (!hasRemoteMaterial(subject, kind)) return;
      var url = makeCacheUrl(subject.id, kind);
      var key = getSourceKey(subject, kind);
      jobs.push(
        checkCachedPdf(url, key).then(function (hit) {
          if (hit && hit.ok) {
            nextSet.add(makeDocId(subject.id, kind));
          }
        })
      );
    });
  });

  return Promise.all(jobs).then(function () {
    cachedDocs = nextSet;
    if (viewMode === 'hub') {
      renderSubjectHub();
    }
  });
}

function setStatus(text, kind) {
  els.saveStatus.textContent = text;
  els.saveStatus.className = 'tb-status' + (kind ? ' ' + kind : '');
}

function kindLabel(kind) {
  return kind === 'lectures' ? 'المحاضرات' : 'ملخص / سيكشن';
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

function setRefreshBtnVisible(visible) {
  if (!els.refreshPdfBtn) return;
  els.refreshPdfBtn.hidden = !visible;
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

function setActiveDocLabel(text) {
  if (text) {
    els.activeDocLabel.textContent = text;
    els.activeDocLabel.title = text;
    els.activeDocLabel.hidden = false;
  } else {
    els.activeDocLabel.textContent = '';
    els.activeDocLabel.removeAttribute('title');
    els.activeDocLabel.hidden = true;
  }
}

function setViewMode(mode) {
  viewMode = mode === 'reader' ? 'reader' : 'hub';
  var isHub = viewMode === 'hub';
  document.body.classList.toggle('is-hub-mode', isHub);
  document.body.classList.toggle('is-reader-mode', !isHub);
  els.subjectHub.hidden = !isHub;
  els.scroller.hidden = isHub;
}

function syncUrl(subject, kind) {
  if (subject && kind) {
    var q = '?subject=' + encodeURIComponent(subject.id) + '&kind=' + encodeURIComponent(kind);
    window.history.replaceState({}, '', '/summary' + q);
  } else {
    window.history.replaceState({}, '', '/summary');
  }
}

function abortActiveProbe() {
  if (activeProbeCtrl) {
    try { activeProbeCtrl.abort(); } catch (e) {}
    activeProbeCtrl = null;
  }
}

function handleWorkerProgress(p) {
  if (!p) return;
  if (p.stage === 'engine') {
    updateLoader({
      stageKey: 'engine',
      stage: 'جارٍ تشغيل محرك PDFium...',
      indeterminate: true,
      detail: ''
    });
    return;
  }
  if (p.stage === 'read') {
    updateLoader({
      stageKey: 'read',
      stage: 'جارٍ قراءة الملف من الجهاز...',
      indeterminate: true,
      loaded: 0,
      total: p.total || 0
    });
    return;
  }
  if (p.stage === 'cache') {
    var hasCacheTotal = p.total > 0;
    var cachePct = hasCacheTotal ? Math.min(100, Math.round((p.loaded / p.total) * 100)) : null;
    updateLoader({
      stageKey: 'cache',
      stage: 'جارٍ فتح النسخة المحفوظة في الكاش...',
      indeterminate: !hasCacheTotal,
      percent: cachePct,
      loaded: p.loaded || 0,
      total: p.total || 0
    });
    return;
  }
  if (p.stage === 'download') {
    var hasTotal = p.total > 0;
    var pct = hasTotal ? Math.min(100, Math.round((p.loaded / p.total) * 100)) : null;
    updateLoader({
      stageKey: 'download',
      stage: 'جارٍ تحميل ملف الـ PDF...',
      indeterminate: !hasTotal,
      percent: pct,
      loaded: p.loaded || 0,
      total: p.total || 0
    });
    return;
  }
  if (p.stage === 'parse') {
    updateLoader({
      stageKey: 'parse',
      stage: 'جارٍ تجهيز الصفحات داخل المحرك...',
      indeterminate: false,
      percent: 100,
      loaded: p.total || p.loaded || 0,
      total: p.total || p.loaded || 0
    });
  }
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

function parseTotalFromResponse(res) {
  var cr = res.headers.get('content-range');
  if (cr) {
    var m = cr.match(/\/(\d+)\s*$/);
    if (m) return parseInt(m[1], 10) || 0;
  }
  if (res.status === 200 && !res.headers.get('content-encoding')) {
    var cl = res.headers.get('content-length');
    if (cl) return parseInt(cl, 10) || 0;
  }
  return 0;
}

function probePdfEndpoint(proxyUrl, externalSignal) {
  var controller = new AbortController();
  var abortedByUs = false;
  var abortedByUser = false;
  var totalBytes = 0;

  function onExternalAbort() {
    abortedByUser = true;
    try { controller.abort(); } catch (e) {}
  }

  if (externalSignal) {
    if (externalSignal.aborted) {
      return Promise.resolve({ ok: false, aborted: true });
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  function cleanup() {
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }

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
    totalBytes = parseTotalFromResponse(res);
    if (!res.body || !res.body.getReader) {
      return { ok: true, totalBytes: totalBytes };
    }
    var reader = res.body.getReader();
    return reader.read().then(function (chunk) {
      if (abortedByUser) return { ok: false, aborted: true };
      var valid = hasPdfMagic(chunk && chunk.value) || ct.indexOf('application/pdf') !== -1;
      abortedByUs = true;
      try { reader.cancel(); } catch (e) {}
      try { controller.abort(); } catch (e) {}
      if (valid) return { ok: true, totalBytes: totalBytes };
      return {
        ok: false,
        code: 'INVALID_PDF',
        message: 'الرابط لم يرجع ملف PDF صالحاً.'
      };
    });
  }).catch(function (err) {
    if (abortedByUser) return { ok: false, aborted: true };
    if (abortedByUs) return { ok: true, totalBytes: totalBytes };
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: err && err.message ? err.message : 'تعذّر الاتصال برابط الملف.'
    };
  }).then(function (result) {
    cleanup();
    return result;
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
  onZoomChange: updateZoomLabel,
  onReady: function (info) {
    hideLoader();
    els.emptyCard.style.display = 'none';
    els.pageCount.textContent = String(info.numPages);
    els.pageInput.max = String(info.numPages);
    els.pageInput.value = '1';
    els.zoomVal.textContent = Math.round(info.scale * 100) + '%';
    setStatus(info.fromCache ? 'من الكاش المحلي' : 'جاهز', '');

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
  onCacheEvent: function (ev) {
    if (!ev) return;
    if (ev.status === 'saved') {
      subjects.forEach(function (subject) {
        ['lectures', 'summary'].forEach(function (kind) {
          if (makeCacheUrl(subject.id, kind) === ev.cacheUrl) {
            cachedDocs.add(makeDocId(subject.id, kind));
          }
        });
      });
      if (activeCacheUrl && ev.cacheUrl === activeCacheUrl) {
        setStatus('محفوظ في الكاش', '');
        showToast('تم حفظ الكتاب في الكاش — الفتح القادم بدون إعادة تحميل.', { type: 'success', duration: 3000 });
      }
      return;
    }
    if (ev.status === 'error' && activeCacheUrl && ev.cacheUrl === activeCacheUrl) {
      showToast('الكتاب مفتوح الآن، لكن تعذّر حفظه في الكاش (تحقق من المساحة المتاحة في المتصفح).', {
        type: 'warning',
        duration: 4500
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
    hideLoader();
    console.error(err);
    setViewMode('reader');
    els.emptyCard.style.display = 'block';
    els.emptyTitle.textContent = 'تعذّر عرض ملف الـ PDF';
    els.emptyDesc.textContent = (err && err.message) ? err.message : 'تحقق من صلاحيات رابط Google Drive أو اختر الملف من جهازك.';
    setStatus('تعذّر التحميل', 'error');
    showToast('تعذّر بث الملف داخل القارئ؛ يمكنك فتحه على Drive أو اختياره من جهازك.', { type: 'error', duration: 5000 });
  }
});

inkEngine.setGestureGuard(function () {
  return viewer.isGestureActive();
});

selectTool('pen');
syncPalmButton();

function showEmptyState(title, desc) {
  viewer.destroy();
  setViewMode('reader');
  els.pageCount.textContent = '0';
  els.pageInput.value = '1';
  els.emptyCard.style.display = 'block';
  els.emptyTitle.textContent = title;
  els.emptyDesc.textContent = desc;
}

function goToHub() {
  loadToken++;
  abortActiveProbe();
  hideLoader();
  viewer.destroy();
  currentSubject = null;
  currentDocId = null;
  activeCacheUrl = null;
  setDriveLinks(null);
  setRefreshBtnVisible(false);
  setActiveDocLabel('');
  els.pageCount.textContent = '0';
  els.pageInput.value = '1';
  els.emptyCard.style.display = 'none';
  setStatus('جاهز', '');
  setViewMode('hub');
  syncUrl(null, null);
  refreshCachedDocs();
}

function cancelActiveLoad() {
  goToHub();
  showToast('تم إلغاء التحميل.', { type: 'info', duration: 2400 });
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

function syncPalmButton() {
  inkEngine.setPalmReject(palmReject);
  els.palmBtn.classList.toggle('active', palmReject);
  els.palmBtn.textContent = palmReject ? 'قلم فقط' : 'قلم + لمس';
}

function attachCardTilt(card) {
  var rafId = 0;
  var lastX = 0;
  var lastY = 0;

  function applyTilt() {
    rafId = 0;
    var rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var px = Math.max(0, Math.min(1, (lastX - rect.left) / rect.width));
    var py = Math.max(0, Math.min(1, (lastY - rect.top) / rect.height));
    var rx = (0.5 - py) * 18;
    var ry = (px - 0.5) * 20;
    card.style.setProperty('--rx', rx.toFixed(2) + 'deg');
    card.style.setProperty('--ry', ry.toFixed(2) + 'deg');
    card.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
    card.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
  }

  function resetTilt() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    card.classList.remove('is-tilting');
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
    card.style.setProperty('--gx', '50%');
    card.style.setProperty('--gy', '35%');
  }

  card.addEventListener('pointerenter', function (e) {
    if (e.pointerType !== 'mouse') return;
    card.classList.add('is-tilting');
  });

  card.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    lastX = e.clientX;
    lastY = e.clientY;
    if (!rafId) rafId = requestAnimationFrame(applyTilt);
  });

  card.addEventListener('pointerleave', resetTilt);
  card.addEventListener('pointercancel', resetTilt);
  card.addEventListener('blur', resetTilt);
  return resetTilt;
}

function openMaterialDialog(subject) {
  if (!subject) return;
  var lecReady = Boolean(subject.hasLectures);
  var sumReady = Boolean(subject.hasSummary);
  var lecCached = cachedDocs.has(makeDocId(subject.id, 'lectures'));
  var sumCached = cachedDocs.has(makeDocId(subject.id, 'summary'));
  var lines = [
    'اختر المحتوى الذي تريد فتحه:',
    '• المحاضرات: ' + (lecReady ? (lecCached ? 'جاهز (محفوظ في الكاش)' : 'جاهز للعرض المباشر') : 'غير مرفوع بعد (يمكنك اختيار ملف من الجهاز)'),
    '• ملخص / سيكشن: ' + (sumReady ? (sumCached ? 'جاهز (محفوظ في الكاش)' : 'جاهز للعرض المباشر') : 'غير مرفوع بعد (يمكنك اختيار ملف من الجهاز)')
  ];

  showDialog({
    badge: subject.code || 'SUBJECT',
    title: subject.title,
    message: lines.join('\n'),
    actions: [
      { label: 'المحاضرات', value: 'lectures', variant: lecReady ? 'primary' : 'ghost' },
      { label: 'ملخص / سيكشن', value: 'summary', variant: sumReady ? 'primary' : 'ghost' },
      { label: 'إلغاء', value: 'cancel', variant: 'ghost' }
    ]
  }).then(function (choice) {
    if (choice === 'lectures' || choice === 'summary') {
      openMaterial(subject, choice, true, false);
    }
  });
}

function renderSubjectHub() {
  els.hubGrid.innerHTML = '';
  if (!subjects.length) {
    var empty = document.createElement('div');
    empty.className = 'hub-state';
    empty.textContent = 'لا توجد مواد مضافة حالياً.';
    els.hubGrid.appendChild(empty);
    return;
  }

  var frag = document.createDocumentFragment();
  subjects.forEach(function (subject, idx) {
    var theme = CARD_THEMES[idx % CARD_THEMES.length];

    var wrap = document.createElement('div');
    wrap.className = 'card-3d-wrap';

    var card = document.createElement('button');
    card.type = 'button';
    card.className = 'card-3d';
    card.style.setProperty('--card-accent', theme.accent);
    card.style.setProperty('--card-glow', theme.glow);
    card.style.setProperty('--card-soft', theme.soft);

    var glare = document.createElement('span');
    glare.className = 'card-3d-glare';
    glare.setAttribute('aria-hidden', 'true');
    card.appendChild(glare);

    var rim = document.createElement('span');
    rim.className = 'card-3d-rim';
    rim.setAttribute('aria-hidden', 'true');
    card.appendChild(rim);

    var top = document.createElement('div');
    top.className = 'card-3d-top';

    var code = document.createElement('span');
    code.className = 'card-3d-code';
    code.textContent = subject.code || 'COURSE';

    var indexLabel = document.createElement('span');
    indexLabel.className = 'card-3d-index';
    indexLabel.textContent = (idx < 9 ? '0' : '') + (idx + 1);

    top.appendChild(code);
    top.appendChild(indexLabel);

    var body = document.createElement('div');
    body.className = 'card-3d-body';

    var title = document.createElement('h2');
    title.className = 'card-3d-title';
    title.setAttribute('dir', 'auto');
    title.textContent = subject.title;

    var subtitle = document.createElement('p');
    subtitle.className = 'card-3d-subtitle';
    subtitle.textContent = subject.subtitle || '';

    body.appendChild(title);
    body.appendChild(subtitle);

    var footer = document.createElement('div');
    footer.className = 'card-3d-footer';

    var chips = document.createElement('div');
    chips.className = 'card-3d-chips';

    var lecCached = cachedDocs.has(makeDocId(subject.id, 'lectures'));
    var sumCached = cachedDocs.has(makeDocId(subject.id, 'summary'));

    var lecChip = document.createElement('span');
    lecChip.className = 'card-3d-chip' + (subject.hasLectures ? ' is-ready' : '');
    lecChip.textContent = subject.hasLectures
      ? (lecCached ? 'محاضرات · محفوظ' : 'محاضرات ✓')
      : 'محاضرات';

    var sumChip = document.createElement('span');
    sumChip.className = 'card-3d-chip' + (subject.hasSummary ? ' is-ready' : '');
    sumChip.textContent = subject.hasSummary
      ? (sumCached ? 'ملخص · محفوظ' : 'ملخص / سيكشن ✓')
      : 'ملخص / سيكشن';

    chips.appendChild(lecChip);
    chips.appendChild(sumChip);

    var cta = document.createElement('span');
    cta.className = 'card-3d-cta';
    cta.textContent = 'فتح ←';

    footer.appendChild(chips);
    footer.appendChild(cta);

    card.appendChild(top);
    card.appendChild(body);
    card.appendChild(footer);

    var resetTilt = attachCardTilt(card);
    card.addEventListener('click', function () {
      resetTilt();
      openMaterialDialog(subject);
    });

    wrap.appendChild(card);
    frag.appendChild(wrap);
  });

  els.hubGrid.appendChild(frag);
}

function startNetworkLoad(subject, kind, displayTitle, myToken, driveViewUrl, cacheUrl, sourceKey, isForceRefresh) {
  var proxyUrl = '/api/pdf/' + encodeURIComponent(subject.id) + '/' + encodeURIComponent(kind);
  if (sourceKey) {
    proxyUrl += '?v=' + encodeURIComponent(sourceKey);
  }
  var probeCtrl = new AbortController();
  activeProbeCtrl = probeCtrl;

  updateLoader({
    stageKey: 'probe',
    stage: isForceRefresh ? 'جارٍ جلب أحدث نسخة من الملف...' : 'جارٍ التحقق من رابط الملف...',
    indeterminate: true,
    detail: ''
  });

  probePdfEndpoint(proxyUrl, probeCtrl.signal).then(function (probe) {
    if (activeProbeCtrl === probeCtrl) activeProbeCtrl = null;
    if (myToken !== loadToken || probe.aborted) return;
    if (probe.ok) {
      updateLoader({
        stageKey: 'download',
        stage: 'جارٍ بدء تحميل ملف الـ PDF...',
        indeterminate: !(probe.totalBytes > 0),
        percent: probe.totalBytes > 0 ? 0 : null,
        loaded: 0,
        total: probe.totalBytes || 0
      });
      viewer.loadFromUrl(proxyUrl, {
        expectedTotal: probe.totalBytes || 0,
        cacheUrl: cacheUrl,
        sourceKey: sourceKey,
        saveToCache: true,
        onProgress: handleWorkerProgress
      });
      return;
    }

    var openUrl = probe.driveUrl || driveViewUrl;
    if (isForceRefresh) {
      checkCachedPdf(cacheUrl, sourceKey).then(function (hit) {
        if (myToken !== loadToken) return;
        if (hit && hit.ok) {
          updateLoader({
            stageKey: 'cache',
            stage: 'جارٍ إعادة فتح النسخة المحفوظة في الكاش...',
            indeterminate: !(hit.size > 0),
            percent: hit.size > 0 ? 0 : null,
            loaded: 0,
            total: hit.size || 0
          });
          viewer.loadFromUrl('', {
            cacheUrl: cacheUrl,
            sourceKey: sourceKey,
            useCacheOnly: true,
            expectedTotal: hit.size || 0,
            onProgress: handleWorkerProgress
          });
          showToast('تعذّر تحديث النسخة من Drive، تم الإبقاء على النسخة المحفوظة.', {
            type: 'warning',
            duration: 5000
          });
          return;
        }
        hideLoader();
        showEmptyState(displayTitle, probe.message);
        setStatus('تعذّر البث من Drive', 'error');
        showToast(probe.message, {
          type: 'warning',
          duration: 6000,
          actionLabel: openUrl ? 'فتح على Drive' : null,
          onAction: openUrl ? function () { window.open(openUrl, '_blank', 'noopener'); } : null
        });
      });
      return;
    }

    getLocalFile(currentDocId).then(function (saved) {
      if (myToken !== loadToken) return;
      if (saved && saved.blob) {
        setStatus('تم الفتح من ذاكرة المتصفح', '');
        updateLoader({
          stageKey: 'read',
          stage: 'جارٍ فتح النسخة المحفوظة محلياً...',
          indeterminate: true
        });
        viewer.loadFromBlob(saved.blob, { onProgress: handleWorkerProgress });
        showToast('تعذّر بث ملف Drive مباشرة، تم فتح النسخة المحفوظة على جهازك.', {
          type: 'warning',
          duration: 5000
        });
      } else {
        hideLoader();
        showEmptyState(displayTitle, probe.message);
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
}

function openMaterial(subject, kind, notifyIfMissing, forceRefresh) {
  if (!subject) return;
  abortActiveProbe();
  currentSubject = subject;
  currentKind = kind === 'lectures' ? 'lectures' : 'summary';
  currentDocId = makeDocId(subject.id, currentKind);
  inkEngine.setDoc(currentDocId);
  syncUrl(subject, currentKind);

  var myToken = ++loadToken;
  var driveViewUrl = getDriveViewUrl(subject, currentKind);
  setDriveLinks(driveViewUrl);

  var label = kindLabel(currentKind);
  var displayTitle = subject.title + ' — ' + label;
  setActiveDocLabel((subject.code ? subject.code + ' · ' : '') + label);
  setStatus('جارٍ التحميل...', 'saving');

  if (hasRemoteMaterial(subject, currentKind)) {
    setViewMode('reader');
    els.emptyCard.style.display = 'none';
    setRefreshBtnVisible(true);

    var cacheUrl = makeCacheUrl(subject.id, currentKind);
    var sourceKey = getSourceKey(subject, currentKind);
    activeCacheUrl = cacheUrl;

    showLoader({
      badge: currentKind === 'lectures' ? 'LECTURES' : 'SUMMARY',
      title: displayTitle,
      stageKey: forceRefresh ? 'probe' : 'cache-check',
      stage: forceRefresh ? 'جارٍ جلب أحدث نسخة من الملف...' : 'جارٍ التحقق من الكاش المحلي...',
      indeterminate: true,
      onCancel: cancelActiveLoad
    });

    if (!forceRefresh && hasCacheApi()) {
      checkCachedPdf(cacheUrl, sourceKey).then(function (hit) {
        if (myToken !== loadToken) return;
        if (hit && hit.ok) {
          updateLoader({
            stageKey: 'cache',
            stage: 'جارٍ فتح الكتاب من الكاش المحلي...',
            indeterminate: !(hit.size > 0),
            percent: hit.size > 0 ? 0 : null,
            loaded: 0,
            total: hit.size || 0
          });
          viewer.loadFromUrl('', {
            cacheUrl: cacheUrl,
            sourceKey: sourceKey,
            useCacheOnly: true,
            expectedTotal: hit.size || 0,
            onProgress: handleWorkerProgress,
            onCacheMiss: function () {
              if (myToken !== loadToken) return;
              startNetworkLoad(subject, currentKind, displayTitle, myToken, driveViewUrl, cacheUrl, sourceKey, false);
            }
          });
          return;
        }
        startNetworkLoad(subject, currentKind, displayTitle, myToken, driveViewUrl, cacheUrl, sourceKey, false);
      });
      return;
    }

    startNetworkLoad(subject, currentKind, displayTitle, myToken, driveViewUrl, cacheUrl, sourceKey, Boolean(forceRefresh));
    return;
  }

  activeCacheUrl = null;
  setRefreshBtnVisible(false);

  getLocalFile(currentDocId).then(function (saved) {
    if (myToken !== loadToken) return;
    if (saved && saved.blob) {
      setViewMode('reader');
      els.emptyCard.style.display = 'none';
      setStatus('تم الفتح من ذاكرة المتصفح', '');
      showLoader({
        badge: 'LOCAL PDF',
        title: displayTitle,
        stageKey: 'read',
        stage: 'جارٍ فتح النسخة المحفوظة محلياً...',
        indeterminate: true,
        onCancel: cancelActiveLoad
      });
      viewer.loadFromBlob(saved.blob, { onProgress: handleWorkerProgress });
    } else {
      hideLoader();
      showEmptyState(
        displayTitle,
        'جارٍ إضافة رابط ' + label + ' لهذه المادة. يمكنك مؤقتاً اختيار ملف PDF من جهازك وحفظه مع رسوماتك محلياً.'
      );
      setStatus('قيد الإضافة', '');
      if (notifyIfMissing) {
        showToast('جارٍ إضافة ' + label + ' لمادة ' + subject.title + '.', { type: 'info' });
      }
    }
  }).catch(function () {
    if (myToken !== loadToken) return;
    hideLoader();
    showEmptyState(displayTitle, 'جارٍ إضافة ' + label + ' لهذه المادة.');
    setStatus('قيد الإضافة', '');
  });
}

function handleLocalFile(file) {
  if (!file) return;
  abortActiveProbe();
  var localToken = ++loadToken;
  activeCacheUrl = null;
  setRefreshBtnVisible(false);
  if (!currentDocId) {
    currentDocId = 'local-' + file.name.replace(/\W+/g, '_').toLowerCase();
    inkEngine.setDoc(currentDocId);
    setDriveLinks(null);
    setActiveDocLabel(file.name);
  }
  setViewMode('reader');
  els.emptyCard.style.display = 'none';
  setStatus('جارٍ فتح الملف...', 'saving');
  showLoader({
    badge: 'LOCAL PDF',
    title: file.name,
    stageKey: 'read',
    stage: 'جارٍ قراءة الملف من الجهاز...',
    indeterminate: true,
    onCancel: cancelActiveLoad
  });
  viewer.loadFromBlob(file, { onProgress: handleWorkerProgress });

  saveLocalFile(currentDocId, file)
    .then(function () {
      if (localToken !== loadToken) return;
      setStatus('تم حفظ الملف محلياً', '');
      showToast('تم حفظ الملف محلياً في المتصفح مع رسوماتك.', { type: 'success', duration: 3000 });
    })
    .catch(function (err) {
      if (localToken !== loadToken) return;
      console.warn('Could not persist PDF blob:', err);
      setStatus('مفتوح للجلسة فقط', 'error');
      showToast('الملف مفتوح للجلسة فقط لأن مساحة المتصفح لا تكفي لحفظه.', { type: 'warning', duration: 5000 });
    });
}

if (els.navSummary) {
  els.navSummary.addEventListener('click', function (e) {
    if (viewMode === 'reader') {
      e.preventDefault();
      goToHub();
    }
  });
}

if (els.refreshPdfBtn) {
  els.refreshPdfBtn.addEventListener('click', function () {
    if (!currentSubject || !hasRemoteMaterial(currentSubject, currentKind)) return;
    openMaterial(currentSubject, currentKind, false, true);
  });
}

els.backToHubBtn.addEventListener('click', goToHub);
els.emptyBackBtn.addEventListener('click', goToHub);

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
  syncPalmButton();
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

els.hubOpenLocalBtn.addEventListener('click', function () { els.fileInput.click(); });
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
  if (viewMode !== 'reader' || isLoaderOpen()) return;
  if (document.querySelector('.dialog-backdrop')) return;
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
    renderSubjectHub();
    refreshCachedDocs();

    var params = new URLSearchParams(window.location.search);
    var reqSubj = params.get('subject');
    var reqKind = params.get('kind');

    if (reqSubj) {
      var chosen = subjects.filter(function (s) { return s.id === reqSubj; })[0];
      if (chosen) {
        if (reqKind === 'lectures' || reqKind === 'summary') {
          openMaterial(chosen, reqKind, false, false);
        } else {
          setViewMode('hub');
          openMaterialDialog(chosen);
        }
        return;
      }
    }

    setViewMode('hub');
  })
  .catch(function (err) {
    console.error('Failed loading subjects:', err);
    els.hubGrid.innerHTML = '';
    var errEl = document.createElement('div');
    errEl.className = 'hub-state';
    errEl.textContent = 'تعذّر تحميل قائمة المواد من الـ Worker.';
    els.hubGrid.appendChild(errEl);
    setStatus('تعذّر تحميل المواد', 'error');
    showToast('تعذّر تحميل قائمة المواد من الـ Worker.', { type: 'error' });
  });
`;
