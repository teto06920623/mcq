export default String.raw`
var WASM_WORKER_URL = '/js/summary/wasm-pdf.worker.js';
var MAX_RENDERED_PAGES = 8;
var MIN_SCALE = 0.4;
var MAX_SCALE = 3.5;
var WHEEL_ZOOM_SENSITIVITY = 0.008;
var WHEEL_COMMIT_DELAY = 160;

export function createPdfViewer(opts) {
  var scroller = opts.scroller;
  var pagesEl = opts.pagesEl;
  var inkEngine = opts.inkEngine;
  var onReady = opts.onReady || function () {};
  var onPageChange = opts.onPageChange || function () {};
  var onZoomChange = opts.onZoomChange || function () {};
  var onError = opts.onError || function () {};
  var onCacheEvent = opts.onCacheEvent || function () {};
  var getTool = opts.getTool || function () { return scroller.getAttribute('data-tool') || 'pen'; };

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

  // حالة إيماءات الصابعين (تحريك + زووم) وزووم تاتش باد الـ PC
  var touchPts = new Map();
  var gesture = null;
  var touchCooldown = false;
  var wheelCommitTimer = null;

  function isPanMode() {
    return getTool() === 'pan';
  }

  function findAnchorSlot(clientX, clientY) {
    if (!slots.length) return null;
    var best = null;
    var bestDist = Infinity;
    for (var i = 0; i < slots.length; i++) {
      var s = slots[i];
      var r = s.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      if (clientY >= r.top && clientY <= r.bottom && clientX >= r.left && clientX <= r.right) {
        return { slot: s, rect: r };
      }
      var dy = clientY < r.top ? (r.top - clientY) : (clientY > r.bottom ? clientY - r.bottom : 0);
      var dx = clientX < r.left ? (r.left - clientX) : (clientX > r.right ? clientX - r.right : 0);
      var d = dx * dx + dy * dy;
      if (d < bestDist) {
        bestDist = d;
        best = { slot: s, rect: r };
      }
    }
    return best;
  }

  function clearPreviewTransform() {
    pagesEl.style.transform = '';
    pagesEl.style.transformOrigin = '';
    pagesEl.style.willChange = '';
  }

  function resetGestureState() {
    if (wheelCommitTimer) {
      clearTimeout(wheelCommitTimer);
      wheelCommitTimer = null;
    }
    gesture = null;
    touchPts.clear();
    touchCooldown = false;
    clearPreviewTransform();
  }

  function beginTransformGesture(source, mx0, my0, startDist) {
    if (!numPages) return false;
    if (wheelCommitTimer) {
      clearTimeout(wheelCommitTimer);
      wheelCommitTimer = null;
    }
    if (gesture && gesture.source !== source) {
      commitTransformGesture();
    }
    var pr0 = pagesEl.getBoundingClientRect();
    var found = findAnchorSlot(mx0, my0);
    var u = found ? (mx0 - found.rect.left) / found.rect.width : 0;
    var v = found ? (my0 - found.rect.top) / found.rect.height : 0;

    pagesEl.style.transformOrigin = '0 0';
    pagesEl.style.willChange = 'transform';

    gesture = {
      source: source,
      startScale: scale,
      startDist: startDist > 0 ? startDist : 1,
      mx0: mx0,
      my0: my0,
      lastRatio: 1,
      lastMx: mx0,
      lastMy: my0,
      pr0: pr0,
      anchorSlot: found ? found.slot : null,
      u: u,
      v: v
    };
    return true;
  }

  function updateTransformGesture(mx, my, rawRatio) {
    if (!gesture) return;
    var minR = MIN_SCALE / gesture.startScale;
    var maxR = MAX_SCALE / gesture.startScale;
    var ratio = Math.max(minR, Math.min(maxR, rawRatio));

    var contentX = gesture.mx0 - gesture.pr0.left;
    var contentY = gesture.my0 - gesture.pr0.top;
    var tx = mx - gesture.pr0.left - contentX * ratio;
    var ty = my - gesture.pr0.top - contentY * ratio;

    pagesEl.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + ratio + ')';
    gesture.lastRatio = ratio;
    gesture.lastMx = mx;
    gesture.lastMy = my;
  }

  function applyPanOnly(anchor) {
    if (!anchor) return;
    if (anchor.slot && anchor.slot.isConnected) {
      var rect = anchor.slot.getBoundingClientRect();
      scroller.scrollLeft += (rect.left + anchor.u * rect.width) - anchor.clientX;
      scroller.scrollTop += (rect.top + anchor.v * rect.height) - anchor.clientY;
    } else if (typeof anchor.dx === 'number' && typeof anchor.dy === 'number') {
      scroller.scrollLeft -= anchor.dx;
      scroller.scrollTop -= anchor.dy;
    }
  }

  function commitTransformGesture() {
    if (!gesture) return;
    var g = gesture;
    gesture = null;
    if (wheelCommitTimer) {
      clearTimeout(wheelCommitTimer);
      wheelCommitTimer = null;
    }
    clearPreviewTransform();

    var targetScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, Math.round(g.startScale * g.lastRatio * 100) / 100));
    var nextScale = setScale(targetScale, {
      slot: g.anchorSlot,
      u: g.u,
      v: g.v,
      clientX: g.lastMx,
      clientY: g.lastMy,
      dx: g.lastMx - g.mx0,
      dy: g.lastMy - g.my0
    });
    onZoomChange(nextScale);
    detectVisiblePage();
  }

  // أوضاع الرسم: صابع واحد يكتب (أو يُتجاهل في "قلم فقط")، وصابعين للتحريك + الزووم
  scroller.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'touch' || isPanMode() || !numPages) return;
    // لا تتدخل إطلاقاً إذا كان القلم الرقمي يكتب حالياً
    if (inkEngine.isPenDrawing()) return;

    touchPts.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (touchPts.size >= 2 && !gesture) {
      // لو المستخدم بالفعل بدأ يرسم خط طويل بالصابع، تجاهل الصابع التاني حتى لا يُقطع الرسم
      if (inkEngine.isTouchDrawingEstablished()) return;

      var ids = Array.from(touchPts.keys());
      var p1 = touchPts.get(ids[0]);
      var p2 = touchPts.get(ids[1]);
      var dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      if (dist < 8) dist = 8;

      inkEngine.cancelTentativeTouchDraw();
      touchCooldown = true;
      if (beginTransformGesture('pointer', (p1.x + p2.x) * 0.5, (p1.y + p2.y) * 0.5, dist)) {
        if (e.cancelable) e.preventDefault();
      }
    }
  }, true);

  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'touch' || !touchPts.has(e.pointerId)) return;
    touchPts.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (gesture && gesture.source === 'pointer' && touchPts.size >= 2) {
      var ids = Array.from(touchPts.keys());
      var a = touchPts.get(ids[0]);
      var b = touchPts.get(ids[1]);
      var dist = Math.hypot(b.x - a.x, b.y - a.y);
      var ratio = gesture.startDist > 0 ? dist / gesture.startDist : 1;
      updateTransformGesture((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, ratio);
      if (e.cancelable) e.preventDefault();
    }
  }, { capture: true, passive: false });

  function onGlobalPointerEnd(e) {
    if (e.pointerType !== 'touch' || !touchPts.has(e.pointerId)) return;
    touchPts.delete(e.pointerId);

    if (gesture && gesture.source === 'pointer' && touchPts.size < 2) {
      commitTransformGesture();
    }
    if (touchPts.size === 0) {
      touchCooldown = false;
    }
  }

  window.addEventListener('pointerup', onGlobalPointerEnd, true);
  window.addEventListener('pointercancel', onGlobalPointerEnd, true);

  // وضع اليد (pan): صابع واحد يمرّر بالسكرول الطبيعي، وصابعين للزووم الحقيقي على الـ PDF
  scroller.addEventListener('touchstart', function (e) {
    if (!isPanMode() || !numPages) return;
    if (e.touches.length === 2) {
      if (e.cancelable) e.preventDefault();
      var t1 = e.touches[0];
      var t2 = e.touches[1];
      var dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY) || 8;
      beginTransformGesture(
        'touch',
        (t1.clientX + t2.clientX) * 0.5,
        (t1.clientY + t2.clientY) * 0.5,
        dist
      );
    }
  }, { passive: false });

  scroller.addEventListener('touchmove', function (e) {
    if (!gesture || gesture.source !== 'touch') return;
    if (e.touches.length >= 2) {
      if (e.cancelable) e.preventDefault();
      var t1 = e.touches[0];
      var t2 = e.touches[1];
      var dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      updateTransformGesture(
        (t1.clientX + t2.clientX) * 0.5,
        (t1.clientY + t2.clientY) * 0.5,
        gesture.startDist > 0 ? dist / gesture.startDist : 1
      );
    }
  }, { passive: false });

  function onPanTouchEnd(e) {
    if (gesture && gesture.source === 'touch' && e.touches.length < 2) {
      commitTransformGesture();
    }
  }

  scroller.addEventListener('touchend', onPanTouchEnd, { passive: true });
  scroller.addEventListener('touchcancel', onPanTouchEnd, { passive: true });

  // زووم تاتش باد الـ PC (pinch يرسل wheel + ctrlKey) + منع السكرول أثناء الرسم بالماوس/القلم
  scroller.addEventListener('wheel', function (e) {
    if (!numPages) return;
    if (inkEngine.isDrawing()) {
      if (e.cancelable) e.preventDefault();
      return;
    }
    if (!e.ctrlKey && !e.metaKey) return;
    if (e.cancelable) e.preventDefault();
    if (gesture && gesture.source !== 'wheel') return;

    if (!gesture) {
      beginTransformGesture('wheel', e.clientX, e.clientY, 1);
    }

    var dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 16;
    else if (e.deltaMode === 2) dy *= 240;
    var clampedDelta = Math.max(-60, Math.min(60, dy));
    var nextRatio = gesture.lastRatio * Math.exp(-clampedDelta * WHEEL_ZOOM_SENSITIVITY);
    updateTransformGesture(e.clientX, e.clientY, nextRatio);

    if (wheelCommitTimer) clearTimeout(wheelCommitTimer);
    wheelCommitTimer = setTimeout(function () {
      if (gesture && gesture.source === 'wheel') {
        commitTransformGesture();
      }
    }, WHEEL_COMMIT_DELAY);
  }, { passive: false });

  window.addEventListener('blur', function () {
    if (gesture) commitTransformGesture();
    touchPts.clear();
    touchCooldown = false;
  });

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
    resetGestureState();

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
    return Math.max(MIN_SCALE, Math.min(2.2, Math.round(fit * 100) / 100));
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

  function setScale(nextScale, anchor) {
    if (!numPages) return scale;
    var clamped = Math.max(MIN_SCALE, Math.min(MAX_SCALE, Math.round(nextScale * 100) / 100));
    if (clamped === scale) {
      if (anchor) applyPanOnly(anchor);
      return scale;
    }
    var anchorPage = activePage;
    scale = clamped;
    renderedMeta.clear();
    renderQueue.length = 0;
    updateAllSlotSizes();

    if (anchor && anchor.slot && anchor.slot.isConnected) {
      var rect = anchor.slot.getBoundingClientRect();
      scroller.scrollLeft += (rect.left + anchor.u * rect.width) - anchor.clientX;
      scroller.scrollTop += (rect.top + anchor.v * rect.height) - anchor.clientY;
    } else {
      var anchorSlot = slots[anchorPage - 1];
      if (anchorSlot) {
        scroller.scrollTop = Math.max(0, anchorSlot.offsetTop - 16);
      }
    }

    renderedLru.slice().forEach(function (p) {
      if (!visibleSet.has(p)) evictPage(p);
    });
    visibleSet.forEach(function (p) { enqueueRender(p); });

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
    isGestureActive: function () {
      return Boolean(gesture && gesture.source !== 'wheel') || touchCooldown;
    },
    destroy: destroyCurrent
  };
}
`;
