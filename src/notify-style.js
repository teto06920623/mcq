export default `
/* Toast / Snackbar */
.toast-stack {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 120;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: min(92vw, 460px);
  pointer-events: none;
}

.toast-item {
  pointer-events: auto;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  background: rgba(24, 24, 28, 0.96);
  backdrop-filter: blur(12px);
  border: 1px solid var(--border-strong);
  border-inline-start: 3px solid var(--accent);
  border-radius: 11px;
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.58);
  color: var(--text-main);
  font-size: 0.9rem;
  line-height: 1.45;
  opacity: 0;
  transform: translateY(14px);
  transition: opacity 0.2s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.toast-item.is-open {
  opacity: 1;
  transform: translateY(0);
}

.toast-item.warning {
  border-inline-start-color: #f59e0b;
}

.toast-item.error {
  border-inline-start-color: var(--danger);
}

.toast-item.success {
  border-inline-start-color: var(--success);
}

.toast-msg {
  flex: 1;
}

.toast-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.toast-action-btn {
  background: var(--accent-soft);
  border: 1px solid rgba(56, 189, 248, 0.35);
  color: var(--accent);
  border-radius: 7px;
  padding: 4px 10px;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
}

.toast-action-btn:hover {
  background: rgba(56, 189, 248, 0.2);
}

.toast-close {
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-size: 1.05rem;
  line-height: 1;
  padding: 2px 5px;
  cursor: pointer;
  border-radius: 5px;
}

.toast-close:hover {
  color: var(--text-main);
  background: rgba(255, 255, 255, 0.06);
}

/* Custom Dialog Modal */
.dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 130;
  background: rgba(0, 0, 0, 0.66);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  opacity: 0;
  transition: opacity 0.18s ease;
}

.dialog-backdrop.is-open {
  opacity: 1;
}

.dialog-card {
  width: min(100%, 440px);
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: 15px;
  padding: 22px 22px 18px;
  box-shadow: 0 22px 54px rgba(0, 0, 0, 0.72);
  transform: translateY(10px) scale(0.98);
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
  text-align: right;
}

.dialog-backdrop.is-open .dialog-card {
  transform: translateY(0) scale(1);
}

.dialog-card h3 {
  margin: 10px 0 8px;
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--text-main);
}

.dialog-card p {
  margin: 0 0 20px;
  color: var(--text-secondary);
  font-size: 0.93rem;
  line-height: 1.65;
  white-space: pre-line;
}

.dialog-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

/* شارات توفر المواد (MCQ / الملخص / المحاضرات) في كروت الرئيسية */
.subject-materials {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: -6px 0 16px;
}

.mat-chip {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid var(--border);
  color: var(--text-muted);
  background: var(--bg-input);
}

.mat-chip.ready {
  color: var(--accent);
  border-color: rgba(56, 189, 248, 0.32);
  background: var(--accent-soft);
}

.subject-card.is-coming-soon {
  border-style: dashed;
}

.empty-note {
  font-size: 0.82rem;
  color: var(--text-muted);
  margin-bottom: 14px;
}
`;
