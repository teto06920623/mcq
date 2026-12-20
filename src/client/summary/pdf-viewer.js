export default String.raw`
var WASM_WORKER_URL = '/js/summary/wasm-pdf.worker.js';
var MAX_RENDERED_PAGES = 8;

export function createPdfViewer(opts) {
  var scroller = opts.scroller;
  var pagesEl = opts.pagesEl;
  var inkEngine = opts.inkEngine;
  var onReady = opts.onReady || function () {};
  var onPageChange = opts.onPageChange || function () {};
  var onError = opts.onError || function () {};
  var onCacheEvent = opts.onCacheEvent || function () {};

  var worker = null;
  var reqSeq = 0;
  var pending = new Map();
  var docGeneration = 0;
  var workerLoadSeq = 0;
  var renderSeq = new Map();

  var numPages = 0;
  var basePageSize = { width: 612, height: 792 };
  var scale = 1;
  var slots = [];
  var observer = null;
  var visibleSet = new Set();
  var renderedLru = [];
  var renderedMeta = new Map();
  var renderQueue = [];
  var inFlightRender = false;
  var activeRenderToken = 0;
  var pageDims = new Map();
  var scrollRaf = false;
  var activePage = 1;

  function ensureWorker() {
    if (worker) return worker;
    worker = new Worker(WASM_WORKER_URL, { type: 'module' });
    worker.onmessage = function (e) {
      var data = e.data || {};
      if (data.type === 'cache') {
        onCacheEvent(data);
        return;
      }
      var entry = pending.get(data.id);
      if (!entry) {
        if (data.bitmap && typeof data.bitmap.close === 'function') data.bitmap.close();
        return;
      }
      if (data.type === 'progress') {
        if (typeof entry.onProgress === 'function') entry.onProgress(data);
        return;
      }
      pending.delete(data.id);
      if (data.ok) {
        entry.resolve(data);
      } else {
        var err = new Error(data.error || 'WASM PDF error');
        if (data.aborted) err.aborted = true;
        if (data.cacheMiss) err.cacheMiss = true;
        entry.reject(err);
      }
    };
    worker.onerror = function (err) {
      console.error('WASM worker error:', err);
      var msg = (err && err.message) || 'فشل تحميل أو تشغيل wasm-pdf.worker.js (راجع Console/Network).';
      pending.forEach(function (entry) {
        entry.reject(new Error(msg));
      });
      pending.clear();
      inFlightRender = false;
      activeRenderToken++;
      renderQueue.length = 0;
      workerLoadSeq = 0;
      try { worker.terminate(); } catch (e) {}
      worker = null;
    };
    return worker;
  }

  function callWorker(payload, transfer, onProgress) {
    var w = ensureWorker();
    var id = ++reqSeq;
    return new Promise(function (resolve, reject) {
      pending.set(id, { resolve: resolve, reject: reject, onProgress: onProgress });
      payload.id = id;
      w.postMessage(payload, transfer || []);
    });
  }

  function evictPage(pageNum) {
    var slot = slots[pageNum - 1];
    renderSeq.delete(pageNum);
    renderedMeta.delete(pageNum);

    var lruIdx = renderedLru.indexOf(pageNum);
    if (lruIdx !== -1) renderedLru.splice(lruIdx, 1);

    var qIdx = renderQueue.indexOf(pageNum);
    if (qIdx !== -1) renderQueue.splice(qIdx, 1);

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

  function destroyCurrent() {
    docGeneration++;
    workerLoadSeq = 0;
    activeRenderToken++;
    inFlightRender = false;
    renderQueue.length = 0;

    if (observer) {
      observer.disconnect();
      observer = null;
    }
    renderSeq.clear();
    renderedLru.slice().forEach(function (pageNum) {
      evictPage(pageNum);
    });
    renderedLru.length = 0;
    renderedMeta.clear();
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
          break;
        }
      }
      if (oldest == null) break;
      evictPage(oldest);
    }
  }

  function enqueueRender(pageNum) {
    if (!numPages) return;
    var slot = slots[pageNum - 1];
    if (!slot) return;

    var sz = getSlotSize(pageNum);
    inkEngine.mountPage(pageNum, slot, sz.width, sz.height);

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var meta = renderedMeta.get(pageNum);
    if (meta && meta.scale === scale && meta.dpr === dpr && slot.querySelector('.pdf-layer')) {
      touchLru(pageNum);
      return;
    }

    if (!visibleSet.has(pageNum)) return;
    var qIdx = renderQueue.indexOf(pageNum);
    if (qIdx !== -1) renderQueue.splice(qIdx, 1);
    renderQueue.unshift(pageNum);
    pumpRenderQueue();
  }

  function pumpRenderQueue() {
    if (inFlightRender || !numPages) return;
    while (renderQueue.length) {
      var pageNum = renderQueue.shift();
      if (!visibleSet.has(pageNum)) continue;
      if (!slots[pageNum - 1]) continue;
      startRender(pageNum);
      return;
    }
  }

  function startRender(pageNum) {
    var slot = slots[pageNum - 1];
    if (!slot) return;

    var myGen = docGeneration;
    var mySeq = (renderSeq.get(pageNum) || 0) + 1;
    renderSeq.set(pageNum, mySeq);

    var myScale = scale;
    var myDpr = Math.min(window.devicePixelRatio || 1, 2);
    var myToken = ++activeRenderToken;
    inFlightRender = true;

    callWorker({
      type: 'render',
      loadSeq: workerLoadSeq,
      pageNum: pageNum,
      scale: myScale,
      dpr: myDpr
    }).then(function (res) {
      if (myGen !== docGeneration || renderSeq.get(pageNum) !== mySeq) {
        if (res.bitmap && typeof res.bitmap.close === 'function') res.bitmap.close();
        return;
      }

      if (res.size && res.size.width > 0 && res.size.height > 0) {
        pageDims.set(pageNum, res.size);
        var sz = getSlotSize(pageNum);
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

      renderedMeta.set(pageNum, { scale: myScale, dpr: myDpr });
      touchLru(pageNum);
    }).catch(function (err) {
      if (err && err.aborted) return;
      if (myGen !== docGeneration) return;
      console.error('PDFium render error on page ' + pageNum, err);
    }).finally(function () {
      if (activeRenderToken === myToken) {
        inFlightRender = false;
        pumpRenderQueue();
      }
    });
  }

  function setupObserver() {
    if (observer) observer.disconnect();
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var pageNum = parseInt(entry.target.dataset.page, 10);
        if (entry.isIntersecting) {
          visibleSet.add(pageNum);
          enqueueRender(pageNum);
        } else {
          visibleSet.delete(pageNum);
          var qIdx = renderQueue.indexOf(pageNum);
          if (qIdx !== -1) renderQueue.splice(qIdx, 1);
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
    workerLoadSeq = info.loadSeq || 0;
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
    onReady({
      numPages: numPages,
      scale: scale,
      fromCache: Boolean(info.fromCache)
    });
  }

  function loadFromUrl(url, loadOpts) {
    loadOpts = loadOpts || {};
    destroyCurrent();
    var myGen = docGeneration;
    var absUrl = url ? new URL(url, window.location.href).href : '';
    var onProgress = typeof loadOpts.onProgress === 'function'
      ? function (p) { if (myGen === docGeneration) loadOpts.onProgress(p); }
      : null;

    return callWorker(
      {
        type: 'load',
        url: absUrl,
        cacheUrl: loadOpts.cacheUrl || '',
        sourceKey: loadOpts.sourceKey || '',
        useCacheOnly: Boolean(loadOpts.useCacheOnly),
        saveToCache: Boolean(loadOpts.saveToCache),
        expectedTotal: loadOpts.expectedTotal || 0
      },
      [],
      onProgress
    )
      .then(function (info) { buildSlots(info, myGen); })
      .catch(function (err) {
        if (err && err.aborted) return;
        if (err && err.cacheMiss && typeof loadOpts.onCacheMiss === 'function') {
          if (myGen === docGeneration) loadOpts.onCacheMiss(err);
          return;
        }
        if (myGen === docGeneration) onError(err);
      });
  }

  function loadFromBlob(blob, loadOpts) {
    loadOpts = loadOpts || {};
    destroyCurrent();
    var myGen = docGeneration;
    var onProgress = typeof loadOpts.onProgress === 'function'
      ? function (p) { if (myGen === docGeneration) loadOpts.onProgress(p); }
      : null;

    if (onProgress) {
      onProgress({ stage: 'read', loaded: 0, total: blob.size || 0 });
    }

    return blob.arrayBuffer()
      .then(function (buf) {
        if (myGen !== docGeneration) return null;
        return callWorker({ type: 'load', buffer: buf }, [buf], onProgress);
      })
      .then(function (info) {
        if (info) buildSlots(info, myGen);
      })
      .catch(function (err) {
        if (err && err.aborted) return;
        if (myGen === docGeneration) onError(err);
      });
  }

  function setScale(nextScale) {
    if (!numPages) return scale;
    var clamped = Math.max(0.4, Math.min(3.5, Math.round(nextScale * 100) / 100));
    if (clamped === scale) return scale;
    var anchorPage = activePage;
    scale = clamped;
    renderedMeta.clear();
    renderQueue.length = 0;
    updateAllSlotSizes();

    renderedLru.slice().forEach(function (p) {
      if (!visibleSet.has(p)) evictPage(p);
    });
    visibleSet.forEach(function (p) { enqueueRender(p); });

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
    cancelLoad: destroyCurrent,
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
