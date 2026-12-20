export default `
/* Enforce HTML hidden attribute over flex/grid button styles */
.summary-body [hidden] {
  display: none !important;
}

/* Mode switching: Hub (3D cards) vs Reader */
.summary-body.is-hub-mode .reader-toolbar {
  display: none !important;
}

.summary-body.is-hub-mode .pdf-scroller {
  display: none !important;
}

.summary-body.is-reader-mode .hub-shell {
  display: none !important;
}

/* Active document pill inside reader toolbar */
.tb-doc-label {
  max-width: 190px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0 4px;
}

/* 3D Subject Cards Hub */
.hub-shell {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 36px 20px 64px;
  background:
    radial-gradient(ellipse 70% 45% at 50% 0%, rgba(56, 189, 248, 0.11), transparent 65%),
    radial-gradient(ellipse 50% 35% at 85% 90%, rgba(167, 139, 250, 0.08), transparent 65%);
}

.hub-inner {
  width: min(100%, 1080px);
  margin: 0 auto;
}

.hub-hero {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 30px;
}

.hub-hero-copy h1 {
  margin: 10px 0 8px;
  font-size: clamp(1.45rem, 2.8vw, 2rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--text-main);
}

.hub-hero-copy p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.96rem;
  line-height: 1.6;
}

.hub-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(275px, 1fr));
  gap: 24px;
}

.hub-state {
  grid-column: 1 / -1;
  text-align: center;
  padding: 40px 20px;
  border: 1px dashed var(--border-strong);
  border-radius: 16px;
  color: var(--text-secondary);
  background: rgba(24, 24, 28, 0.55);
}

/* 3D Perspective Card Container */
.card-3d-wrap {
  perspective: 1100px;
  min-height: 235px;
}

.card-3d {
  --rx: 0deg;
  --ry: 0deg;
  --gx: 50%;
  --gy: 35%;
  --card-accent: #38bdf8;
  --card-glow: rgba(56, 189, 248, 0.24);
  --card-soft: rgba(56, 189, 248, 0.12);

  position: relative;
  width: 100%;
  height: 100%;
  min-height: 235px;
  padding: 24px 22px 20px;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background:
    linear-gradient(155deg, rgba(32, 34, 42, 0.96) 0%, rgba(16, 17, 22, 0.98) 100%);
  box-shadow:
    0 22px 42px -18px rgba(0, 0, 0, 0.78),
    0 1px 0 rgba(255, 255, 255, 0.08) inset,
    0 -14px 30px -22px var(--card-glow) inset;
  color: var(--text-main);
  font: inherit;
  text-align: right;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transform-style: preserve-3d;
  transform: rotateX(var(--rx)) rotateY(var(--ry)) translateZ(0);
  transition:
    transform 0.36s cubic-bezier(0.22, 1, 0.36, 1),
    border-color 0.22s ease,
    box-shadow 0.28s ease;
  outline: none;
}

.card-3d.is-tilting {
  transition:
    transform 0.07s linear,
    border-color 0.2s ease,
    box-shadow 0.22s ease;
}

.card-3d:hover,
.card-3d:focus-visible {
  border-color: var(--card-accent);
  box-shadow:
    0 32px 58px -18px rgba(0, 0, 0, 0.85),
    0 0 0 1px var(--card-soft),
    0 0 36px -10px var(--card-glow),
    0 1px 0 rgba(255, 255, 255, 0.14) inset;
}

.card-3d:focus-visible {
  box-shadow:
    0 0 0 3px var(--card-glow),
    0 30px 54px -18px rgba(0, 0, 0, 0.85);
}

.card-3d:active {
  transform: rotateX(var(--rx)) rotateY(var(--ry)) scale(0.985);
}

/* Clipped glare layer (kept separate so preserve-3d stays active) */
.card-3d-glare {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  overflow: hidden;
  pointer-events: none;
  transform: translateZ(1px);
}

.card-3d-glare::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(
    260px circle at var(--gx) var(--gy),
    rgba(255, 255, 255, 0.14),
    transparent 62%
  );
  opacity: 0;
  transition: opacity 0.24s ease;
}

.card-3d:hover .card-3d-glare::before,
.card-3d:focus-visible .card-3d-glare::before {
  opacity: 1;
}

/* Bottom colored edge rim for depth */
.card-3d-rim {
  position: absolute;
  inset-inline: 22px;
  bottom: 0;
  height: 2px;
  border-radius: 999px;
  background: linear-gradient(90deg, transparent, var(--card-accent), transparent);
  opacity: 0.72;
  pointer-events: none;
  transform: translateZ(4px);
}

/* Layered 3D depth content */
.card-3d-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  transform: translateZ(34px);
}

.card-3d-code {
  display: inline-flex;
  align-items: center;
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  color: var(--card-accent);
  background: var(--card-soft);
  border: 1px solid color-mix(in srgb, var(--card-accent) 42%, transparent);
  direction: ltr;
}

.card-3d-index {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  direction: ltr;
}

.card-3d-body {
  margin: 22px 0 20px;
  transform: translateZ(46px);
}

.card-3d-title {
  margin: 0 0 8px;
  font-size: 1.2rem;
  font-weight: 800;
  line-height: 1.3;
  color: var(--text-main);
  text-shadow: 0 8px 20px rgba(0, 0, 0, 0.45);
}

.card-3d-subtitle {
  margin: 0;
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.5;
}

.card-3d-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  transform: translateZ(26px);
}

.card-3d-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.card-3d-chip {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid var(--border);
  color: var(--text-muted);
  background: rgba(9, 9, 11, 0.45);
}

.card-3d-chip.is-ready {
  color: var(--card-accent);
  border-color: color-mix(in srgb, var(--card-accent) 40%, transparent);
  background: var(--card-soft);
}

.card-3d-cta {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--card-accent);
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

@media (max-width: 640px) {
  .hub-shell {
    padding: 24px 14px 48px;
  }
  .hub-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  .card-3d-wrap,
  .card-3d {
    min-height: 205px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .card-3d {
    transform: none !important;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
  }
  .card-3d-top,
  .card-3d-body,
  .card-3d-footer,
  .card-3d-glare,
  .card-3d-rim {
    transform: none !important;
  }
}
`;
