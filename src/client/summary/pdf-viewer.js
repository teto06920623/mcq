export default String.raw`
var PDF_WORKER_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
var MAX_RENDERED_PAGES = 10;

export function createPdfViewer(opts) {
  var scroller = opts.scroller;
  var pagesEl = opts.pagesEl;
  var inkEngine = opts.inkEngine;
  var onReady = opts.onReady || function () {};
  var onPageChange = opts.onPageChange || function () {};
  var onError = opts.onError || function () {};

  var pdfDoc = null;
  var currentObjectUrl = null;
  var basePageSize = { width: 612, height: 792 };
  var scale = 1;
  var slots = [];
  var observer = null;
  var visibleSet = new Set();
  var renderedLru = [];
  var renderTasks = new Map();
  var pageDims = new Map();
  var scrollRaf = false;
  var activePage = 1;

  function ensurePdfJs() {
    if (!window.pdfjsLib) {
      throw new Error('مكتبة PDF.js لم يتم تحميلها (تحقق من الاتصال بالإنترنت).');
    }
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;
  }

  function revokeObjectUrl() {
    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    }
  }

  function destroyCurrent() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    renderTasks.forEach(function (task) {
      try { task.cancel(); } catch (e) {}
    });
    renderTasks.clear();
    renderedLru.forEach(function (pageNum) {
      evictPage(pageNum);
    });
    renderedLru.length = 0;
    visibleSet.clear();
    slots.length = 0;
    pageDims.clear();
    pagesEl.innerHTML = '';
    if (pdfDoc) {
      try { pdfDoc.destroy(); } catch (e) {}
      pdfDoc = null;
    }
    revokeObjectUrl();
  }

  function getSlotSize(pageNum) {
    var base = pageDims.get(pageNum) || basePageSize;
    return {
      width: Math.max(120, Math.round(base.width * scale)),
      height: Math.max(120, Math.round(base.height * scale))
    };
  }

  function updateAllSlotSizes() {
    for (var i = 0; i < slots.length; i++) {
      var p = i + 1;
      var sz = getSlotSize(p);
      slots[i].style.width = sz.width + 'px';
      slots[i].style.height = sz.height + 'px';
    }
  }

  function touchLru(pageNum) {
    var idx = renderedLru.indexOf(pageNum);
    if (idx !== -1) renderedLru.splice(idx, 1);
    renderedLru.push(pageNum);
    while (renderedLru.length > MAX_RENDERED_PAGES) {
      var oldest = null;
      for (var i = 0; i < renderedLru.length; i++) {
        if (!visibleSet.has(renderedLru[i])) {
          oldest = renderedLru[i];
          renderedLru.splice(i, 1);
          break;
        }
      }
      if (oldest == null) break;
      evictPage(oldest);
    }
  }

  function evictPage(pageNum) {
    var slot = slots[pageNum - 1];
    if (renderTasks.has(pageNum)) {
      try { renderTasks.get(pageNum).cancel(); } catch (e) {}
      renderTasks.delete(pageNum);
    }
    inkEngine.unmountPage(pageNum);
    if (slot) {
      var pdfCanvas = slot.querySelector('.pdf-layer');
      if (pdfCanvas) {
        pdfCanvas.width = 0;
        pdfCanvas.height = 0;
        if (pdfCanvas.parentNode) pdfCanvas.parentNode.removeChild(pdfCanvas);
      }
    }
  }

  function renderPage(pageNum) {
    if (!pdfDoc) return;
    var slot = slots[pageNum - 1];
    if (!slot) return;

    if (renderTasks.has(pageNum)) {
      try { renderTasks.get(pageNum).cancel(); } catch (e) {}
      renderTasks.delete(pageNum);
    }

    var docRef = pdfDoc;
    pdfDoc.getPage(pageNum).then(function (page) {
      if (pdfDoc !== docRef) return;
      var unscaled = page.getViewport({ scale: 1 });
      pageDims.set(pageNum, { width: unscaled.width, height: unscaled.height });

      var sz = getSlotSize(pageNum);
      slot.style.width = sz.width + 'px';
      slot.style.height = sz.height + 'px';

      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var viewport = page.getViewport({ scale: scale * dpr });

      var pdfCanvas = slot.querySelector('.pdf-layer');
      if (!pdfCanvas) {
        pdfCanvas = document.createElement('canvas');
        pdfCanvas.className = 'pdf-layer';
        slot.insertBefore(pdfCanvas, slot.firstChild);
      }
      pdfCanvas.width = Math.max(1, Math.round(viewport.width));
      pdfCanvas.height = Math.max(1, Math.round(viewport.height));

      var ctx = pdfCanvas.getContext('2d', { alpha: false });
      var task = page.render({ canvasContext: ctx, viewport: viewport });
      renderTasks.set(pageNum, task);

      inkEngine.mountPage(pageNum, slot, sz.width, sz.height);
      touchLru(pageNum);

      return task.promise.then(function () {
        if (renderTasks.get(pageNum) === task) {
          renderTasks.delete(pageNum);
        }
      }).catch(function (err) {
        if (err && err.name === 'RenderingCancelledException') return;
        console.error('PDF render error on page ' + pageNum, err);
      });
    });
  }

  function setupObserver() {
    if (observer) observer.disconnect();
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var pageNum = parseInt(entry.target.dataset.page, 10);
        if (entry.isIntersecting) {
          visibleSet.add(pageNum);
          renderPage(pageNum);
        } else {
          visibleSet.delete(pageNum);
        }
      });
    }, {
      root: scroller,
      rootMargin: '850px 0px',
      threshold: 0.01
    });

    slots.forEach(function (slot) { observer.observe(slot); });
  }

  function detectVisiblePage() {
    if (!slots.length) return;
    var scrollerRect = scroller.getBoundingClientRect();
    var targetY = scrollerRect.top + scrollerRect.height * 0.35;
    var bestPage = activePage;
    var bestDist = Infinity;

    for (var i = 0; i < slots.length; i++) {
      var r = slots[i].getBoundingClientRect();
      if (r.bottom < scrollerRect.top - 50) continue;
      if (r.top > scrollerRect.bottom + 50) break;
      var dist = Math.abs((r.top + r.height * 0.5) - targetY);
      if (dist < bestDist) {
        bestDist = dist;
        bestPage = i + 1;
      }
    }

    if (bestPage !== activePage) {
      activePage = bestPage;
      onPageChange(activePage, slots.length);
    }
  }

  scroller.addEventListener('scroll', function () {
    if (scrollRaf) return;
    scrollRaf = true;
    requestAnimationFrame(function () {
      scrollRaf = false;
      detectVisiblePage();
    });
  }, { passive: true });

  function computeFitWidthScale() {
    var avail = Math.max(280, scroller.clientWidth - 36);
    var fit = avail / basePageSize.width;
    return Math.max(0.4, Math.min(2.2, Math.round(fit * 100) / 100));
  }

  function initDocument(task) {
    return task.promise.then(function (doc) {
      pdfDoc = doc;
      return doc.getPage(1).then(function (firstPage) {
        var vp = firstPage.getViewport({ scale: 1 });
        basePageSize = { width: vp.width, height: vp.height };
        pageDims.set(1, basePageSize);
        scale = computeFitWidthScale();

        var frag = document.createDocumentFragment();
        for (var p = 1; p <= doc.numPages; p++) {
          var slot = document.createElement('div');
          slot.className = 'pdf-page-slot';
          slot.dataset.page = String(p);
          var sz = getSlotSize(p);
          slot.style.width = sz.width + 'px';
          slot.style.height = sz.height + 'px';

          var badge = document.createElement('span');
          badge.className = 'pdf-page-badge';
          badge.textContent = String(p);
          slot.appendChild(badge);

          slots.push(slot);
          frag.appendChild(slot);
        }
        pagesEl.appendChild(frag);
        activePage = 1;
        setupObserver();
        onReady({ numPages: doc.numPages, scale: scale });
      });
    });
  }

  function loadFromUrl(url) {
    try {
      ensurePdfJs();
    } catch (err) {
      onError(err);
      return Promise.resolve();
    }
    destroyCurrent();
    var task = window.pdfjsLib.getDocument({
      url: url,
      rangeChunkSize: 1048576,
      disableAutoFetch: true,
      disableStream: false
    });
    return initDocument(task).catch(function (err) {
      onError(err);
    });
  }

  function loadFromBlob(blob) {
    try {
      ensurePdfJs();
    } catch (err) {
      onError(err);
      return Promise.resolve();
    }
    destroyCurrent();
    currentObjectUrl = URL.createObjectURL(blob);
    var task = window.pdfjsLib.getDocument({ url: currentObjectUrl });
    return initDocument(task).catch(function (err) {
      onError(err);
    });
  }

  function setScale(nextScale) {
    if (!pdfDoc) return scale;
    var clamped = Math.max(0.4, Math.min(3.5, Math.round(nextScale * 100) / 100));
    if (clamped === scale) return scale;
    var anchorPage = activePage;
    scale = clamped;
    updateAllSlotSizes();

    var targets = Array.from(visibleSet);
    renderedLru.slice().forEach(function (p) {
      if (!visibleSet.has(p)) evictPage(p);
    });
    targets.forEach(function (p) { renderPage(p); });

    var anchorSlot = slots[anchorPage - 1];
    if (anchorSlot) {
      scroller.scrollTop = Math.max(0, anchorSlot.offsetTop - 16);
    }
    return scale;
  }

  function goToPage(pageNum) {
    if (!slots.length) return;
    var target = Math.max(1, Math.min(slots.length, pageNum));
    var slot = slots[target - 1];
    if (slot) {
      scroller.scrollTop = Math.max(0, slot.offsetTop - 16);
      activePage = target;
      onPageChange(activePage, slots.length);
    }
  }

  return {
    loadFromUrl: loadFromUrl,
    loadFromBlob: loadFromBlob,
    setScale: setScale,
    getScale: function () { return scale; },
    fitWidth: function () { return setScale(computeFitWidthScale()); },
    goToPage: goToPage,
    getActivePage: function () { return activePage; },
    getNumPages: function () { return slots.length; },
    destroy: destroyCurrent
  };
}
`;
