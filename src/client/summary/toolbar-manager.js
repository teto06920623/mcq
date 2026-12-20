export default String.raw`
(function () {
  var STORAGE_KEY = 'mcq_summary_toolbar_state_v1';
  var MARGIN = 8;
  var DRAG_THRESHOLD = 6;

  var ICON_DRAG = '<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="3.5" r="1.3"/><circle cx="10.5" cy="3.5" r="1.3"/><circle cx="5.5" cy="8" r="1.3"/><circle cx="10.5" cy="8" r="1.3"/><circle cx="5.5" cy="12.5" r="1.3"/><circle cx="10.5" cy="12.5" r="1.3"/></svg>';
  var ICON_DETACH = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14L21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>';
  var ICON_DOCK = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16"/><path d="M12 19V9"/><path d="M7 14l5-5 5 5"/></svg>';
  var ICON_VERTICAL = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="8" y="3" width="8" height="18" rx="2"/></svg>';
  var ICON_HORIZONTAL = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="8" width="18" height="8" rx="2"/></svg>';
  var ICON_COLLAPSE = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M4 4l4 4M20 4l-4 4M4 20l4-4M20 20l-4-4"/></svg>';
  var ICON_BALL = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';

  var body = document.body;
  var topbar = document.querySelector('header.topbar');
  var toolbar = document.querySelector('.reader-toolbar');
  var scroller = document.getElementById('pdf-scroller');
  if (!body || !topbar || !toolbar || !scroller) return;

  function loadState() {
    var fallback = {
      mode: 'docked',
      orientation: 'horizontal',
      barPos: null,
      ballPos: null
    };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return fallback;
      return {
        mode: (parsed.mode === 'floating' || parsed.mode === 'collapsed') ? parsed.mode : 'docked',
        orientation: parsed.orientation === 'vertical' ? 'vertical' : 'horizontal',
        barPos: (parsed.barPos && typeof parsed.barPos.x === 'number' && typeof parsed.barPos.y === 'number') ? parsed.barPos : null,
        ballPos: (parsed.ballPos && typeof parsed.ballPos.x === 'number' && typeof parsed.ballPos.y === 'number') ? parsed.ballPos : null
      };
    } catch (e) {
      return fallback;
    }
  }

  var state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function updateTopbarHeight() {
    if (body.classList.contains('topbar-hidden')) return;
    var h = Math.round(topbar.getBoundingClientRect().height);
    if (h > 0) body.style.setProperty('--topbar-h', h + 'px');
  }

  function clampPos(x, y, width, height) {
    var maxX = Math.max(MARGIN, window.innerWidth - width - MARGIN);
    var maxY = Math.max(MARGIN, window.innerHeight - height - MARGIN);
    return {
      x: Math.round(Math.max(MARGIN, Math.min(maxX, x))),
      y: Math.round(Math.max(MARGIN, Math.min(maxY, y)))
    };
  }

  function makeBtn(className, title, html) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tb-btn wm-btn ' + className;
    btn.title = title;
    btn.setAttribute('aria-label', title);
    btn.innerHTML = html;
    return btn;
  }

  // بناء أزرار التحكم وحقنها في بداية الشريط (اليمين في RTL لتكون ظاهرة دائماً)
  var controls = document.createElement('div');
  controls.className = 'tb-wm-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'التحكم في موضع شريط الأدوات');

  var dragHandle = makeBtn('wm-handle wm-only-floating', 'اسحب لتحريك الشريط', ICON_DRAG);
  var dockBtn = makeBtn('wm-dock', 'فصل الشريط ليتحرك بحرية', ICON_DETACH);
  var orientBtn = makeBtn('wm-orient wm-only-floating', 'تحويل لشريط طولي', ICON_VERTICAL);
  var collapseBtn = makeBtn('wm-collapse', 'ضم الشريط في شكل زر عائم', ICON_COLLAPSE);

  controls.appendChild(dragHandle);
  controls.appendChild(dockBtn);
  controls.appendChild(orientBtn);
  controls.appendChild(collapseBtn);
  toolbar.insertBefore(controls, toolbar.firstChild);

  // بناء الكرة العائمة (وضع الطيّ)
  var ball = document.createElement('button');
  ball.type = 'button';
  ball.className = 'tb-fab-ball';
  ball.title = 'فتح شريط الأدوات (أو اسحب للتحريك)';
  ball.setAttribute('aria-label', 'فتح شريط الأدوات');
  ball.innerHTML = ICON_BALL + '<span class="tb-fab-dot" aria-hidden="true"></span>';
  ball.hidden = true;
  document.body.appendChild(ball);

  var ballDot = ball.querySelector('.tb-fab-dot');

  function updateBallDot() {
    var activeSwatch = toolbar.querySelector('.swatch.active');
    if (activeSwatch && ballDot) {
      ballDot.style.background = activeSwatch.dataset.color || activeSwatch.style.backgroundColor || '#38bdf8';
    }
  }

  function applyState(anchorRect) {
    var isFloating = state.mode === 'floating';
    var isCollapsed = state.mode === 'collapsed';
    var isVertical = isFloating && state.orientation === 'vertical';

    toolbar.classList.toggle('is-floating', isFloating);
    toolbar.classList.toggle('is-collapsed', isCollapsed);
    toolbar.classList.toggle('is-vertical', isVertical);
    toolbar.dataset.wmState = state.mode;

    ball.hidden = !isCollapsed;

    dockBtn.title = isFloating ? 'تثبيت الشريط أعلى الصفحة' : 'فصل الشريط ليتحرك بحرية';
    dockBtn.setAttribute('aria-label', dockBtn.title);
    dockBtn.innerHTML = isFloating ? ICON_DOCK : ICON_DETACH;
    dockBtn.classList.toggle('active', isFloating);

    orientBtn.title = state.orientation === 'vertical' ? 'تحويل لشريط أفقي' : 'تحويل لشريط طولي';
    orientBtn.setAttribute('aria-label', orientBtn.title);
    orientBtn.innerHTML = state.orientation === 'vertical' ? ICON_HORIZONTAL : ICON_VERTICAL;

    if (isFloating) {
      var x = anchorRect ? anchorRect.left : (state.barPos ? state.barPos.x : null);
      var y = anchorRect ? anchorRect.top : (state.barPos ? state.barPos.y : null);
      var w = toolbar.offsetWidth || 102;
      var h = toolbar.offsetHeight || 48;

      if (x == null || y == null) {
        var topOffset = body.classList.contains('topbar-hidden')
          ? 0
          : (topbar.getBoundingClientRect().height || 62);
        x = state.orientation === 'vertical'
          ? MARGIN
          : Math.max(MARGIN, (window.innerWidth - w) / 2);
        y = topOffset + 12;
      }

      var clampedBar = clampPos(x, y, w, h);
      state.barPos = clampedBar;
      toolbar.style.left = clampedBar.x + 'px';
      toolbar.style.top = clampedBar.y + 'px';
    } else {
      toolbar.style.left = '';
      toolbar.style.top = '';
    }

    if (isCollapsed) {
      var bw = ball.offsetWidth || 48;
      var bh = ball.offsetHeight || 48;
      var bx = state.ballPos ? state.ballPos.x : MARGIN;
      var by = state.ballPos ? state.ballPos.y : 100;
      var clampedBall = clampPos(bx, by, bw, bh);
      state.ballPos = clampedBall;
      ball.style.left = clampedBall.x + 'px';
      ball.style.top = clampedBall.y + 'px';
    }

    updateBallDot();
    saveState();
  }

  // أزرار التحكم
  dockBtn.addEventListener('click', function () {
    state.mode = state.mode === 'floating' ? 'docked' : 'floating';
    applyState(null);
  });

  orientBtn.addEventListener('click', function () {
    var rect = toolbar.getBoundingClientRect();
    state.orientation = state.orientation === 'vertical' ? 'horizontal' : 'vertical';
    state.mode = 'floating';
    applyState({ left: rect.left, top: rect.top });
  });

  collapseBtn.addEventListener('click', function () {
    var rect = toolbar.getBoundingClientRect();
    state.ballPos = { x: rect.left, y: Math.max(MARGIN, rect.top) };
    state.mode = 'collapsed';
    applyState(null);
  });

  toolbar.addEventListener('click', function () {
    updateBallDot();
  });

  // سحب الشريط العائم من المقبض
  var barDrag = null;

  dragHandle.addEventListener('pointerdown', function (e) {
    if (state.mode !== 'floating') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();

    var rect = toolbar.getBoundingClientRect();
    barDrag = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left,
      originY: rect.top,
      width: rect.width,
      height: rect.height
    };
    toolbar.classList.add('is-dragging');
    try { dragHandle.setPointerCapture(e.pointerId); } catch (err) {}
  });

  dragHandle.addEventListener('pointermove', function (e) {
    if (!barDrag || barDrag.id !== e.pointerId) return;
    e.preventDefault();
    var c = clampPos(
      barDrag.originX + (e.clientX - barDrag.startX),
      barDrag.originY + (e.clientY - barDrag.startY),
      barDrag.width,
      barDrag.height
    );
    state.barPos = c;
    toolbar.style.left = c.x + 'px';
    toolbar.style.top = c.y + 'px';
  });

  function endBarDrag(e) {
    if (!barDrag || barDrag.id !== e.pointerId) return;
    try { dragHandle.releasePointerCapture(e.pointerId); } catch (err) {}
    barDrag = null;
    toolbar.classList.remove('is-dragging');
    saveState();
  }

  dragHandle.addEventListener('pointerup', endBarDrag);
  dragHandle.addEventListener('pointercancel', endBarDrag);

  // سحب الكرة العائمة أو الضغط عليها لفتح الشريط
  var ballDrag = null;

  ball.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    var rect = ball.getBoundingClientRect();
    ballDrag = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left,
      originY: rect.top,
      width: rect.width,
      height: rect.height,
      moved: false
    };
    ball.classList.add('is-dragging');
    try { ball.setPointerCapture(e.pointerId); } catch (err) {}
  });

  ball.addEventListener('pointermove', function (e) {
    if (!ballDrag || ballDrag.id !== e.pointerId) return;
    e.preventDefault();
    var dx = e.clientX - ballDrag.startX;
    var dy = e.clientY - ballDrag.startY;
    if (!ballDrag.moved && Math.hypot(dx, dy) >= DRAG_THRESHOLD) {
      ballDrag.moved = true;
    }
    if (!ballDrag.moved) return;
    var c = clampPos(ballDrag.originX + dx, ballDrag.originY + dy, ballDrag.width, ballDrag.height);
    state.ballPos = c;
    ball.style.left = c.x + 'px';
    ball.style.top = c.y + 'px';
  });

  function endBallDrag(e, isCancel) {
    if (!ballDrag || ballDrag.id !== e.pointerId) return;
    var wasMoved = ballDrag.moved;
    try { ball.releasePointerCapture(e.pointerId); } catch (err) {}
    ballDrag = null;
    ball.classList.remove('is-dragging');

    if (!isCancel && !wasMoved) {
      var rect = ball.getBoundingClientRect();
      state.mode = 'floating';
      applyState({ left: rect.left, top: rect.top });
    } else if (wasMoved) {
      saveState();
    }
  }

  ball.addEventListener('pointerup', function (e) { endBallDrag(e, false); });
  ball.addEventListener('pointercancel', function (e) { endBallDrag(e, true); });
  ball.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      var rect = ball.getBoundingClientRect();
      state.mode = 'floating';
      applyState({ left: rect.left, top: rect.top });
    }
  });

  // إخفاء بار MCQ Hub تلقائياً عند السكرول للأسفل وإظهاره عند السكرول للأعلى
  var lastScrollTop = scroller.scrollTop;
  var scrollAcc = 0;
  var lockUntil = 0;
  var scrollRaf = false;

  function onScrollFrame() {
    scrollRaf = false;
    var now = Date.now();
    var st = Math.max(0, scroller.scrollTop);
    var delta = st - lastScrollTop;
    lastScrollTop = st;

    if (st <= 12) {
      scrollAcc = 0;
      if (body.classList.contains('topbar-hidden')) {
        body.classList.remove('topbar-hidden');
        lockUntil = now + 260;
      }
      return;
    }

    if (now < lockUntil || Math.abs(delta) < 1) return;

    var maxScroll = scroller.scrollHeight - scroller.clientHeight;
    var topbarH = topbar.getBoundingClientRect().height || 62;

    if ((delta > 0 && scrollAcc < 0) || (delta < 0 && scrollAcc > 0)) {
      scrollAcc = 0;
    }
    scrollAcc += delta;

    if (scrollAcc >= 28) {
      scrollAcc = 0;
      if (!body.classList.contains('topbar-hidden') && maxScroll > topbarH + 40 && st > 24) {
        updateTopbarHeight();
        body.classList.add('topbar-hidden');
        lockUntil = now + 280;
      }
    } else if (scrollAcc <= -28) {
      scrollAcc = 0;
      if (body.classList.contains('topbar-hidden') && st < maxScroll - 4) {
        body.classList.remove('topbar-hidden');
        lockUntil = now + 280;
      }
    }
  }

  scroller.addEventListener('scroll', function () {
    if (scrollRaf) return;
    scrollRaf = true;
    requestAnimationFrame(onScrollFrame);
  }, { passive: true });

  window.addEventListener('resize', function () {
    updateTopbarHeight();
    if (state.mode !== 'docked') {
      applyState(null);
    }
  });

  updateTopbarHeight();
  applyState(null);
})();
`;
