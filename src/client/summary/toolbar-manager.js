export default String.raw`
(function () {
  var STORAGE_KEY = 'mcq_summary_toolbar_state_v1';
  var MARGIN = 8;
  var DRAG_THRESHOLD = 6;
  var QUICK_GAP = 10;
  var QUICK_SAFE_PAD = 18;
  var QUICK_CLOSE_DELAY = 420;

  var ICON_DRAG = '<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="3.5" r="1.3"/><circle cx="10.5" cy="3.5" r="1.3"/><circle cx="5.5" cy="8" r="1.3"/><circle cx="10.5" cy="8" r="1.3"/><circle cx="5.5" cy="12.5" r="1.3"/><circle cx="10.5" cy="12.5" r="1.3"/></svg>';
  var ICON_DETACH = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14L21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>';
  var ICON_DOCK = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16"/><path d="M12 19V9"/><path d="M7 14l5-5 5 5"/></svg>';
  var ICON_VERTICAL = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="8" y="3" width="8" height="18" rx="2"/></svg>';
  var ICON_HORIZONTAL = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="8" width="18" height="8" rx="2"/></svg>';
  var ICON_COLLAPSE = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M4 4l4 4M20 4l-4 4M4 20l4-4M20 20l-4-4"/></svg>';

  var ICON_PEN = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
  var ICON_HIGHLIGHTER = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>';
  var ICON_ERASER = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></svg>';
  var ICON_PAN = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 11V6a2 2 0 0 0-4 0"/><path d="M14 10V4a2 2 0 0 0-4 0v2"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>';

  var body = document.body;
  var topbar = document.querySelector('header.topbar');
  var toolbar = document.querySelector('.reader-toolbar');
  var scroller = document.getElementById('pdf-scroller');
  if (!body || !topbar || !toolbar || !scroller) return;

  function getToolIcon(tool) {
    if (tool === 'highlighter') return ICON_HIGHLIGHTER;
    if (tool === 'eraser') return ICON_ERASER;
    if (tool === 'pan') return ICON_PAN;
    return ICON_PEN;
  }

  function isDarkColor(hex) {
    var m = String(hex || '').trim().match(/^#([0-9a-f]{6})$/i);
    if (!m) return false;
    var n = parseInt(m[1], 16);
    var r = (n >> 16) & 255;
    var g = (n >> 8) & 255;
    var b = n & 255;
    return (r * 299 + g * 587 + b * 114) / 1000 < 65;
  }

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
  ball.setAttribute('aria-label', 'فتح شريط الأدوات أو التبديل السريع');
  ball.setAttribute('aria-haspopup', 'menu');
  ball.setAttribute('aria-expanded', 'false');
  ball.innerHTML = '<span class="tb-fab-icon" aria-hidden="true">' + ICON_PEN + '</span><span class="tb-fab-dot" aria-hidden="true"></span>';
  ball.hidden = true;
  document.body.appendChild(ball);

  var ballIcon = ball.querySelector('.tb-fab-icon');
  var ballDot = ball.querySelector('.tb-fab-dot');
  var lastRenderedTool = 'pen';

  // بناء قائمة التبديل السريع كعنصر مستقل عن زر الكرة
  var quickMenu = document.createElement('div');
  quickMenu.className = 'tb-fab-quick';
  quickMenu.setAttribute('role', 'menu');
  quickMenu.setAttribute('aria-label', 'تبديل سريع للأدوات والألوان');
  quickMenu.dataset.side = 'right';
  quickMenu.hidden = true;

  var quickToolsRow = document.createElement('div');
  quickToolsRow.className = 'tb-fq-tools';
  quickToolsRow.setAttribute('role', 'group');
  quickToolsRow.setAttribute('aria-label', 'الأدوات السريعة');

  var QUICK_TOOLS = [
    { tool: 'pen', label: 'قلم', icon: ICON_PEN },
    { tool: 'highlighter', label: 'تظليل', icon: ICON_HIGHLIGHTER },
    { tool: 'eraser', label: 'ممحاة', icon: ICON_ERASER }
  ];

  var quickToolBtns = QUICK_TOOLS.map(function (item) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tb-fq-tool';
    b.dataset.tool = item.tool;
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = item.icon + '<span>' + item.label + '</span>';
    b.addEventListener('click', function () {
      var target = toolbar.querySelector('.tool-btn[data-tool="' + item.tool + '"]');
      if (target) target.click();
      syncQuickMenu();
    });
    quickToolsRow.appendChild(b);
    return b;
  });

  var quickDivider = document.createElement('div');
  quickDivider.className = 'tb-fq-divider';
  quickDivider.setAttribute('aria-hidden', 'true');

  var quickColorsRow = document.createElement('div');
  quickColorsRow.className = 'tb-fq-colors';
  quickColorsRow.setAttribute('role', 'group');
  quickColorsRow.setAttribute('aria-label', 'الألوان');

  function findToolbarSwatch(color) {
    var list = toolbar.querySelectorAll('.swatch');
    for (var i = 0; i < list.length; i++) {
      if (list[i].dataset.color === color) return list[i];
    }
    return null;
  }

  var quickSwatchBtns = Array.prototype.slice.call(toolbar.querySelectorAll('.swatch')).map(function (sw) {
    var color = sw.dataset.color || sw.style.backgroundColor;
    var label = sw.title || color;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tb-fq-swatch';
    b.dataset.color = color;
    b.title = label;
    b.setAttribute('aria-label', label);
    b.setAttribute('aria-pressed', 'false');
    b.style.background = color;
    if (isDarkColor(color)) b.classList.add('is-dark');
    b.addEventListener('click', function () {
      var target = findToolbarSwatch(color);
      if (target) target.click();
      syncQuickMenu();
    });
    quickColorsRow.appendChild(b);
    return b;
  });

  var quickHint = document.createElement('div');
  quickHint.className = 'tb-fq-hint';
  quickHint.textContent = 'اضغط على الكرة لفتح الشريط · اسحب للتحريك';

  quickMenu.appendChild(quickToolsRow);
  quickMenu.appendChild(quickDivider);
  quickMenu.appendChild(quickColorsRow);
  quickMenu.appendChild(quickHint);
  document.body.appendChild(quickMenu);

  var quickCloseTimer = null;
  var quickHoverActive = false;
  var ballDrag = null;

  function isPointInQuickSafeZone(x, y) {
    if (quickMenu.hidden) return false;
    var b = ball.getBoundingClientRect();
    var m = quickMenu.getBoundingClientRect();
    var pad = QUICK_SAFE_PAD;
    return (
      x >= Math.min(b.left, m.left) - pad &&
      x <= Math.max(b.right, m.right) + pad &&
      y >= Math.min(b.top, m.top) - pad &&
      y <= Math.max(b.bottom, m.bottom) + pad
    );
  }

  function cancelQuickClose() {
    if (quickCloseTimer) {
      clearTimeout(quickCloseTimer);
      quickCloseTimer = null;
    }
  }

  function scheduleCloseQuickMenu() {
    if (quickCloseTimer) return;
    quickCloseTimer = setTimeout(closeQuickMenu, QUICK_CLOSE_DELAY);
  }

  function onQuickPointerMove(e) {
    if (e.pointerType !== 'mouse') return;
    if (isPointInQuickSafeZone(e.clientX, e.clientY)) {
      cancelQuickClose();
    } else {
      scheduleCloseQuickMenu();
    }
  }

  function onViewportLeave() {
    scheduleCloseQuickMenu();
  }

  function closeQuickMenu() {
    cancelQuickClose();
    if (quickHoverActive) {
      quickHoverActive = false;
      window.removeEventListener('pointermove', onQuickPointerMove);
      document.documentElement.removeEventListener('pointerleave', onViewportLeave);
    }
    quickMenu.classList.remove('is-open');
    quickMenu.hidden = true;
    ball.classList.remove('is-menu-open');
    ball.setAttribute('aria-expanded', 'false');
  }

  function syncQuickMenu() {
    var activeToolBtn = toolbar.querySelector('.tool-btn.active');
    var activeTool = activeToolBtn ? (activeToolBtn.dataset.tool || 'pen') : 'pen';
    var activeSwatch = toolbar.querySelector('.swatch.active');
    var activeColor = activeSwatch
      ? (activeSwatch.dataset.color || activeSwatch.style.backgroundColor || '#38bdf8')
      : '#38bdf8';

    if (ballDot) {
      ballDot.style.background = activeColor;
      ballDot.classList.toggle('is-dark', isDarkColor(activeColor));
    }

    if (ballIcon && lastRenderedTool !== activeTool) {
      lastRenderedTool = activeTool;
      ballIcon.innerHTML = getToolIcon(activeTool);
    }

    quickToolBtns.forEach(function (b) {
      var isAct = b.dataset.tool === activeTool;
      b.classList.toggle('active', isAct);
      b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });

    quickSwatchBtns.forEach(function (b) {
      var isAct = b.dataset.color === activeColor;
      b.classList.toggle('active', isAct);
      b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
  }

  function positionQuickMenu() {
    var rect = ball.getBoundingClientRect();
    var mw = quickMenu.offsetWidth || 214;
    var mh = quickMenu.offsetHeight || 152;
    var preferRight = (rect.left + rect.width / 2) < (window.innerWidth / 2);
    var side = preferRight ? 'right' : 'left';
    var rawX = preferRight ? (rect.right + QUICK_GAP) : (rect.left - mw - QUICK_GAP);
    var rawY = rect.top + (rect.height - mh) / 2;
    var clamped = clampPos(rawX, rawY, mw, mh);

    quickMenu.dataset.side = side;
    quickMenu.style.left = clamped.x + 'px';
    quickMenu.style.top = clamped.y + 'px';
  }

  function openQuickMenu() {
    cancelQuickClose();
    if (state.mode !== 'collapsed' || ballDrag || body.classList.contains('is-hub-mode')) return;
    syncQuickMenu();
    if (quickMenu.hidden) {
      quickMenu.hidden = false;
      positionQuickMenu();
      void quickMenu.offsetWidth;
      quickMenu.classList.add('is-open');
    }
    ball.classList.add('is-menu-open');
    ball.setAttribute('aria-expanded', 'true');
    if (!quickHoverActive) {
      quickHoverActive = true;
      window.addEventListener('pointermove', onQuickPointerMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onViewportLeave);
    }
  }

  ball.addEventListener('pointerenter', function (e) {
    if (e.pointerType !== 'mouse') return;
    openQuickMenu();
  });

  quickMenu.addEventListener('pointerenter', function (e) {
    if (e.pointerType !== 'mouse') return;
    cancelQuickClose();
  });

  document.addEventListener('pointerdown', function (e) {
    if (quickMenu.hidden) return;
    if (ball.contains(e.target) || quickMenu.contains(e.target)) return;
    closeQuickMenu();
  });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !quickMenu.hidden) {
      closeQuickMenu();
    }
  });

  function applyState(anchorRect) {
    var isFloating = state.mode === 'floating';
    var isCollapsed = state.mode === 'collapsed';
    var isVertical = isFloating && state.orientation === 'vertical';

    toolbar.classList.toggle('is-floating', isFloating);
    toolbar.classList.toggle('is-collapsed', isCollapsed);
    toolbar.classList.toggle('is-vertical', isVertical);
    toolbar.dataset.wmState = state.mode;

    ball.hidden = !isCollapsed;
    if (!isCollapsed) {
      closeQuickMenu();
    }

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

    syncQuickMenu();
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
    syncQuickMenu();
  });

  // مزامنة تلقائية عند تبديل الأدوات باختصارات الكيبورد (P / H / E / V)
  if (typeof MutationObserver === 'function') {
    var classObserver = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var el = mutations[i].target;
        if (el && el.classList && (el.classList.contains('tool-btn') || el.classList.contains('swatch'))) {
          syncQuickMenu();
          return;
        }
      }
    });
    classObserver.observe(toolbar, {
      attributes: true,
      attributeFilter: ['class'],
      subtree: true
    });
  }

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
  ball.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    closeQuickMenu();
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
    closeQuickMenu();
    if (state.mode !== 'docked') {
      applyState(null);
    }
  });

  updateTopbarHeight();
  applyState(null);
})();
`;
