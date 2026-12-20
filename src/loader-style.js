export default `
/* Full-screen Blocking Loader Overlay */
.loader-backdrop {
  position: fixed;
  inset: 0;
  z-index: 115;
  background: rgba(9, 9, 11, 0.74);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  opacity: 0;
  pointer-events: auto;
  transition: opacity 0.18s ease;
}

.loader-backdrop.is-open {
  opacity: 1;
}

.loader-card {
  width: min(100%, 420px);
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: 15px;
  padding: 22px 22px 18px;
  box-shadow: 0 22px 54px rgba(0, 0, 0, 0.72);
  transform: translateY(10px) scale(0.98);
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
  text-align: right;
  outline: none;
}

.loader-backdrop.is-open .loader-card {
  transform: translateY(0) scale(1);
}

.loader-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.loader-pct {
  font-size: 1.4rem;
  font-weight: 800;
  line-height: 1;
  color: var(--accent);
  font-variant-numeric: tabular-nums;
  direction: ltr;
}

.loader-title {
  margin: 0 0 6px;
  font-size: 1.08rem;
  font-weight: 700;
  color: var(--text-main);
  word-break: break-word;
}

.loader-stage {
  margin: 0 0 14px;
  font-size: 0.88rem;
  color: var(--text-secondary);
  line-height: 1.5;
}

.loader-track {
  position: relative;
  width: 100%;
  height: 10px;
  border-radius: 999px;
  background: var(--bg-input);
  border: 1px solid var(--border);
  overflow: hidden;
  direction: ltr;
}

.loader-fill {
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  width: 0%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--accent), #60a5fa);
  transition: width 0.14s ease-out;
}

.loader-fill.is-indeterminate {
  width: 36%;
  transition: none;
  animation: loader-slide 1.15s ease-in-out infinite;
}

@keyframes loader-slide {
  0% {
    transform: translateX(-110%);
  }
  100% {
    transform: translateX(300%);
  }
}

.loader-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 10px;
  font-size: 0.8rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  direction: ltr;
}

.loader-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}

.loader-actions[hidden] {
  display: none;
}

@media (prefers-reduced-motion: reduce) {
  .loader-fill.is-indeterminate {
    animation-duration: 2.2s;
  }
}
`;
