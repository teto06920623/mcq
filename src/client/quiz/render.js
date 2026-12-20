export default String.raw`
import { escapeHTML, isOptionMatch } from '/js/shared/utils.js';
import { readProgress, readLastQuestion } from '/js/shared/storage.js';
import { TYPE_LABELS, parseQuestionText } from '/js/quiz/parser.js';

export function showView(els, viewName) {
  if (viewName === 'quiz') {
    els.subjectsView.classList.remove('active');
    els.quizView.classList.add('active');
  } else {
    els.quizView.classList.remove('active');
    els.subjectsView.classList.add('active');
  }
}

export function renderSubjects(els, subjects, onOpenSubject) {
  if (!subjects.length) {
    els.subjectsGrid.innerHTML = '<div class="state-card">لا توجد مواد متاحة حالياً.</div>';
    return;
  }

  els.subjectsGrid.innerHTML = '';

  subjects.forEach(function (subj) {
    var hasMcq = subj.count > 0;
    var prog = hasMcq ? readProgress(subj.id) : {};
    var keys = Object.keys(prog);
    var answered = keys.length;
    var correct = 0;
    keys.forEach(function (k) {
      if (prog[k] && prog[k].isCorrect) correct++;
    });
    var pct = hasMcq ? Math.min(100, Math.round((answered / subj.count) * 100)) : 0;

    var card = document.createElement('button');
    card.type = 'button';
    card.className = 'subject-card' + (hasMcq ? '' : ' is-coming-soon');
    card.innerHTML =
      '<div class="subject-card-top">' +
        '<span class="code-pill">' + escapeHTML(subj.code || subj.id.toUpperCase()) + '</span>' +
        '<span class="count-chip">' + (hasMcq ? (subj.count + ' سؤال') : 'قريباً') + '</span>' +
      '</div>' +
      '<h2 class="subject-title" dir="auto">' + escapeHTML(subj.title) + '</h2>' +
      '<p class="subject-subtitle">' + escapeHTML(subj.subtitle || '') + '</p>' +
      '<div class="subject-materials">' +
        '<span class="mat-chip' + (hasMcq ? ' ready' : '') + '">MCQ</span>' +
        '<span class="mat-chip' + (subj.hasSummary ? ' ready' : '') + '">ملخص</span>' +
        '<span class="mat-chip' + (subj.hasLectures ? ' ready' : '') + '">محاضرات</span>' +
      '</div>' +
      (hasMcq
        ? '<div class="subject-progress">' +
            '<div class="subject-progress-meta">' +
              '<span>تم حل ' + answered + ' من ' + subj.count + '</span>' +
              '<span class="accent">' + (answered > 0 ? 'صحيح: ' + correct : 'جديد') + '</span>' +
            '</div>' +
            '<div class="progress-track compact">' +
              '<div class="progress-fill" style="width:' + pct + '%;"></div>' +
            '</div>' +
          '</div>' +
          '<div class="subject-cta">' + (answered > 0 ? 'متابعة الحل ←' : 'ابدأ الحل ←') + '</div>'
        : '<div class="subject-progress">' +
            '<div class="empty-note">جارٍ إضافة بنك الأسئلة والماتيريال</div>' +
          '</div>' +
          '<div class="subject-cta">التفاصيل ←</div>'
      );

    card.addEventListener('click', function () {
      onOpenSubject(subj, true);
    });

    els.subjectsGrid.appendChild(card);
  });
}

export function populateFilters(els, allQuestions) {
  var types = [];
  var categories = [];

  allQuestions.forEach(function (q) {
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

export function updateStats(els, state) {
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

  var lastId = state.currentSubject ? readLastQuestion(state.currentSubject.id) : null;
  els.jumpLastBtn.hidden = !(lastId && document.getElementById('q-card-' + lastId));
}

export function renderExplanation(expBox, q, isCorrect) {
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

export function renderQuestions(els, state, onAnswer) {
  els.questionsContainer.innerHTML = '';

  if (!state.displayedQuestions.length) {
    els.questionsContainer.innerHTML = '<div class="state-card">لا توجد أسئلة مطابقة للفلاتر الحالية.</div>';
    updateStats(els, state);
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
          onAnswer(q, optIdx, optionButtons, expBox, card);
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

  updateStats(els, state);
}
`;
