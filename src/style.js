export default `
:root {
  --bg-page: #0a0a0b;
  --bg-surface: #121215;
  --bg-surface-2: #18181c;
  --bg-input: #0e0e11;
  --border: #26262c;
  --border-strong: #3a3a44;
  --text-main: #f4f4f5;
  --text-secondary: #a1a1aa;
  --text-muted: #71717a;
  --accent: #38bdf8;
  --accent-soft: rgba(56, 189, 248, 0.12);
  --success: #22c55e;
  --success-bg: rgba(34, 197, 94, 0.12);
  --danger: #ef4444;
  --danger-bg: rgba(239, 68, 68, 0.12);
  --radius: 12px;
  --radius-sm: 8px;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  background-color: var(--bg-page);
  color-scheme: dark;
}

body {
  margin: 0;
  min-height: 100vh;
  font-family: system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif;
  background: radial-gradient(circle at top center, #141418 0%, var(--bg-page) 46%);
  color: var(--text-main);
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}

button,
select,
input {
  font-family: inherit;
  color: inherit;
}

a {
  color: inherit;
  text-decoration: none;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  background: rgba(10, 10, 11, 0.88);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}

.topbar-inner {
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 20px;
  height: 62px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  font-size: 1.05rem;
  letter-spacing: 0.01em;
  color: var(--text-main);
  direction: ltr;
}

.brand-dot {
  width: 9px;
  height: 9px;
  border-radius: 999px;
  background: var(--accent);
  box-shadow: 0 0 12px rgba(56, 189, 248, 0.7);
}

.nav-tabs {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  padding: 4px;
  border-radius: 10px;
}

.nav-tab {
  padding: 6px 14px;
  border-radius: 7px;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-secondary);
  transition: background 0.18s ease, color 0.18s ease;
}

.nav-tab:hover {
  color: var(--text-main);
}

.nav-tab.active {
  background: var(--bg-surface-2);
  color: var(--text-main);
  box-shadow: inset 0 0 0 1px var(--border-strong);
}

.container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 32px 20px 64px;
}

.view {
  display: none;
}

.view.active {
  display: block;
}

.hero {
  margin-bottom: 28px;
}

.hero h1 {
  margin: 0 0 6px;
  font-size: clamp(1.5rem, 3vw, 2rem);
  font-weight: 700;
  letter-spacing: -0.01em;
}

.hero p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.98rem;
}

.subjects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
  gap: 16px;
}

.subject-card {
  display: flex;
  flex-direction: column;
  text-align: right;
  width: 100%;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 22px;
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.18s ease, background 0.18s ease;
}

.subject-card:hover {
  background: var(--bg-surface-2);
  border-color: var(--border-strong);
  transform: translateY(-2px);
}

.subject-card:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.subject-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}

.code-pill {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  border: 1px solid rgba(56, 189, 248, 0.25);
  direction: ltr;
}

.count-chip {
  font-size: 0.82rem;
  color: var(--text-muted);
}

.subject-title {
  margin: 0 0 4px;
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--text-main);
  line-height: 1.35;
}

.subject-subtitle {
  margin: 0 0 18px;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.subject-progress {
  margin-top: auto;
}

.subject-progress-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.82rem;
  color: var(--text-secondary);
  margin-bottom: 7px;
}

.accent {
  color: var(--accent);
}

.progress-track {
  width: 100%;
  height: 6px;
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: 999px;
  overflow: hidden;
  margin-bottom: 18px;
}

.progress-track.compact {
  height: 5px;
  margin-bottom: 14px;
}

.progress-fill {
  height: 100%;
  width: 0;
  background: var(--accent);
  border-radius: 999px;
  transition: width 0.25s ease;
}

.subject-cta {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-main);
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.quiz-topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}

.quiz-subject-info {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.quiz-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.quiz-title-row h2 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.3;
}

.quiz-subtitle {
  margin: 3px 0 0;
  font-size: 0.88rem;
  color: var(--text-secondary);
}

.stats-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.stat-pill {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 6px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 84px;
}

.stat-label {
  font-size: 0.72rem;
  color: var(--text-muted);
}

.stat-value {
  font-size: 0.98rem;
  font-weight: 700;
  direction: ltr;
}

.controls-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 14px 16px;
  margin-bottom: 22px;
}

.filters-group {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.field span {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.field select {
  background: var(--bg-input);
  color: var(--text-main);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 7px 12px;
  font-size: 0.88rem;
  min-width: 138px;
  cursor: pointer;
}

.field select:focus {
  outline: none;
  border-color: var(--accent);
}

.actions-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ghost-btn,
.danger-btn,
.primary-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: var(--radius-sm);
  padding: 8px 14px;
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}

.ghost-btn {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  color: var(--text-main);
  white-space: nowrap;
}

.ghost-btn:hover {
  background: var(--bg-surface-2);
  border-color: var(--border-strong);
}

.danger-btn {
  background: transparent;
  border: 1px solid rgba(239, 68, 68, 0.4);
  color: #fca5a5;
  white-space: nowrap;
}

.danger-btn:hover {
  background: var(--danger-bg);
  border-color: var(--danger);
}

.primary-btn {
  background: var(--accent);
  border: 1px solid var(--accent);
  color: #09090b;
  padding: 10px 20px;
}

.primary-btn:hover {
  opacity: 0.92;
}

.questions-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.question-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px 22px;
  transition: border-color 0.18s ease;
}

.question-card.is-correct {
  border-color: rgba(34, 197, 94, 0.35);
}

.question-card.is-wrong {
  border-color: rgba(239, 68, 68, 0.35);
}

.q-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.q-meta-left {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.badge {
  display: inline-block;
  background: var(--bg-surface-2);
  border: 1px solid var(--border);
  color: var(--text-secondary);
  font-size: 0.76rem;
  font-weight: 600;
  padding: 2px 9px;
  border-radius: 999px;
  direction: ltr;
}

.badge.subtle {
  color: var(--accent);
  border-color: rgba(56, 189, 248, 0.25);
  background: var(--accent-soft);
}

.q-num {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-muted);
  direction: ltr;
}

.q-text {
  margin: 0 0 14px;
  font-size: 1.03rem;
  font-weight: 500;
  color: var(--text-main);
  line-height: 1.6;
  white-space: pre-wrap;
}

.code-block {
  margin: 0 0 16px;
  padding: 14px 16px;
  background: #09090b;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  overflow-x: auto;
  font-family: 'Cascadia Code', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.88rem;
  line-height: 1.6;
  color: #e4e4e7;
  text-align: left;
}

.options-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 9px;
}

.options-grid.two-col {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.option-btn {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  width: 100%;
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 11px 14px;
  color: var(--text-main);
  font-size: 0.95rem;
  text-align: start;
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease;
}

.option-btn:hover:not(:disabled) {
  background: var(--bg-surface-2);
  border-color: var(--border-strong);
}

.option-btn:disabled {
  cursor: default;
}

.opt-key {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: var(--bg-surface-2);
  border: 1px solid var(--border);
  color: var(--text-secondary);
  font-size: 0.78rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 1px;
}

.opt-text {
  flex: 1;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.option-btn.correct {
  background: var(--success-bg);
  border-color: var(--success);
  color: #f0fdf4;
}

.option-btn.correct .opt-key {
  background: var(--success);
  border-color: var(--success);
  color: #052e16;
}

.option-btn.wrong {
  background: var(--danger-bg);
  border-color: var(--danger);
  color: #fef2f2;
}

.option-btn.wrong .opt-key {
  background: var(--danger);
  border-color: var(--danger);
  color: #ffffff;
}

.explanation-box {
  margin-top: 14px;
  padding: 13px 16px;
  border-radius: var(--radius-sm);
  font-size: 0.92rem;
  line-height: 1.6;
}

.explanation-box strong {
  display: block;
  margin-bottom: 5px;
}

.explanation-box p {
  margin: 4px 0 0;
  color: var(--text-main);
}

.correct-exp {
  background: var(--success-bg);
  border: 1px solid rgba(34, 197, 94, 0.35);
}

.wrong-exp {
  background: var(--danger-bg);
  border: 1px solid rgba(239, 68, 68, 0.35);
}

.correct-answer-line {
  color: #fecaca;
}

.inline-answer {
  display: inline-block;
  font-weight: 600;
  color: var(--text-main);
  background: rgba(255, 255, 255, 0.06);
  padding: 1px 7px;
  border-radius: 5px;
}

.state-card {
  background: var(--bg-surface);
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius);
  padding: 36px 20px;
  text-align: center;
  color: var(--text-secondary);
}

.state-card.error {
  border-color: rgba(239, 68, 68, 0.45);
  color: #fca5a5;
}

.placeholder-card {
  max-width: 620px;
  margin: 48px auto 0;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 44px 28px;
  text-align: center;
}

.placeholder-card h1 {
  margin: 16px 0 10px;
  font-size: 1.5rem;
}

.placeholder-card p {
  margin: 0 0 26px;
  color: var(--text-secondary);
}

@media (max-width: 640px) {
  .topbar-inner {
    padding: 0 14px;
  }

  .container {
    padding: 22px 14px 48px;
  }

  .options-grid.two-col {
    grid-template-columns: 1fr;
  }

  .field,
  .field select {
    width: 100%;
  }

  .filters-group {
    width: 100%;
  }

  .actions-group {
    width: 100%;
    justify-content: flex-end;
  }

  .stats-row {
    width: 100%;
  }

  .stat-pill {
    flex: 1;
  }
}
`;
