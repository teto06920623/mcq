export default String.raw`
(function () {
  var TYPE_LABELS = {
    tf: 'True / False',
    mcq: 'Multiple Choice',
    scenario: 'Scenario-Based'
  };

  var CODE_START_RE = /^(struct\s+\w+|class\s+\w+|const\s+\w+|int\s+\w+|char\s+\w+|double\s+\w+|float\s+\w+|void\s+\w+|bool\s+\w+|queue<|stack<|vector<|for\s*\(|while\s*\(|if\s*\(|return\b|cout\s*<<|cin\s*>>|delete\b|Node\s*\*|\/\/|#include\b)|[;{}]$/;

  var state = {
    subjects: [],
    currentSubject: null,
    allQuestions: [],
    displayedQuestions: [],
    progress: {}
  };

  var els = {
    subjectsView: document.getElementById('subjects-view'),
    quizView: document.getElementById('quiz-view'),
    subjectsGrid: document.getElementById('subjects-grid'),
    activeCode: document.getElementById('active-subject-code'),
    activeTitle: document.getElementById('active-subject-title'),
    activeSubtitle: document.getElementById('active-subject-subtitle'),
    score: document.getElementById('score'),
    totalQuestions: document.getElementById('total-questions'),
    answeredCount: document.getElementById('answered-count'),
    subjectTotal: document.getElementById('subject-total'),
    progressFill: document.getElementById('quiz-progress-fill'),
    typeFilter: document.getElementById('type-filter'),
    categoryFilter: document.getElementById('category-filter'),
    statusFilter: document.getElementById('status-filter'),
    jumpLastBtn: document.getElementById('jump-last-btn'),
    resetBtn: document.getElementById('reset-btn'),
    backBtn: document.getElementById('back-to-subjects'),
    brandLink: document.getElementById('brand-link'),
    navQuiz: document.getElementById('nav-quiz'),
    questionsContainer: document.getElementById('questions-container')
  };

  function getProgressKey(subjectId) {
    return 'mcq_progress_' + subjectId;
  }

  function getLastKey(subjectId) {
    return 'mcq_last_q_' + subjectId;
  }

  function readProgress(subjectId) {
    try {
      var raw = localStorage.getItem(getProgressKey(subjectId));
      var parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function saveProgress(subjectId, progress) {
    localStorage.setItem(getProgressKey(subjectId), JSON.stringify(progress));
  }

  function escapeHTML(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function isOptionMatch(optionText, answerText) {
    return String(optionText == null ? '' : optionText).trim().toLowerCase() ===
           String(answerText == null ? '' : answerText).trim().toLowerCase();
  }

  function parseQuestionText(raw) {
    var text = String(raw == null ? '' : raw);
    var lines = text.split('\n');
    if (lines.length < 2) {
      return { prompt: text, code: '' };
    }
    var codeStart = -1;
    for (var i = 1; i < lines.length; i++) {
      var trimmed = lines[i].trim();
      if (trimmed && CODE_START_RE.test(trimmed)) {
        codeStart = i;
        break;
      }
    }
    if (codeStart === -1) {
      return { prompt: text, code: '' };
    }
    var promptLines = [];
    for (var j = 0; j < codeStart; j++) {
      if (lines[j].trim()) promptLines.push(lines[j].trim());
    }
    return {
      prompt: promptLines.join(' '),
      code: lines.slice(codeStart).join('\n').trim()
    };
  }

  function showView(viewName) {
    if (viewName === 'quiz') {
      els.subjectsView.classList.remove('active');
      els.quizView.classList.add('active');
    } else {
      els.quizView.classList.remove('active');
      els.subjectsView.classList.add('active');
    }
  }

  function renderSubjects() {
    if (!state.subjects.length) {
      els.subjectsGrid.innerHTML = '<div class="state-card">لا توجد مواد متاحة حالياً.</div>';
      return;
    }

    els.subjectsGrid.innerHTML = '';

    state.subjects.forEach(function (subj) {
      var prog = readProgress(subj.id);
      var keys = Object.keys(prog);
      var answered = keys.length;
      var correct = 0;
      keys.forEach(function (k) {
        if (prog[k] && prog[k].isCorrect) correct++;
      });
      var pct = subj.count > 0 ? Math.min(100, Math.round((answered / subj.count) * 100)) : 0;

      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'subject-card';
      card.innerHTML =
        '<div class="subject-card-top">' +
          '<span class="code-pill">' + escapeHTML(subj.code || subj.id.toUpperCase()) + '</span>' +
          '<span class="count-chip">' + subj.count + ' سؤال</span>' +
        '</div>' +
        '<h2 class="subject-title" dir="auto">' + escapeHTML(subj.title) + '</h2>' +
        '<p class="subject-subtitle">' + escapeHTML(subj.subtitle || '') + '</p>' +
        '<div class="subject-progress">' +
          '<div class="subject-progress-meta">' +
            '<span>تم حل ' + answered + ' من ' + subj.count + '</span>' +
            '<span class="accent">' + (answered > 0 ? 'صحيح: ' + correct : 'جديد') + '</span>' +
          '</div>' +
          '<div class="progress-track compact">' +
            '<div class="progress-fill" style="width:' + pct + '%;"></div>' +
          '</div>' +
        '</div>' +
        '<div class="subject-cta">' + (answered > 0 ? 'متابعة الحل ←' : 'ابدأ الحل ←') + '</div>';

      card.addEventListener('click', function () {
        openSubject(subj.id, true);
      });

      els.subjectsGrid.appendChild(card);
    });
  }

  function populateFilters() {
    var types = [];
    var categories = [];

    state.allQuestions.forEach(function (q) {
      if (q.type && types.indexOf(q.type) === -1) types.push(q.type);
      if (q.category && categories.indexOf(q.category) === -1) categories.push(q.category);
    });

    els.typeFilter.innerHTML = '<option value="all">الكل</option>';
    types.forEach(function (t) {
      var opt = document.createElement('option');
      opt.value = t;
      opt.textContent = TYPE_LABELS[t] || t;
      els.typeFilter.appendChild(opt);
    });

    els.categoryFilter.innerHTML = '<option value="all">الكل</option>';
    categories.forEach(function (c) {
      var opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      els.categoryFilter.appendChild(opt);
    });

    els.statusFilter.value = 'all';
  }

  function applyFilters() {
    var type = els.typeFilter.value;
    var category = els.categoryFilter.value;
    var status = els.statusFilter.value;

    state.displayedQuestions = state.allQuestions.filter(function (q) {
      if (type !== 'all' && q.type !== type) return false;
      if (category !== 'all' && q.category !== category) return false;
      var saved = state.progress[q.id];
      if (status === 'unanswered' && saved) return false;
      if (status === 'wrong' && (!saved || saved.isCorrect)) return false;
      if (status === 'correct' && (!saved || !saved.isCorrect)) return false;
      return true;
    });

    renderQuestions();
  }

  function updateStats() {
    var correctDisplayed = 0;
    state.displayedQuestions.forEach(function (q) {
      if (state.progress[q.id] && state.progress[q.id].isCorrect) {
        correctDisplayed++;
      }
    });

    var totalAll = state.allQuestions.length;
    var answeredAll = 0;
    state.allQuestions.forEach(function (q) {
      if (state.progress[q.id]) answeredAll++;
    });
    var pct = totalAll > 0 ? Math.min(100, Math.round((answeredAll / totalAll) * 100)) : 0;

    els.score.textContent = String(correctDisplayed);
    els.totalQuestions.textContent = String(state.displayedQuestions.length);
    els.answeredCount.textContent = String(answeredAll);
    els.subjectTotal.textContent = String(totalAll);
    els.progressFill.style.width = pct + '%';

    var lastId = state.currentSubject ? localStorage.getItem(getLastKey(state.currentSubject.id)) : null;
    els.jumpLastBtn.hidden = !(lastId && document.getElementById('q-card-' + lastId));
  }

  function renderExplanation(expBox, q, isCorrect) {
    expBox.className = 'explanation-box ' + (isCorrect ? 'correct-exp' : 'wrong-exp');
    if (isCorrect) {
      expBox.innerHTML =
        '<strong>✅ إجابة صحيحة</strong>' +
        '<p dir="rtl">' + escapeHTML(q.explanation || '') + '</p>';
    } else {
      expBox.innerHTML =
        '<strong>❌ إجابة خاطئة</strong>' +
        '<p class="correct-answer-line">الإجابة الصحيحة: <span dir="auto" class="inline-answer">' + escapeHTML(q.answer) + '</span></p>' +
        '<p dir="rtl">' + escapeHTML(q.explanation || '') + '</p>';
    }
    expBox.style.display = 'block';
  }

  function renderQuestions() {
    els.questionsContainer.innerHTML = '';

    if (!state.displayedQuestions.length) {
      els.questionsContainer.innerHTML = '<div class="state-card">لا توجد أسئلة مطابقة للفلاتر الحالية.</div>';
      updateStats();
      return;
    }

    var letters = ['A', 'B', 'C', 'D', 'E', 'F'];

    state.displayedQuestions.forEach(function (q, index) {
      var saved = state.progress[q.id];
      var parsed = parseQuestionText(q.question);

      var card = document.createElement('article');
      card.className = 'question-card';
      card.id = 'q-card-' + q.id;
      if (saved) {
        card.classList.add(saved.isCorrect ? 'is-correct' : 'is-wrong');
      }

      var header = document.createElement('div');
      header.className = 'q-header';
      header.innerHTML =
        '<div class="q-meta-left">' +
          '<span class="badge">' + escapeHTML(q.category || q.type || 'Question') + '</span>' +
          (q.type === 'tf' ? '<span class="badge subtle">T/F</span>' : '') +
        '</div>' +
        '<span class="q-num">#' + (index + 1) + '</span>';
      card.appendChild(header);

      var promptEl = document.createElement('p');
      promptEl.className = 'q-text';
      promptEl.setAttribute('dir', 'auto');
      promptEl.textContent = parsed.prompt;
      card.appendChild(promptEl);

      if (parsed.code) {
        var pre = document.createElement('pre');
        pre.className = 'code-block';
        pre.setAttribute('dir', 'ltr');
        var codeEl = document.createElement('code');
        codeEl.textContent = parsed.code;
        pre.appendChild(codeEl);
        card.appendChild(pre);
      }

      var optionsGrid = document.createElement('div');
      optionsGrid.className = 'options-grid' + ((q.options || []).length === 2 ? ' two-col' : '');

      var expBox = document.createElement('div');
      expBox.className = 'explanation-box';
      expBox.style.display = 'none';

      var optionButtons = [];
      (q.options || []).forEach(function (opt, optIdx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn';

        var keySpan = document.createElement('span');
        keySpan.className = 'opt-key';
        keySpan.textContent = letters[optIdx] || String(optIdx + 1);

        var textSpan = document.createElement('span');
        textSpan.className = 'opt-text';
        textSpan.setAttribute('dir', 'auto');
        textSpan.textContent = opt;

        btn.appendChild(keySpan);
        btn.appendChild(textSpan);

        if (saved) {
          btn.disabled = true;
          var wasSelected = (typeof saved.selectedIndex === 'number')
            ? saved.selectedIndex === optIdx
            : isOptionMatch(opt, saved.selectedOption);
          if (wasSelected) {
            btn.classList.add(saved.isCorrect ? 'correct' : 'wrong');
          }
          if (!saved.isCorrect && isOptionMatch(opt, q.answer)) {
            btn.classList.add('correct');
          }
        } else {
          btn.addEventListener('click', function () {
            handleAnswer(q, optIdx, optionButtons, expBox, card);
          });
        }

        optionButtons.push(btn);
        optionsGrid.appendChild(btn);
      });

      card.appendChild(optionsGrid);
      card.appendChild(expBox);

      if (saved) {
        renderExplanation(expBox, q, saved.isCorrect);
      }

      els.questionsContainer.appendChild(card);
    });

    updateStats();
  }

  function handleAnswer(q, optIdx, buttons, expBox, card) {
    if (!q.options || typeof q.options[optIdx] === 'undefined') return;

    var selectedOption = q.options[optIdx];
    var isCorrect = isOptionMatch(selectedOption, q.answer);

    buttons.forEach(function (b, idx) {
      b.disabled = true;
      if (idx === optIdx) {
        b.classList.add(isCorrect ? 'correct' : 'wrong');
      } else if (!isCorrect && isOptionMatch(q.options[idx], q.answer)) {
        b.classList.add('correct');
      }
    });

    card.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
    renderExplanation(expBox, q, isCorrect);

    state.progress[q.id] = {
      selectedIndex: optIdx,
      selectedOption: selectedOption,
      isCorrect: isCorrect
    };
    saveProgress(state.currentSubject.id, state.progress);
    localStorage.setItem(getLastKey(state.currentSubject.id), String(q.id));

    updateStats();
  }

  function openSubject(subjectId, pushUrl) {
    if (pushUrl) {
      window.history.pushState({ subject: subjectId }, '', '/?subject=' + encodeURIComponent(subjectId));
    }

    showView('quiz');
    els.questionsContainer.innerHTML = '<div class="state-card">جارٍ تحميل الأسئلة...</div>';

    fetch('/api/questions/' + encodeURIComponent(subjectId))
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        state.currentSubject = data.subject;
        state.allQuestions = Array.isArray(data.questions) ? data.questions : [];
        state.progress = readProgress(data.subject.id);

        els.activeCode.textContent = data.subject.code || data.subject.id.toUpperCase();
        els.activeTitle.textContent = data.subject.title;
        els.activeSubtitle.textContent = data.subject.subtitle || '';

        populateFilters();
        applyFilters();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      })
      .catch(function (err) {
        console.error('خطأ في تحميل المادة:', err);
        els.questionsContainer.innerHTML = '<div class="state-card error">تعذّر تحميل أسئلة هذه المادة. تأكد من وجود الملف وصحة التصدير.</div>';
      });
  }

  function goToSubjects(pushUrl) {
    if (pushUrl) {
      window.history.pushState({}, '', '/');
    }
    state.currentSubject = null;
    state.allQuestions = [];
    state.displayedQuestions = [];
    renderSubjects();
    showView('subjects');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetCurrentSubject() {
    if (!state.currentSubject) return;
    if (!confirm('هل أنت متأكد من تصفير إجابات مادة "' + state.currentSubject.title + '" فقط؟')) return;

    localStorage.removeItem(getProgressKey(state.currentSubject.id));
    localStorage.removeItem(getLastKey(state.currentSubject.id));
    state.progress = {};
    applyFilters();
  }

  function jumpToLast() {
    if (!state.currentSubject) return;
    var lastId = localStorage.getItem(getLastKey(state.currentSubject.id));
    if (!lastId) return;
    var target = document.getElementById('q-card-' + lastId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  els.typeFilter.addEventListener('change', applyFilters);
  els.categoryFilter.addEventListener('change', applyFilters);
  els.statusFilter.addEventListener('change', applyFilters);
  els.resetBtn.addEventListener('click', resetCurrentSubject);
  els.jumpLastBtn.addEventListener('click', jumpToLast);
  els.backBtn.addEventListener('click', function () { goToSubjects(true); });
  els.brandLink.addEventListener('click', function (e) {
    e.preventDefault();
    goToSubjects(true);
  });
  els.navQuiz.addEventListener('click', function (e) {
    e.preventDefault();
    goToSubjects(true);
  });

  window.addEventListener('popstate', function () {
    var params = new URLSearchParams(window.location.search);
    var subjId = params.get('subject');
    if (subjId) {
      openSubject(subjId, false);
    } else {
      goToSubjects(false);
    }
  });

  fetch('/api/subjects')
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (subjects) {
      state.subjects = Array.isArray(subjects) ? subjects : [];
      var params = new URLSearchParams(window.location.search);
      var subjId = params.get('subject');
      if (subjId && state.subjects.some(function (s) { return s.id === subjId; })) {
        openSubject(subjId, false);
      } else {
        renderSubjects();
        showView('subjects');
      }
    })
    .catch(function (err) {
      console.error('خطأ في تحميل المواد:', err);
      els.subjectsGrid.innerHTML = '<div class="state-card error">تعذّر تحميل قائمة المواد من الـ Worker.</div>';
    });
})();
`;
