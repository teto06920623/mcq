export default String.raw`
var overlay = null;
var hideTimer = null;
var isOpen = false;
var currentOnCancel = null;
var cancelTriggered = false;
var lastStageKey = '';
var speedState = {
  sampleTime: 0,
  sampleBytes: 0,
  emaBps: 0
};

var refs = {
  card: null,
  badge: null,
  pct: null,
  title: null,
  stage: null,
  track: null,
  fill: null,
  bytesText: null,
  speedText: null,
  actions: null,
  cancelBtn: null
};

export function formatBytes(bytes) {
  var n = Number(bytes) || 0;
  if (n < 1024) return Math.round(n) + ' B';
  if (n < 1024 * 1024) return (n / 1024).toFixed(0) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

function resetSpeed(loaded) {
  speedState.sampleTime = performance.now();
  speedState.sampleBytes = Number(loaded) || 0;
  speedState.emaBps = 0;
}

function computeSpeedText(loaded, stageKey) {
  if (stageKey !== 'download') return '';
  var now = performance.now();
  var bytes = Number(loaded) || 0;
  if (!speedState.sampleTime || bytes < speedState.sampleBytes) {
    resetSpeed(bytes);
    return '';
  }
  var dt = now - speedState.sampleTime;
  if (dt >= 350) {
    var instant = ((bytes - speedState.sampleBytes) * 1000) / dt;
    if (instant > 0) {
      speedState.emaBps = speedState.emaBps > 0
        ? speedState.emaBps * 0.65 + instant * 0.35
        : instant;
    }
    speedState.sampleTime = now;
    speedState.sampleBytes = bytes;
  }
  if (speedState.emaBps <= 0) return '';
  return formatBytes(speedState.emaBps) + '/s';
}

function triggerCancel() {
  if (cancelTriggered || typeof currentOnCancel !== 'function') return;
  cancelTriggered = true;
  if (refs.cancelBtn) refs.cancelBtn.disabled = true;
  currentOnCancel();
}

function onKeyDown(e) {
  if (!isOpen) return;
  if (document.querySelector('.dialog-backdrop')) return;
  if (e.key === 'Escape' && typeof currentOnCancel === 'function') {
    e.preventDefault();
    triggerCancel();
    return;
  }
  if (e.key === 'Tab') {
    e.preventDefault();
    if (refs.cancelBtn && !refs.actions.hidden && !refs.cancelBtn.disabled) {
      refs.cancelBtn.focus();
    } else if (refs.card) {
      refs.card.focus();
    }
  }
}

function ensureDom() {
  if (overlay && document.body.contains(overlay)) return overlay;

  overlay = document.createElement('div');
  overlay.className = 'loader-backdrop';

  var card = document.createElement('div');
  card.className = 'loader-card';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-busy', 'true');
  card.setAttribute('tabindex', '-1');

  var head = document.createElement('div');
  head.className = 'loader-head';

  var badge = document.createElement('span');
  badge.className = 'code-pill';
  badge.textContent = 'PDF';

  var pct = document.createElement('span');
  pct.className = 'loader-pct';
  pct.textContent = '0%';

  head.appendChild(badge);
  head.appendChild(pct);

  var title = document.createElement('h3');
  title.className = 'loader-title';
  title.setAttribute('dir', 'auto');

  var stage = document.createElement('p');
  stage.className = 'loader-stage';

  var track = document.createElement('div');
  track.className = 'loader-track';
  track.setAttribute('role', 'progressbar');
  track.setAttribute('aria-valuemin', '0');
  track.setAttribute('aria-valuemax', '100');

  var fill = document.createElement('div');
  fill.className = 'loader-fill';
  track.appendChild(fill);

  var meta = document.createElement('div');
  meta.className = 'loader-meta';

  var bytesText = document.createElement('span');
  var speedText = document.createElement('span');
  meta.appendChild(bytesText);
  meta.appendChild(speedText);

  var actions = document.createElement('div');
  actions.className = 'loader-actions';

  var cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'ghost-btn';
  cancelBtn.textContent = 'إلغاء';
  cancelBtn.addEventListener('click', triggerCancel);
  actions.appendChild(cancelBtn);

  card.appendChild(head);
  card.appendChild(title);
  card.appendChild(stage);
  card.appendChild(track);
  card.appendChild(meta);
  card.appendChild(actions);
  overlay.appendChild(card);

  refs.card = card;
  refs.badge = badge;
  refs.pct = pct;
  refs.title = title;
  refs.stage = stage;
  refs.track = track;
  refs.fill = fill;
  refs.bytesText = bytesText;
  refs.speedText = speedText;
  refs.actions = actions;
  refs.cancelBtn = cancelBtn;

  document.body.appendChild(overlay);
  return overlay;
}

export function updateLoader(opts) {
  if (!overlay || !opts) return;

  if (opts.badge !== undefined) {
    refs.badge.textContent = String(opts.badge || 'PDF');
  }
  if (opts.title !== undefined) {
    refs.title.textContent = String(opts.title || '');
  }
  if (opts.stage !== undefined) {
    refs.stage.textContent = String(opts.stage || '');
  }

  var stageKey = opts.stageKey !== undefined ? String(opts.stageKey) : lastStageKey;
  if (stageKey !== lastStageKey) {
    lastStageKey = stageKey;
    resetSpeed(opts.loaded || 0);
  }

  var hasPercent = !opts.indeterminate && typeof opts.percent === 'number' && !isNaN(opts.percent);
  if (hasPercent) {
    var clamped = Math.max(0, Math.min(100, Math.round(opts.percent)));
    refs.fill.classList.remove('is-indeterminate');
    refs.fill.style.width = clamped + '%';
    refs.pct.textContent = clamped + '%';
    refs.track.setAttribute('aria-valuenow', String(clamped));
  } else {
    refs.fill.classList.add('is-indeterminate');
    refs.fill.style.width = '';
    refs.pct.textContent = '...';
    refs.track.removeAttribute('aria-valuenow');
  }

  if (opts.detail !== undefined) {
    refs.bytesText.textContent = String(opts.detail || '');
  } else if (opts.loaded !== undefined) {
    if (opts.total > 0) {
      refs.bytesText.textContent = formatBytes(opts.loaded) + ' / ' + formatBytes(opts.total);
    } else if (opts.loaded > 0) {
      refs.bytesText.textContent = formatBytes(opts.loaded);
    } else {
      refs.bytesText.textContent = '';
    }
  }

  if (opts.speedText !== undefined) {
    refs.speedText.textContent = String(opts.speedText || '');
  } else if (opts.loaded !== undefined) {
    refs.speedText.textContent = computeSpeedText(opts.loaded, stageKey);
  } else if (stageKey !== 'download') {
    refs.speedText.textContent = '';
  }

  if (Object.prototype.hasOwnProperty.call(opts, 'onCancel')) {
    currentOnCancel = typeof opts.onCancel === 'function' ? opts.onCancel : null;
    cancelTriggered = false;
    refs.cancelBtn.disabled = false;
  }
  if (opts.cancelText !== undefined) {
    refs.cancelBtn.textContent = String(opts.cancelText || 'إلغاء');
  }
  refs.actions.hidden = !currentOnCancel;
}

export function showLoader(opts) {
  opts = opts || {};
  if (hideTimer) {
    clearTimeout(hideTimer);
    hideTimer = null;
  }

  ensureDom();
  lastStageKey = '';
  resetSpeed(0);
  cancelTriggered = false;
  refs.cancelBtn.disabled = false;
  refs.bytesText.textContent = '';
  refs.speedText.textContent = '';

  currentOnCancel = typeof opts.onCancel === 'function' ? opts.onCancel : null;
  updateLoader({
    badge: opts.badge !== undefined ? opts.badge : 'PDF',
    title: opts.title !== undefined ? opts.title : 'جارٍ تحميل الملف',
    stage: opts.stage !== undefined ? opts.stage : 'جارٍ تجهيز الملف...',
    stageKey: opts.stageKey || 'init',
    percent: typeof opts.percent === 'number' ? opts.percent : 0,
    indeterminate: opts.indeterminate !== false && typeof opts.percent !== 'number',
    detail: opts.detail !== undefined ? opts.detail : '',
    speedText: '',
    cancelText: opts.cancelText || 'إلغاء',
    onCancel: currentOnCancel
  });

  if (!isOpen) {
    isOpen = true;
    document.addEventListener('keydown', onKeyDown, true);
    requestAnimationFrame(function () {
      if (overlay && isOpen) {
        overlay.classList.add('is-open');
      }
    });
  } else {
    overlay.classList.add('is-open');
  }

  if (refs.card) refs.card.focus({ preventScroll: true });
}

export function hideLoader() {
  if (!isOpen && !overlay) return;
  isOpen = false;
  currentOnCancel = null;
  cancelTriggered = false;
  document.removeEventListener('keydown', onKeyDown, true);

  if (!overlay) return;
  overlay.classList.remove('is-open');
  var target = overlay;
  if (hideTimer) clearTimeout(hideTimer);
  hideTimer = setTimeout(function () {
    hideTimer = null;
    if (!isOpen && target.parentNode) {
      target.parentNode.removeChild(target);
      if (overlay === target) overlay = null;
    }
  }, 190);
}

export function isLoaderOpen() {
  return isOpen;
}
`;
