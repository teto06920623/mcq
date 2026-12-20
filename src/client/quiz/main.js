export default String.raw`
import { isOptionMatch } from '/js/shared/utils.js';
import {
  readProgress,
  saveProgress,
  clearProgress,
  readLastQuestion,
  saveLastQuestion
} from '/js/shared/storage.js';
import { fetchSubjects, fetchSubjectQuestions } from '/js/quiz/api.js';
import {
  showView,
  renderSubjects,
  populateFilters,
  updateStats,
  renderExplanation,
  renderQuestions
} from '/js/quiz/render.js';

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

  renderQuestions(els, state, handleAnswer);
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
  saveLastQuestion(state.currentSubject.id, q.id);
  updateStats(els, state);
}

function openSubject(subjectId, pushUrl) {
  if (pushUrl) {
    window.history.pushState({ subject: subjectId }, '', '/?subject=' + encodeURIComponent(subjectId));
  }

  showView(els, 'quiz');
  els.questionsContainer.innerHTML = '<div class="state-card">جارٍ تحميل الأسئلة...</div>';

  fetchSubjectQuestions(subjectId)
    .then(function (data) {
      state.currentSubject = data.subject;
      state.allQuestions = Array.isArray(data.questions) ? data.questions : [];
      state.progress = readProgress(data.subject.id);

      els.activeCode.textContent = data.subject.code || data.subject.id.toUpperCase();
      els.activeTitle.textContent = data.subject.title;
      els.activeSubtitle.textContent = data.subject.subtitle || '';

      populateFilters(els, state.allQuestions);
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
  renderSubjects(els, state.subjects, openSubject);
  showView(els, 'subjects');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetCurrentSubject() {
  if (!state.currentSubject) return;
  if (!confirm('هل أنت متأكد من تصفير إجابات مادة "' + state.currentSubject.title + '" فقط؟')) return;

  clearProgress(state.currentSubject.id);
  state.progress = {};
  applyFilters();
}

function jumpToLast() {
  if (!state.currentSubject) return;
  var lastId = readLastQuestion(state.currentSubject.id);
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

fetchSubjects()
  .then(function (subjects) {
    state.subjects = Array.isArray(subjects) ? subjects : [];
    var params = new URLSearchParams(window.location.search);
    var subjId = params.get('subject');
    if (subjId && state.subjects.some(function (s) { return s.id === subjId; })) {
      openSubject(subjId, false);
    } else {
      renderSubjects(els, state.subjects, openSubject);
      showView(els, 'subjects');
    }
  })
  .catch(function (err) {
    console.error('خطأ في تحميل المواد:', err);
    els.subjectsGrid.innerHTML = '<div class="state-card error">تعذّر تحميل قائمة المواد من الـ Worker.</div>';
  });
`;
