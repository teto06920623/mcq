export default String.raw`
import { getPageStrokes, savePageStrokes } from '/js/summary/db.js';

var TOUCH_ESTABLISH_MS = 220;
var TOUCH_ESTABLISH_PX = 20;

function distToSegmentSq(px, py, ax, ay, bx, by) {
  var abx = bx - ax;
  var aby = by - ay;
  var lenSq = abx * abx + aby * aby;
  if (lenSq === 0) {
    var dx0 = px - ax;
    var dy0 = py - ay;
    return dx0 * dx0 + dy0 * dy0;
  }
  var t = ((px - ax) * abx + (py - ay) * aby) / lenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  var cx = ax + t * abx;
  var cy = ay + t * aby;
  var dx = px - cx;
  var dy = py - cy;
  return dx * dx + dy * dy;
}

function hitTestStroke(stroke, px, py, cssW, cssH, eraserRadius) {
  var pts = stroke.points;
  if (!pts || !pts.length) return false;
  var scaleW = stroke.tool === 'highlighter' ? stroke.width * 2.2 : stroke.width * 0.5;
  var pad = eraserRadius + (scaleW * (cssW / 800));
  var padSq = pad * pad;

  if (pts.length === 1) {
    var dx = px - pts[0].x * cssW;
    var dy = py - pts[0].y * cssH;
    return (dx * dx + dy * dy) <= padSq;
  }

  for (var i = 1; i < pts.length; i++) {
    var ax = pts[i - 1].x * cssW;
    var ay = pts[i - 1].y * cssH;
    var bx = pts[i].x * cssW;
    var by = pts[i].y * cssH;
    if (distToSegmentSq(px, py, ax, ay, bx, by) <= padSq) {
      return true;
    }
  }
  return false;
}

function makeStrokeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function createInkEngine(opts) {
  var scroller = opts.scroller;
  var onStatus = opts.onStatus || function () {};
  var onUndoChange = opts.onUndoChange || function () {};
  var gestureGuard = function () { return false; };

  var state = {
    docId: null,
    tool: 'pen',
    color: '#111827',
    width: 3,
    palmReject: false, // false = قلم + لمس (مناسب للموبايل بدون قلم)، true = قلم فقط (عزل كامل لراحة اليد)
    spacePan: false
  };

  var strokesCache = new Map();
  var mountedPages = new Map();
  var saveTimers = new Map();
  var undoStack = [];
  var redoStack = [];
  var MAX_UNDO = 80;

  var activeDraw = null;
  var mousePan = null;

  function notifyUndo() {
    onUndoChange(undoStack.length > 0, redoStack.length > 0);
  }

  function pushUndo(action) {
    undoStack.push(action);
    if (undoStack.length > MAX_UNDO) undoStack.shift();
    redoStack.length = 0;
    notifyUndo();
  }

  function scheduleSave(pageNum) {
    if (!state.docId) return;
    var docId = state.docId;
    var key = docId + '::' + pageNum;
    if (saveTimers.has(key)) clearTimeout(saveTimers.get(key));
    onStatus('جارٍ الحفظ...', 'saving');
    var timer = setTimeout(function () {
      saveTimers.delete(key);
      var list = strokesCache.get(pageNum) || [];
      savePageStrokes(docId, pageNum, list)
        .then(function () { onStatus('تم الحفظ', ''); })
        .catch(function (err) {
          console.error('IndexedDB save failed:', err);
          onStatus('خطأ في الحفظ', 'error');
        });
    }, 180);
    saveTimers.set(key, timer);
  }

  function getDpr() {
    return Math.min(window.devicePixelRatio || 1, 2);
  }

  function setupCanvas(canvas, cssW, cssH, dpr, desync) {
    var targetW = Math.max(1, Math.round(cssW * dpr));
    var targetH = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== targetW) canvas.width = targetW;
    if (canvas.height !== targetH) canvas.height = targetH;
    var ctx = canvas.getContext('2d', desync ? { desynchronized: true } : undefined);
    if (!ctx) ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function strokeWidthPx(stroke, point, cssW) {
    var base = stroke.width * (cssW / 800);
    if (stroke.tool === 'highlighter') {
      return Math.max(10, base * 4.6);
    }
    var p = typeof point.p === 'number' ? point.p : 0.5;
    return Math.max(0.75, base * (0.42 + p * 1.16));
  }

  function drawPenStroke(ctx, stroke, cssW, cssH) {
    var pts = stroke.points;
    if (!pts || !pts.length) return;
    ctx.save();
    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (pts.length === 1) {
      var r = strokeWidthPx(stroke, pts[0], cssW) * 0.5;
      ctx.beginPath();
      ctx.arc(pts[0].x * cssW, pts[0].y * cssH, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    var prevX = pts[0].x * cssW;
    var prevY = pts[0].y * cssH;
    var prevMidX = prevX;
    var prevMidY = prevY;

    for (var i = 1; i < pts.length; i++) {
      var curX = pts[i].x * cssW;
      var curY = pts[i].y * cssH;
      var midX = (prevX + curX) * 0.5;
      var midY = (prevY + curY) * 0.5;

      ctx.lineWidth = strokeWidthPx(stroke, pts[i], cssW);
      ctx.beginPath();
      ctx.moveTo(prevMidX, prevMidY);
      ctx.quadraticCurveTo(prevX, prevY, midX, midY);
      ctx.stroke();

      prevMidX = midX;
      prevMidY = midY;
      prevX = curX;
      prevY = curY;
    }

    ctx.lineWidth = strokeWidthPx(stroke, pts[pts.length - 1], cssW);
    ctx.beginPath();
    ctx.moveTo(prevMidX, prevMidY);
    ctx.lineTo(prevX, prevY);
    ctx.stroke();
    ctx.restore();
  }

  function drawHighlighterStroke(ctx, stroke, cssW, cssH) {
    var pts = stroke.points;
    if (!pts || !pts.length) return;
    ctx.save();
    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = strokeWidthPx(stroke, pts[0], cssW);

    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0].x * cssW, pts[0].y * cssH, ctx.lineWidth * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.beginPath();
    var p0x = pts[0].x * cssW;
    var p0y = pts[0].y * cssH;
    ctx.moveTo(p0x, p0y);

    for (var i = 1; i < pts.length - 1; i++) {
      var x = pts[i].x * cssW;
      var y = pts[i].y * cssH;
      var midX = (x + pts[i + 1].x * cssW) * 0.5;
      var midY = (y + pts[i + 1].y * cssH) * 0.5;
      ctx.quadraticCurveTo(x, y, midX, midY);
    }
    var last = pts[pts.length - 1];
    ctx.lineTo(last.x * cssW, last.y * cssH);
    ctx.stroke();
    ctx.restore();
  }

  function redrawPage(pageNum) {
    var entry = mountedPages.get(pageNum);
    if (!entry) return;
    var list = strokesCache.get(pageNum) || [];
    entry.hlCtx.clearRect(0, 0, entry.cssW, entry.cssH);
    entry.inkCtx.clearRect(0, 0, entry.cssW, entry.cssH);
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (s.tool === 'highlighter') {
        drawHighlighterStroke(entry.hlCtx, s, entry.cssW, entry.cssH);
      } else {
        drawPenStroke(entry.inkCtx, s, entry.cssW, entry.cssH);
      }
    }
  }

  function drawActiveIncremental(entry, stroke, fromIdx) {
    var ctx = entry.activeCtx;
    var pts = stroke.points;
    if (stroke.tool === 'highlighter') {
      ctx.clearRect(0, 0, entry.cssW, entry.cssH);
      drawHighlighterStroke(ctx, stroke, entry.cssW, entry.cssH);
      return;
    }

    ctx.save();
    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (pts.length === 1) {
      var r = strokeWidthPx(stroke, pts[0], entry.cssW) * 0.5;
      ctx.beginPath();
      ctx.arc(pts[0].x * entry.cssW, pts[0].y * entry.cssH, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    var start = Math.max(1, fromIdx);
    for (var i = start; i < pts.length; i++) {
      var pPrev = pts[i - 1];
      var pCur = pts[i];
      var ax = pPrev.x * entry.cssW;
      var ay = pPrev.y * entry.cssH;
      var bx = pCur.x * entry.cssW;
      var by = pCur.y * entry.cssH;

      var sx = ax;
      var sy = ay;
      if (i > 1) {
        var pPrev2 = pts[i - 2];
        sx = (pPrev2.x * entry.cssW + ax) * 0.5;
        sy = (pPrev2.y * entry.cssH + ay) * 0.5;
      }
      var ex = (ax + bx) * 0.5;
      var ey = (ay + by) * 0.5;

      ctx.lineWidth = strokeWidthPx(stroke, pCur, entry.cssW);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(ax, ay, ex, ey);
      ctx.stroke();
    }
    ctx.restore();
  }

  function normPoint(entry, e, prevPt, prevTime) {
    var rect = entry.rect;
    var nx = (e.clientX - rect.left) / rect.width;
    var ny = (e.clientY - rect.top) / rect.height;
    if (nx < 0) nx = 0; else if (nx > 1) nx = 1;
    if (ny < 0) ny = 0; else if (ny > 1) ny = 1;

    var p = 0.5;
    if (e.pointerType === 'pen' && e.pressure > 0 && e.pressure <= 1) {
      p = e.pressure;
    } else if (prevPt && prevTime != null) {
      var dt = Math.max(1, (e.timeStamp || performance.now()) - prevTime);
      var dist = Math.hypot((nx - prevPt.x) * rect.width, (ny - prevPt.y) * rect.height);
      var speed = dist / dt;
      var targetP = 0.72 - Math.min(0.42, speed * 0.22);
      p = prevPt.p * 0.65 + targetP * 0.35;
    }
    return { x: nx, y: ny, p: Math.round(p * 1000) / 1000 };
  }

  function commitActiveStroke() {
    if (!activeDraw) return;
    var ad = activeDraw;
    activeDraw = null;

    var entry = ad.entry;
    entry.activeCtx.clearRect(0, 0, entry.cssW, entry.cssH);
    entry.activeCanvas.classList.remove('hl-preview');

    if (ad.mode === 'erase') {
      if (ad.removed.length) {
        pushUndo({ pageNum: entry.pageNum, kind: 'erase', removed: ad.removed });
        scheduleSave(entry.pageNum);
      }
      return;
    }

    var stroke = ad.stroke;
    if (!stroke || !stroke.points.length) return;

    var list = strokesCache.get(entry.pageNum);
    if (!list) {
      list = [];
      strokesCache.set(entry.pageNum, list);
    }
    list.push(stroke);

    if (stroke.tool === 'highlighter') {
      drawHighlighterStroke(entry.hlCtx, stroke, entry.cssW, entry.cssH);
    } else {
      drawPenStroke(entry.inkCtx, stroke, entry.cssW, entry.cssH);
    }

    pushUndo({ pageNum: entry.pageNum, kind: 'add', stroke: stroke });
    scheduleSave(entry.pageNum);
  }

  function cancelTentativeTouchDraw() {
    if (!activeDraw || activeDraw.pointerType !== 'touch') return false;
    var ad = activeDraw;
    activeDraw = null;

    var entry = ad.entry;
    try { entry.activeCanvas.releasePointerCapture(ad.pointerId); } catch (err) {}
    entry.activeCtx.clearRect(0, 0, entry.cssW, entry.cssH);
    entry.activeCanvas.classList.remove('hl-preview');

    if (ad.mode === 'erase' && ad.removed.length) {
      var list = strokesCache.get(entry.pageNum) || [];
      strokesCache.set(entry.pageNum, list.concat(ad.removed));
      redrawPage(entry.pageNum);
    }
    return true;
  }

  function eraseAtEvent(entry, e) {
    var rect = entry.rect;
    var px = e.clientX - rect.left;
    var py = e.clientY - rect.top;
    var list = strokesCache.get(entry.pageNum);
    if (!list || !list.length) return;

    var radius = Math.max(10, state.width * 2.2);
    var changed = false;
    for (var i = list.length - 1; i >= 0; i--) {
      if (hitTestStroke(list[i], px, py, entry.cssW, entry.cssH, radius)) {
        activeDraw.removed.push(list[i]);
        list.splice(i, 1);
        changed = true;
      }
    }
    if (changed) {
      redrawPage(entry.pageNum);
    }
  }

  function onPointerDown(entry, e) {
    if (state.spacePan || e.button === 1) {
      mousePan = { id: e.pointerId, x: e.clientX, y: e.clientY };
      scroller.classList.add('is-panning');
      try { entry.activeCanvas.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
      return;
    }

    if (state.tool === 'pan') return;

    if (e.pointerType === 'touch') {
      // في وضع "قلم فقط": تجاهل اللمسة الواحدة بالكامل (لا ترسم ولا تسكرول)
      if (state.palmReject) {
        e.preventDefault();
        return;
      }
      // أثناء إيماءة صابعين أو بقاء صابع بعد انتهاء الإيماءة
      if (gestureGuard() || activeDraw) {
        e.preventDefault();
        return;
      }
    }

    if (e.button !== 0 && e.pointerType === 'mouse') return;

    if (activeDraw && activeDraw.pointerId !== e.pointerId) {
      e.preventDefault();
      return;
    }

    e.preventDefault();
    entry.rect = entry.activeCanvas.getBoundingClientRect();
    try { entry.activeCanvas.setPointerCapture(e.pointerId); } catch (err) {}

    if (state.tool === 'eraser') {
      activeDraw = {
        mode: 'erase',
        pointerId: e.pointerId,
        pointerType: e.pointerType,
        entry: entry,
        removed: [],
        startTime: performance.now(),
        startX: e.clientX,
        startY: e.clientY,
        established: false
      };
      eraseAtEvent(entry, e);
      return;
    }

    var stroke = {
      id: makeStrokeId(),
      tool: state.tool,
      color: state.color,
      width: state.width,
      points: []
    };

    var pt = normPoint(entry, e, null, null);
    stroke.points.push(pt);

    if (stroke.tool === 'highlighter') {
      entry.activeCanvas.classList.add('hl-preview');
    } else {
      entry.activeCanvas.classList.remove('hl-preview');
    }

    activeDraw = {
      mode: 'draw',
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      entry: entry,
      stroke: stroke,
      lastTime: e.timeStamp || performance.now(),
      drawnCount: 0,
      rafPending: false,
      startTime: performance.now(),
      startX: e.clientX,
      startY: e.clientY,
      established: false
    };

    drawActiveIncremental(entry, stroke, 1);
    activeDraw.drawnCount = stroke.points.length;
  }

  function onPointerMove(entry, e) {
    if (mousePan && mousePan.id === e.pointerId) {
      scroller.scrollLeft -= (e.clientX - mousePan.x);
      scroller.scrollTop -= (e.clientY - mousePan.y);
      mousePan.x = e.clientX;
      mousePan.y = e.clientY;
      e.preventDefault();
      return;
    }

    if (!activeDraw || activeDraw.pointerId !== e.pointerId || activeDraw.entry !== entry) return;
    e.preventDefault();

    if (
      activeDraw.pointerType === 'touch' &&
      !activeDraw.established &&
      Math.hypot(e.clientX - activeDraw.startX, e.clientY - activeDraw.startY) >= TOUCH_ESTABLISH_PX
    ) {
      activeDraw.established = true;
    }

    var events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [e];
    if (!events || !events.length) events = [e];

    if (activeDraw.mode === 'erase') {
      for (var k = 0; k < events.length; k++) {
        eraseAtEvent(entry, events[k]);
      }
      return;
    }

    var stroke = activeDraw.stroke;
    for (var i = 0; i < events.length; i++) {
      var ev = events[i];
      var prevPt = stroke.points[stroke.points.length - 1];
      var pt = normPoint(entry, ev, prevPt, activeDraw.lastTime);
      var d = Math.hypot((pt.x - prevPt.x) * entry.rect.width, (pt.y - prevPt.y) * entry.rect.height);
      if (d < 0.75) continue;
      stroke.points.push(pt);
      activeDraw.lastTime = ev.timeStamp || performance.now();
    }

    if (!activeDraw.rafPending) {
      activeDraw.rafPending = true;
      var ad = activeDraw;
      requestAnimationFrame(function () {
        if (!activeDraw || activeDraw !== ad) return;
        ad.rafPending = false;
        drawActiveIncremental(ad.entry, ad.stroke, ad.drawnCount);
        ad.drawnCount = ad.stroke.points.length;
      });
    }
  }

  function onPointerUp(entry, e) {
    if (mousePan && mousePan.id === e.pointerId) {
      try { entry.activeCanvas.releasePointerCapture(e.pointerId); } catch (err) {}
      mousePan = null;
      scroller.classList.remove('is-panning');
      return;
    }
    if (!activeDraw || activeDraw.pointerId !== e.pointerId) return;
    try { entry.activeCanvas.releasePointerCapture(e.pointerId); } catch (err) {}
    commitActiveStroke();
  }

  function mountPage(pageNum, slot, cssW, cssH) {
    var dpr = getDpr();
    var existing = mountedPages.get(pageNum);
    if (existing) {
      existing.cssW = cssW;
      existing.cssH = cssH;
      existing.hlCtx = setupCanvas(existing.hlCanvas, cssW, cssH, dpr, false);
      existing.inkCtx = setupCanvas(existing.inkCanvas, cssW, cssH, dpr, false);
      existing.activeCtx = setupCanvas(existing.activeCanvas, cssW, cssH, dpr, true);
      redrawPage(pageNum);
      return;
    }

    var hlCanvas = document.createElement('canvas');
    hlCanvas.className = 'hl-layer';
    var inkCanvas = document.createElement('canvas');
    inkCanvas.className = 'ink-layer';
    var activeCanvas = document.createElement('canvas');
    activeCanvas.className = 'active-layer';

    slot.appendChild(hlCanvas);
    slot.appendChild(inkCanvas);
    slot.appendChild(activeCanvas);

    var entry = {
      pageNum: pageNum,
      cssW: cssW,
      cssH: cssH,
      rect: null,
      hlCanvas: hlCanvas,
      inkCanvas: inkCanvas,
      activeCanvas: activeCanvas,
      hlCtx: setupCanvas(hlCanvas, cssW, cssH, dpr, false),
      inkCtx: setupCanvas(inkCanvas, cssW, cssH, dpr, false),
      activeCtx: setupCanvas(activeCanvas, cssW, cssH, dpr, true)
    };

    activeCanvas.addEventListener('pointerdown', function (e) { onPointerDown(entry, e); });
    activeCanvas.addEventListener('pointermove', function (e) { onPointerMove(entry, e); });
    activeCanvas.addEventListener('pointerup', function (e) { onPointerUp(entry, e); });
    activeCanvas.addEventListener('pointercancel', function (e) { onPointerUp(entry, e); });

    mountedPages.set(pageNum, entry);

    if (strokesCache.has(pageNum)) {
      redrawPage(pageNum);
    } else if (state.docId) {
      var docIdAtMount = state.docId;
      getPageStrokes(docIdAtMount, pageNum).then(function (list) {
        if (state.docId !== docIdAtMount) return;
        if (!strokesCache.has(pageNum)) {
          strokesCache.set(pageNum, list);
        }
        redrawPage(pageNum);
      });
    }
  }

  function unmountPage(pageNum) {
    var entry = mountedPages.get(pageNum);
    if (!entry) return;
    if (activeDraw && activeDraw.entry === entry) {
      commitActiveStroke();
    }
    entry.hlCanvas.width = 0; entry.hlCanvas.height = 0;
    entry.inkCanvas.width = 0; entry.inkCanvas.height = 0;
    entry.activeCanvas.width = 0; entry.activeCanvas.height = 0;
    if (entry.hlCanvas.parentNode) entry.hlCanvas.parentNode.removeChild(entry.hlCanvas);
    if (entry.inkCanvas.parentNode) entry.inkCanvas.parentNode.removeChild(entry.inkCanvas);
    if (entry.activeCanvas.parentNode) entry.activeCanvas.parentNode.removeChild(entry.activeCanvas);
    mountedPages.delete(pageNum);
  }

  function undo() {
    if (!undoStack.length) return;
    var act = undoStack.pop();
    var list = strokesCache.get(act.pageNum) || [];

    if (act.kind === 'add') {
      strokesCache.set(act.pageNum, list.filter(function (s) { return s.id !== act.stroke.id; }));
    } else if (act.kind === 'erase') {
      strokesCache.set(act.pageNum, list.concat(act.removed));
    }

    redoStack.push(act);
    redrawPage(act.pageNum);
    scheduleSave(act.pageNum);
    notifyUndo();
  }

  function redo() {
    if (!redoStack.length) return;
    var act = redoStack.pop();
    var list = strokesCache.get(act.pageNum) || [];

    if (act.kind === 'add') {
      list.push(act.stroke);
      strokesCache.set(act.pageNum, list);
    } else if (act.kind === 'erase') {
      var removeIds = {};
      act.removed.forEach(function (s) { removeIds[s.id] = true; });
      strokesCache.set(act.pageNum, list.filter(function (s) { return !removeIds[s.id]; }));
    }

    undoStack.push(act);
    redrawPage(act.pageNum);
    scheduleSave(act.pageNum);
    notifyUndo();
  }

  function clearPage(pageNum) {
    var list = strokesCache.get(pageNum) || [];
    if (!list.length) return;
    pushUndo({ pageNum: pageNum, kind: 'erase', removed: list.slice() });
    strokesCache.set(pageNum, []);
    redrawPage(pageNum);
    scheduleSave(pageNum);
  }

  function setDoc(docId) {
    state.docId = docId;
    strokesCache.clear();
    undoStack.length = 0;
    redoStack.length = 0;
    notifyUndo();
  }

  function refreshAllPages() {
    strokesCache.clear();
    mountedPages.forEach(function (entry, pageNum) {
      if (!state.docId) return;
      getPageStrokes(state.docId, pageNum).then(function (list) {
        strokesCache.set(pageNum, list);
        redrawPage(pageNum);
      });
    });
  }

  function isDrawing() {
    return Boolean(activeDraw);
  }

  function isPenDrawing() {
    return Boolean(activeDraw && activeDraw.pointerType === 'pen');
  }

  function isTouchDrawingEstablished() {
    if (!activeDraw || activeDraw.pointerType !== 'touch') return false;
    return Boolean(
      activeDraw.established ||
      (performance.now() - activeDraw.startTime > TOUCH_ESTABLISH_MS)
    );
  }

  return {
    setDoc: setDoc,
    setTool: function (t) { state.tool = t; },
    setColor: function (c) { state.color = c; },
    setWidth: function (w) { state.width = w; },
    setPalmReject: function (v) { state.palmReject = Boolean(v); },
    setSpacePan: function (v) { state.spacePan = Boolean(v); },
    setGestureGuard: function (fn) { gestureGuard = typeof fn === 'function' ? fn : function () { return false; }; },
    isDrawing: isDrawing,
    isPenDrawing: isPenDrawing,
    isTouchDrawingEstablished: isTouchDrawingEstablished,
    cancelTentativeTouchDraw: cancelTentativeTouchDraw,
    mountPage: mountPage,
    unmountPage: unmountPage,
    undo: undo,
    redo: redo,
    clearPage: clearPage,
    refreshAllPages: refreshAllPages
  };
}
`;
