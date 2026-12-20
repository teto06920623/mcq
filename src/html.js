export default `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>MCQ Hub | بنك الأسئلة</title>
  <link rel="stylesheet" href="/style.css">
  <link rel="stylesheet" href="/notify.css">
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <a href="/" class="brand" id="brand-link">
        <span class="brand-dot" aria-hidden="true"></span>
        <span>MCQ Hub</span>
      </a>
      <nav class="nav-tabs" aria-label="التنقل الرئيسي">
        <a href="/" class="nav-tab active" id="nav-quiz">بنك الأسئلة</a>
        <a href="/summary" class="nav-tab">الملخص</a>
      </nav>
    </div>
  </header>

  <main class="container">
    <section id="subjects-view" class="view active">
      <div class="hero">
        <h1>اختر المادة الدراسية</h1>
        <p>بنك أسئلة تفاعلي مع التفسير وحفظ التقدم لكل مادة بشكل مستقل</p>
      </div>
      <div id="subjects-grid" class="subjects-grid">
        <div class="state-card">جارٍ تحميل المواد...</div>
      </div>
    </section>

    <section id="quiz-view" class="view" aria-live="polite">
      <div class="quiz-topbar">
        <div class="quiz-subject-info">
          <button type="button" class="ghost-btn" id="back-to-subjects">→ المواد</button>
          <div>
            <div class="quiz-title-row">
              <span class="code-pill" id="active-subject-code"></span>
              <h2 id="active-subject-title" dir="auto"></h2>
            </div>
            <p class="quiz-subtitle" id="active-subject-subtitle"></p>
          </div>
        </div>

        <div class="stats-row">
          <div class="stat-pill">
            <span class="stat-label">النتيجة</span>
            <span class="stat-value accent"><span id="score">0</span> / <span id="total-questions">0</span></span>
          </div>
          <div class="stat-pill">
            <span class="stat-label">تم الحل</span>
            <span class="stat-value"><span id="answered-count">0</span> / <span id="subject-total">0</span></span>
          </div>
        </div>
      </div>

      <div class="progress-track" aria-label="نسبة الإنجاز">
        <div class="progress-fill" id="quiz-progress-fill"></div>
      </div>

      <div class="controls-bar">
        <div class="filters-group">
          <label class="field">
            <span>النوع</span>
            <select id="type-filter">
              <option value="all">الكل</option>
            </select>
          </label>
          <label class="field">
            <span>الموضوع</span>
            <select id="category-filter">
              <option value="all">الكل</option>
            </select>
          </label>
          <label class="field">
            <span>الحالة</span>
            <select id="status-filter">
              <option value="all">الكل</option>
              <option value="unanswered">غير محلول</option>
              <option value="wrong">إجابات خاطئة</option>
              <option value="correct">إجابات صحيحة</option>
            </select>
          </label>
        </div>

        <div class="actions-group">
          <button type="button" class="ghost-btn" id="open-summary-btn">الملخص</button>
          <button type="button" class="ghost-btn" id="open-lectures-btn">المحاضرات</button>
          <button type="button" class="ghost-btn" id="jump-last-btn" hidden>آخر سؤال</button>
          <button type="button" class="danger-btn" id="reset-btn">تصفير المادة</button>
        </div>
      </div>

      <div id="questions-container" class="questions-list"></div>
    </section>
  </main>

  <script type="module" src="/js/quiz/main.js"></script>
</body>
</html>
`;

export const summaryHtml = `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>MCQ Hub | الملخصات والمحاضرات</title>
  <link rel="stylesheet" href="/style.css">
  <link rel="stylesheet" href="/notify.css">
  <link rel="stylesheet" href="/loader.css">
  <link rel="stylesheet" href="/summary.css">
  <link rel="stylesheet" href="/summary-hub.css">
</head>
<body class="summary-body is-hub-mode">
  <header class="topbar">
    <div class="topbar-inner summary-topbar-inner">
      <a href="/" class="brand">
        <span class="brand-dot" aria-hidden="true"></span>
        <span>MCQ Hub</span>
      </a>
      <nav class="nav-tabs" aria-label="التنقل الرئيسي">
        <a href="/" class="nav-tab">بنك الأسئلة</a>
        <a href="/summary" class="nav-tab active" id="nav-summary">الملخص</a>
      </nav>
    </div>
  </header>

  <div class="summary-shell">
    <input type="file" id="pdf-file-input" accept="application/pdf" hidden>

    <section id="subject-hub" class="hub-shell" aria-label="المواد الدراسية">
      <div class="hub-inner">
        <div class="hub-hero">
          <div class="hub-hero-copy">
            <span class="code-pill">PDF LIBRARY</span>
            <h1>المواد الدراسية</h1>
            <p>اضغط على كارت المادة لاختيار المحاضرات أو ملخص السيكشن والكتابة عليه مباشرة.</p>
          </div>
          <button type="button" id="hub-open-local-btn" class="ghost-btn">
            فتح PDF من الجهاز
          </button>
					<button type="button" id="refresh-pdf-btn" class="tb-btn" hidden title="إعادة تحميل أحدث نسخة من الملف وتحديث الكاش">
						تحديث
					</button>
        </div>

        <div id="hub-grid" class="hub-grid">
          <div class="hub-state">جارٍ تحميل المواد...</div>
        </div>
      </div>
    </section>

    <div class="reader-toolbar" role="toolbar" aria-label="أدوات القارئ والرسم">
      <div class="tb-group">
        <button type="button" id="back-to-hub-btn" class="tb-btn accent-outline" title="العودة لكروت المواد">
          → المواد
        </button>
        <span id="active-doc-label" class="tb-meta tb-doc-label" dir="auto" hidden></span>
        <button type="button" id="open-local-btn" class="tb-btn" title="فتح ملف PDF من الجهاز">
          فتح PDF
        </button>
        <a id="open-drive-link" class="tb-btn" target="_blank" rel="noopener noreferrer" hidden title="فتح الملف مباشرة على Google Drive">
          Drive ↗
        </a>
      </div>

      <div class="tb-sep"></div>

      <div class="tb-group" role="group" aria-label="الأدوات">
        <button type="button" class="tb-btn tool-btn" data-tool="pan" title="تحريك وتصفح (V)">يد</button>
        <button type="button" class="tb-btn tool-btn active" data-tool="pen" title="قلم (P)">قلم</button>
        <button type="button" class="tb-btn tool-btn" data-tool="highlighter" title="تظليل (H)">تظليل</button>
        <button type="button" class="tb-btn tool-btn" data-tool="eraser" title="ممحاة عناصر (E)">ممحاة</button>
      </div>

      <div class="tb-group colors-group" id="color-swatches" aria-label="الألوان">
        <button type="button" class="swatch active" data-color="#111827" style="background:#111827" title="أسود"></button>
        <button type="button" class="swatch" data-color="#2563eb" style="background:#2563eb" title="أزرق"></button>
        <button type="button" class="swatch" data-color="#dc2626" style="background:#dc2626" title="أحمر"></button>
        <button type="button" class="swatch" data-color="#16a34a" style="background:#16a34a" title="أخضر"></button>
        <button type="button" class="swatch" data-color="#7c3aed" style="background:#7c3aed" title="بنفسجي"></button>
        <button type="button" class="swatch" data-color="#facc15" style="background:#facc15" title="أصفر"></button>
      </div>

      <label class="tb-range" title="السمك">
        <span id="width-val">3</span>px
        <input type="range" id="stroke-width" min="1" max="14" step="0.5" value="3">
      </label>

      <button type="button" id="palm-toggle-btn" class="tb-btn active" title="قلم فقط: اللمس باليد يحرّك الصفحة بدون شخبطة">
        قلم فقط
      </button>

      <div class="tb-sep"></div>

      <div class="tb-group">
        <button type="button" id="undo-btn" class="tb-btn" title="تراجع (Ctrl+Z)" disabled>↶</button>
        <button type="button" id="redo-btn" class="tb-btn" title="إعادة (Ctrl+Y)" disabled>↷</button>
        <button type="button" id="clear-page-btn" class="tb-btn danger-outline" title="مسح رسوم الصفحة الحالية">مسح</button>
      </div>

      <div class="tb-sep"></div>

      <div class="tb-group">
        <button type="button" id="prev-page-btn" class="tb-btn" title="الصفحة السابقة">‹</button>
        <input type="number" id="page-input" class="tb-page-input" min="1" value="1" aria-label="رقم الصفحة">
        <span class="tb-meta">/ <span id="page-count">0</span></span>
        <button type="button" id="next-page-btn" class="tb-btn" title="الصفحة التالية">›</button>
      </div>

      <div class="tb-group">
        <button type="button" id="zoom-out-btn" class="tb-btn" title="تصغير (-)">−</button>
        <span id="zoom-val" class="tb-meta">100%</span>
        <button type="button" id="zoom-in-btn" class="tb-btn" title="تكبير (+)">+</button>
        <button type="button" id="fit-width-btn" class="tb-btn" title="ملاءمة العرض">عرض كامل</button>
      </div>

      <div class="tb-sep"></div>

      <div class="tb-group">
        <button type="button" id="export-notes-btn" class="tb-btn" title="تصدير الملاحظات JSON">تصدير</button>
        <button type="button" id="import-notes-btn" class="tb-btn" title="استيراد الملاحظات JSON">استيراد</button>
        <input type="file" id="notes-import-input" accept="application/json" hidden>
      </div>

      <span id="save-status" class="tb-status">جاهز</span>
    </div>

    <div id="pdf-scroller" class="pdf-scroller" data-tool="pen" hidden>
      <div id="reader-empty" class="reader-empty">
        <span class="code-pill">PDF NOTES</span>
        <h2 id="empty-title">لا يوجد ملف محمّل</h2>
        <p id="empty-desc">اختر ملف PDF من جهازك لحفظه مع ملاحظاتك محلياً، أو ارجع إلى كروت المواد.</p>
        <div class="empty-actions">
          <button type="button" id="empty-open-btn" class="primary-btn">اختيار ملف PDF من الجهاز</button>
          <a id="empty-drive-link" class="ghost-btn" target="_blank" rel="noopener noreferrer" hidden>فتح على Google Drive ↗</a>
          <button type="button" id="empty-back-btn" class="ghost-btn">→ العودة للمواد</button>
        </div>
      </div>
      <div id="pdf-pages" class="pdf-pages"></div>
    </div>
  </div>

  <script type="module" src="/js/summary/main.js"></script>
  <script type="module" src="/js/summary/toolbar-manager.js"></script>
</body>
</html>
`;
