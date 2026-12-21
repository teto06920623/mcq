export default `
.summary-body {
  overflow: hidden;
  height: 100vh;
  height: 100dvh;
  display: flex;
  flex-direction: column;
}

.summary-topbar-inner {
  max-width: none;
}

.summary-shell {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.reader-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border);
  overflow-x: auto;
  overflow-y: hidden;
  white-space: nowrap;
  flex-shrink: 0;
  scrollbar-width: thin;
}

.tb-group {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}

.tb-sep {
  width: 1px;
  height: 22px;
  background: var(--border);
  flex-shrink: 0;
}

.tb-select {
  background: var(--bg-input);
  color: var(--text-main);
  border: 1px solid var(--border);
  border-radius: 7px;
  padding: 5px 10px;
  font-size: 0.82rem;
  max-width: 210px;
}

.tb-btn {
  background: var(--bg-input);
  color: var(--text-main);
  border: 1px solid var(--border);
  border-radius: 7px;
  padding: 5px 10px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

.tb-btn:hover:not(:disabled) {
  background: var(--bg-surface-2);
  border-color: var(--border-strong);
}

.tb-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.tb-btn.active {
  background: var(--accent-soft);
  border-color: var(--accent);
  color: var(--accent);
}

.tb-btn.accent-outline {
  border-color: rgba(56, 189, 248, 0.45);
  color: var(--accent);
}

.tb-btn.danger-outline {
  border-color: rgba(239, 68, 68, 0.4);
  color: #fca5a5;
}

.colors-group {
  gap: 6px;
  padding: 0 2px;
}

.swatch {
  width: 20px;
  height: 20px;
  border-radius: 999px;
  border: 2px solid var(--border-strong);
  padding: 0;
  cursor: pointer;
  transition: transform 0.12s ease, border-color 0.12s ease;
}

.swatch.active {
  transform: scale(1.18);
  border-color: var(--accent);
  box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.25);
}

.tb-range {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
  color: var(--text-secondary);
  direction: ltr;
  flex-shrink: 0;
}

.tb-range input[type="range"] {
  width: 72px;
  accent-color: var(--accent);
}

.tb-page-input {
  width: 52px;
  text-align: center;
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 4px 6px;
  font-size: 0.8rem;
  direction: ltr;
}

.tb-meta {
  font-size: 0.8rem;
  color: var(--text-secondary);
  direction: ltr;
  min-width: 34px;
  text-align: center;
}

.tb-status {
  margin-inline-start: auto;
  font-size: 0.76rem;
  color: var(--text-muted);
  padding-inline-start: 8px;
  flex-shrink: 0;
}

.tb-status.saving {
  color: var(--accent);
}

.tb-status.error {
  color: #fca5a5;
}

.pdf-scroller {
  flex: 1;
  min-height: 0;
  overflow: auto;
  background: #0d0d10;
  padding: 20px 14px 48px;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}

.pdf-scroller.is-panning {
  cursor: grabbing;
}

.pdf-pages {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  min-width: min-content;
}

.pdf-page-slot {
  position: relative;
  background: #ffffff;
  border-radius: 4px;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.55);
  overflow: hidden;
  flex-shrink: 0;
  user-select: none;
  -webkit-user-select: none;
}

.pdf-page-slot canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

.pdf-layer {
  z-index: 1;
  pointer-events: none;
}

.hl-layer {
  z-index: 2;
  mix-blend-mode: multiply;
  opacity: 0.36;
  pointer-events: none;
}

.ink-layer {
  z-index: 3;
  pointer-events: none;
}

.active-layer {
  z-index: 4;
  touch-action: none;
  cursor: crosshair;
}

.active-layer.hl-preview {
  mix-blend-mode: multiply;
  opacity: 0.36;
}

.pdf-scroller[data-tool="pan"] .active-layer {
  pointer-events: none;
  cursor: grab;
}

/* In drawing modes, prevent browser-managed scrolling and zooming. */
.pdf-scroller:not([data-tool="pan"]) {
  touch-action: none;
  overscroll-behavior: contain;
  overflow-anchor: none;
}

/* In pan mode, allow single-finger scrolling and handle pinch zoom in code. */
.pdf-scroller[data-tool="pan"] {
  touch-action: pan-x pan-y;
  overscroll-behavior: contain;
  overflow-anchor: none;
}

.pdf-scroller[data-tool="eraser"] .active-layer {
  cursor: cell;
}

.pdf-page-badge {
  position: absolute;
  bottom: 8px;
  left: 10px;
  z-index: 5;
  font-size: 0.72rem;
  font-weight: 700;
  color: #e4e4e7;
  background: rgba(10, 10, 11, 0.68);
  padding: 2px 7px;
  border-radius: 999px;
  pointer-events: none;
  direction: ltr;
}

.reader-empty {
  max-width: 520px;
  margin: 56px auto 0;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 36px 24px;
  text-align: center;
}

.reader-empty h2 {
  margin: 14px 0 8px;
  font-size: 1.35rem;
}

.reader-empty p {
  margin: 0 0 22px;
  color: var(--text-secondary);
  font-size: 0.94rem;
}

/* إخفاء بار MCQ Hub بسلاسة أثناء السكرول داخل القارئ */
.summary-body .topbar {
  position: relative;
  top: auto;
  flex-shrink: 0;
  transition: margin-top 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.18s ease;
  will-change: margin-top, opacity;
}

.summary-body.topbar-hidden .topbar {
  margin-top: calc(var(--topbar-h, 63px) * -1);
  opacity: 0;
  pointer-events: none;
}

/* تثبيت أزرار التحكم بموضع الشريط على الطرف اليمين (بداية RTL) */
.reader-toolbar:not(.is-floating) {
  padding-inline-start: 0;
}

.tb-wm-controls {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  position: sticky;
  inset-inline-start: 0;
  z-index: 3;
  background: var(--bg-surface);
  padding: 0 10px 0 8px;
  border-inline-end: 1px solid var(--border);
}

.wm-btn {
  width: 28px;
  height: 28px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.wm-btn svg {
  pointer-events: none;
}

.wm-handle {
  cursor: grab;
  touch-action: none;
}

.wm-handle:active {
  cursor: grabbing;
}

.reader-toolbar:not(.is-floating) .wm-only-floating {
  display: none;
}

/* الشريط العائم (أفقي) */
.reader-toolbar.is-floating {
  position: fixed;
  z-index: 60;
  margin: 0;
  max-width: calc(100vw - 16px);
  background: rgba(18, 18, 21, 0.94);
  backdrop-filter: blur(12px);
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.58);
  padding: 6px 10px;
}

.reader-toolbar.is-floating.is-dragging {
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.72);
  border-color: var(--accent);
}

.reader-toolbar.is-floating .tb-wm-controls {
  position: static;
  background: transparent;
  padding: 0 0 0 6px;
}

/* الشريط العائم (طولي) */
.reader-toolbar.is-floating.is-vertical {
  flex-direction: column;
  align-items: stretch;
  width: 102px;
  max-width: 102px;
  max-height: calc(100dvh - 16px);
  overflow-y: auto;
  overflow-x: hidden;
  padding: 8px 6px;
  gap: 7px;
  white-space: normal;
}

.reader-toolbar.is-floating.is-vertical .tb-wm-controls {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 4px;
  width: 100%;
  padding: 0 0 6px;
  border-inline-end: none;
  border-bottom: 1px solid var(--border);
}

.reader-toolbar.is-floating.is-vertical .wm-btn {
  width: 100%;
}

.reader-toolbar.is-floating.is-vertical .tb-sep {
  width: 100%;
  height: 1px;
}

.reader-toolbar.is-floating.is-vertical .tb-group {
  flex-direction: column;
  align-items: stretch;
  width: 100%;
  gap: 4px;
}

.reader-toolbar.is-floating.is-vertical .colors-group {
  display: grid;
  grid-template-columns: repeat(3, 20px);
  justify-content: center;
  gap: 6px;
  padding: 2px 0;
}

.reader-toolbar.is-floating.is-vertical .tb-select {
  width: 100%;
  max-width: none;
  padding: 4px 5px;
  font-size: 0.72rem;
}

.reader-toolbar.is-floating.is-vertical .tb-btn:not(.wm-btn) {
  width: 100%;
  padding: 5px 4px;
  font-size: 0.73rem;
  line-height: 1.25;
  text-align: center;
}

.reader-toolbar.is-floating.is-vertical .tb-range {
  flex-direction: column;
  gap: 3px;
  width: 100%;
  font-size: 0.72rem;
}

.reader-toolbar.is-floating.is-vertical .tb-range input[type="range"] {
  width: 100%;
  min-width: 0;
}

.reader-toolbar.is-floating.is-vertical .tb-page-input {
  width: 100%;
}

.reader-toolbar.is-floating.is-vertical .tb-meta {
  min-width: 0;
  font-size: 0.72rem;
}

.reader-toolbar.is-floating.is-vertical .tb-status {
  margin: 2px 0 0;
  padding: 0;
  text-align: center;
  font-size: 0.68rem;
  white-space: normal;
}

/* وضع الطيّ (كرة عائمة) */
.reader-toolbar.is-collapsed {
  display: none;
}

/* إخفاء الكرة العائمة وقائمتها داخل شاشة كروت المواد 3D */
.summary-body.is-hub-mode .tb-fab-ball,
.summary-body.is-hub-mode .tb-fab-quick {
  display: none !important;
}

.tb-fab-ball {
  position: fixed;
  z-index: 65;
  width: 48px;
  height: 48px;
  border-radius: 999px;
  background: rgba(18, 18, 21, 0.94);
  backdrop-filter: blur(12px);
  border: 1.5px solid var(--accent);
  color: var(--text-main);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.58), 0 0 0 3px rgba(56, 189, 248, 0.14);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  cursor: grab;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  transition: transform 0.14s ease, box-shadow 0.14s ease;
}

.tb-fab-ball[hidden] {
  display: none;
}

.tb-fab-ball:hover,
.tb-fab-ball.is-menu-open {
  transform: scale(1.06);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.66), 0 0 0 4px rgba(56, 189, 248, 0.24);
}

.tb-fab-ball.is-dragging {
  cursor: grabbing;
  transform: scale(1.08);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.72), 0 0 0 4px rgba(56, 189, 248, 0.25);
}

.tb-fab-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.tb-fab-ball svg {
  pointer-events: none;
}

.tb-fab-dot {
  position: absolute;
  bottom: 4px;
  right: 4px;
  width: 11px;
  height: 11px;
  border-radius: 999px;
  background: #38bdf8;
  border: 2px solid #121215;
  pointer-events: none;
}

.tb-fab-dot.is-dark {
  border-color: rgba(255, 255, 255, 0.55);
}

/* قائمة التبديل السريع بالـ hover فوق الكورة */
.tb-fab-quick {
  position: fixed;
  z-index: 66;
  width: 214px;
  max-width: calc(100vw - 16px);
  padding: 10px;
  border-radius: 14px;
  background: rgba(18, 18, 21, 0.96);
  backdrop-filter: blur(14px);
  border: 1px solid var(--border-strong);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.68), 0 0 0 1px rgba(56, 189, 248, 0.08) inset;
  opacity: 0;
  transform: translateY(4px) scale(0.96);
  transition: opacity 0.14s ease, transform 0.14s cubic-bezier(0.22, 1, 0.36, 1);
}

.tb-fab-quick[hidden] {
  display: none;
}

.tb-fab-quick.is-open {
  opacity: 1;
  transform: translateY(0) scale(1);
}

/* جسر شفاف يغطي المسافة بين الكورة والقائمة لمنع الإغلاق المفاجئ */
.tb-fab-quick::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  width: 16px;
}

.tb-fab-quick[data-side="right"]::before {
  left: -16px;
}

.tb-fab-quick[data-side="left"]::before {
  right: -16px;
}

.tb-fq-tools {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.tb-fq-tool {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 8px 4px;
  border-radius: 9px;
  border: 1px solid var(--border);
  background: var(--bg-input);
  color: var(--text-main);
  font: inherit;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.13s ease, border-color 0.13s ease, color 0.13s ease;
}

.tb-fq-tool svg {
  width: 17px;
  height: 17px;
  pointer-events: none;
}

.tb-fq-tool:hover,
.tb-fq-tool:focus-visible {
  background: var(--bg-surface-2);
  border-color: var(--border-strong);
  outline: none;
}

.tb-fq-tool.active {
  background: var(--accent-soft);
  border-color: var(--accent);
  color: var(--accent);
}

.tb-fq-divider {
  height: 1px;
  background: var(--border);
  margin: 9px 0;
}

.tb-fq-colors {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 6px;
  justify-items: center;
  align-items: center;
}

.tb-fq-swatch {
  width: 24px;
  height: 24px;
  border-radius: 999px;
  border: 2px solid rgba(255, 255, 255, 0.24);
  padding: 0;
  cursor: pointer;
  transition: transform 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease;
}

.tb-fq-swatch.is-dark {
  border-color: rgba(255, 255, 255, 0.36);
}

.tb-fq-swatch:hover,
.tb-fq-swatch:focus-visible {
  transform: scale(1.12);
  outline: none;
}

.tb-fq-swatch.active {
  transform: scale(1.18);
  border-color: var(--accent);
  box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.35);
}

.tb-fq-hint {
  margin-top: 8px;
  padding-top: 7px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  text-align: center;
  font-size: 0.67rem;
  color: var(--text-muted);
  line-height: 1.35;
  user-select: none;
}

.kind-group {
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 2px;
  gap: 2px;
}

.kind-btn {
  border: none;
  background: transparent;
  padding: 4px 9px;
}

.reader-toolbar a.tb-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.empty-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.reader-toolbar.is-floating.is-vertical .kind-group {
  width: 100%;
}

.reader-toolbar.is-floating.is-vertical a.tb-btn {
  width: 100%;
  padding: 5px 4px;
  font-size: 0.73rem;
}
`;
