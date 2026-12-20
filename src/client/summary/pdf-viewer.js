export default String.raw`
var WASM_WORKER_URL = '/js/summary/wasm-pdf.worker.js';
var MAX_RENDERED_PAGES = 10;

export function createPdfViewer(opts) {
  var scroller = opts.scroller;
  var pagesEl = opts.pagesEl;
  var inkEngine = opts.inkEngine;
  var onReady = opts.onReady || function () {};
  var onPageChange = opts.onPageChange || function () {};
  var onError = opts.onError || function () {};

  var worker = null;
  var reqSeq = 0;
  var pending = new Map();
  var docGeneration = 0;
  var renderSeq = new Map();

  var numPages = 0;
  var basePageSize = { width: 612, height: 792 };
  var scale = 1;
  var slots = [];
  var observer = null;
  var visibleSet = new Set();
  var renderedLru = [];
  var pageDims = new Map();
  var scrollRaf = false;
  var activePage = 1;

  function ensureWorker() {
    if (worker) return worker;
    worker = new Worker(WASM_WORKER_URL, { type: 'module' });
    worker.onmessage = function (e) {
      var data = e.data || {};
      var entry = pending.get(data.id);
      if (!entry) {
        if (data.bitmap && typeof data.bitmap.close === 'function') data.bitmap.close();
        return;
      }
      pending.delete(data.id);
      if (data.ok) entry.resolve(data);
      else entry.reject(new Error(data.error || 'WASM PDF error'));
    };
    worker.onerror = function (err) {
      console.error('WASM worker error:', err);
      var msg = (err && err.message) || 'فشل تحميل أو تشغيل wasm-pdf.worker.js (راجع Console/Network).';
      pending.forEach(function (entry) {
        entry.reject(new Error(msg));
      });
      pending.clear();
    };
    return worker;
  }

  function callWorker(payload, transfer) {
    var w = ensureWorker();
    var id = ++reqSeq;
    return new Promise(function (resolve, reject) {
      pending.set(id, { resolve: resolve, reject: reject });
      payload.id = id;
      w.postMessage(payload, transfer || []);
    });
  }

  function destroyCurrent() {
    docGeneration++;
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    renderSeq.clear();
    renderedLru.forEach(function (pageNum) {
      evictPage(pageNum);
    });
    renderedLru.length = 0;
    visibleSet.clear();
    slots.length = 0;
    pageDims.clear();
    numPages = 0;
    pagesEl.innerHTML = '';
    if (worker) {
      callWorker({ type: 'close' }).catch(function () {});
    }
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
      var sz = getSlotSize(i + 1);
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
    renderSeq.delete(pageNum);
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
    if (!numPages) return;
    var slot = slots[pageNum - 1];
    if (!slot) return;

    var myGen = docGeneration;
    var mySeq = (renderSeq.get(pageNum) || 0) + 1;
    renderSeq.set(pageNum, mySeq);

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var sz = getSlotSize(pageNum);

    inkEngine.mountPage(pageNum, slot, sz.width, sz.height);
    touchLru(pageNum);

    callWorker({
      type: 'render',
      pageNum: pageNum,
      scale: scale,
      dpr: dpr
    }).then(function (res) {
      if (myGen !== docGeneration || renderSeq.get(pageNum) !== mySeq) {
        if (res.bitmap && typeof res.bitmap.close === 'function') res.bitmap.close();
        return;
      }

      if (res.size && res.size.width > 0 && res.size.height > 0) {
        pageDims.set(pageNum, res.size);
        sz = getSlotSize(pageNum);
        slot.style.width = sz.width + 'px';
        slot.style.height = sz.height + 'px';
        inkEngine.mountPage(pageNum, slot, sz.width, sz.height);
      }

      var pdfCanvas = slot.querySelector('.pdf-layer');
      if (!pdfCanvas) {
        pdfCanvas = document.createElement('canvas');
        pdfCanvas.className = 'pdf-layer';
        slot.insertBefore(pdfCanvas, slot.firstChild);
      }
      pdfCanvas.style.width = '100%';
      pdfCanvas.style.height = '100%';

      if (res.bitmap) {
        pdfCanvas.width = res.bitmap.width;
        pdfCanvas.height = res.bitmap.height;
        var ctx = pdfCanvas.getContext('2d', { alpha: false });
        ctx.drawImage(res.bitmap, 0, 0);
        res.bitmap.close();
      } else if (res.rgba) {
        pdfCanvas.width = res.width;
        pdfCanvas.height = res.height;
        var ctx2 = pdfCanvas.getContext('2d', { alpha: false });
        var img = new ImageData(new Uint8ClampedArray(res.rgba), res.width, res.height);
        ctx2.putImageData(img, 0, 0);
      }
    }).catch(function (err) {
      if (myGen !== docGeneration) return;
      console.error('PDFium render error on page ' + pageNum, err);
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

  function buildSlots(info, myGen) {
    if (myGen !== docGeneration) return;
    numPages = info.numPages;
    basePageSize = info.firstSize || { width: 612, height: 792 };
    pageDims.set(1, basePageSize);
    scale = computeFitWidthScale();

    var frag = document.createDocumentFragment();
    for (var p = 1; p <= numPages; p++) {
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
    onReady({ numPages: numPages, scale: scale });
  }

  function loadFromUrl(url) {
    destroyCurrent();
    var myGen = docGeneration;
    var absUrl = new URL(url, window.location.href).href;
    return callWorker({ type: 'load', url: absUrl })
      .then(function (info) { buildSlots(info, myGen); })
      .catch(function (err) {
        if (myGen === docGeneration) onError(err);
      });
  }

  function loadFromBlob(blob) {
    destroyCurrent();
    var myGen = docGeneration;
    return blob.arrayBuffer()
      .then(function (buf) {
        if (myGen !== docGeneration) return null;
        return callWorker({ type: 'load', buffer: buf }, [buf]);
      })
      .then(function (info) {
        if (info) buildSlots(info, myGen);
      })
      .catch(function (err) {
        if (myGen === docGeneration) onError(err);
      });
  }

  function setScale(nextScale) {
    if (!numPages) return scale;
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
