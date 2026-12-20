export default String.raw`
var toastStack = null;

function ensureToastStack() {
  if (toastStack && document.body.contains(toastStack)) return toastStack;
  toastStack = document.createElement('div');
  toastStack.className = 'toast-stack';
  toastStack.setAttribute('aria-live', 'polite');
  document.body.appendChild(toastStack);
  return toastStack;
}

export function showToast(message, opts) {
  opts = opts || {};
  var stack = ensureToastStack();
  var type = opts.type || 'info';
  var duration = typeof opts.duration === 'number' ? opts.duration : 4000;

  var el = document.createElement('div');
  el.className = 'toast-item ' + type;
  el.setAttribute('role', 'status');

  var msg = document.createElement('span');
  msg.className = 'toast-msg';
  msg.textContent = String(message || '');
  el.appendChild(msg);

  var actions = document.createElement('div');
  actions.className = 'toast-actions';

  function dismiss() {
    el.classList.remove('is-open');
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 220);
  }

  if (opts.actionLabel && typeof opts.onAction === 'function') {
    var actionBtn = document.createElement('button');
    actionBtn.type = 'button';
    actionBtn.className = 'toast-action-btn';
    actionBtn.textContent = opts.actionLabel;
    actionBtn.addEventListener('click', function () {
      opts.onAction();
      dismiss();
    });
    actions.appendChild(actionBtn);
  }

  var closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'toast-close';
  closeBtn.setAttribute('aria-label', 'إغلاق');
  closeBtn.textContent = '×';
  closeBtn.addEventListener('click', dismiss);
  actions.appendChild(closeBtn);

  el.appendChild(actions);
  stack.appendChild(el);

  while (stack.children.length > 3) {
    stack.removeChild(stack.firstChild);
  }

  requestAnimationFrame(function () {
    el.classList.add('is-open');
  });

  if (duration > 0) {
    setTimeout(dismiss, duration);
  }

  return dismiss;
}

export function showDialog(opts) {
  opts = opts || {};
  return new Promise(function (resolve) {
    var backdrop = document.createElement('div');
    backdrop.className = 'dialog-backdrop';

    var card = document.createElement('div');
    card.className = 'dialog-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');

    if (opts.badge) {
      var badge = document.createElement('span');
      badge.className = 'code-pill';
      badge.textContent = opts.badge;
      card.appendChild(badge);
    }

    var title = document.createElement('h3');
    title.textContent = opts.title || 'تنبيه';
    card.appendChild(title);

    if (opts.message) {
      var desc = document.createElement('p');
      desc.textContent = opts.message;
      card.appendChild(desc);
    }

    var actionsRow = document.createElement('div');
    actionsRow.className = 'dialog-actions';

    var closed = false;
    function close(value) {
      if (closed) return;
      closed = true;
      document.removeEventListener('keydown', onKey);
      backdrop.classList.remove('is-open');
      setTimeout(function () {
        if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
        resolve(value);
      }, 180);
    }

    function onKey(e) {
      if (e.key === 'Escape') close(null);
    }

    var list = Array.isArray(opts.actions) && opts.actions.length
      ? opts.actions
      : [{ label: 'حسناً', value: 'ok', variant: 'primary' }];

    list.forEach(function (act) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = act.variant === 'primary'
        ? 'primary-btn'
        : (act.variant === 'danger' ? 'danger-btn' : 'ghost-btn');
      btn.textContent = act.label;
      btn.addEventListener('click', function () {
        if (typeof act.onClick === 'function') act.onClick();
        close(act.value);
      });
      actionsRow.appendChild(btn);
    });

    card.appendChild(actionsRow);
    backdrop.appendChild(card);

    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) close(null);
    });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(backdrop);

    requestAnimationFrame(function () {
      backdrop.classList.add('is-open');
      var focusBtn = actionsRow.querySelector('.primary-btn') || actionsRow.querySelector('button');
      if (focusBtn) focusBtn.focus();
    });
  });
}

export function confirmDialog(opts) {
  opts = opts || {};
  return showDialog({
    badge: opts.badge || 'تأكيد',
    title: opts.title || 'هل أنت متأكد؟',
    message: opts.message || '',
    actions: [
      { label: opts.cancelText || 'إلغاء', value: false, variant: 'ghost' },
      { label: opts.confirmText || 'تأكيد', value: true, variant: opts.danger ? 'danger' : 'primary' }
    ]
  }).then(function (val) {
    return val === true;
  });
}
`;
