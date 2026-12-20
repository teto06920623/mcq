export default String.raw`
import { isOptionMatch } from '/js/shared/utils.js';
import {
  readProgress,
  saveProgress,
  clearProgress,
  readLastQuestion,
  saveLastQuestion
} from '/js/shared/storage.js';
import { showToast, showDialog, confirmDialog } from '/js/shared/notify.js';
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
  openSummaryBtn: document.getElementById('open-summary-btn'),
  openLecturesBtn: document.getElementById('open-lectures-btn'),
  jumpLastBtn: document.getElementById('jump-last-btn'),
  resetBtn: document.getElementById('reset-btn'),
  backBtn: document.getElementById('back-to-subjects'),
  brandLink: document.getElementById('brand-link'),
  navQuiz: document.getElementById('nav-quiz'),
  questionsContainer: document.getElementById('questions-container')
};

function goToMaterial(subj, kind) {
  if (!subj) return;
  var available = kind === 'summary' ? subj.hasSummary : subj.hasLectures;
  if (!available) {
    showToast(
      kind === 'summary'
        ? 'جارٍ إضافة الملخص لمادة ' + subj.title + '.'
        : 'جارٍ إضافة المحاضرات لمادة ' + subj.title + '.',
      {
        type: 'warning',
        actionLabel: 'فتح القارئ',
        onAction: function () {
          window.location.href = '/summary?subject=' + encodeURIComponent(subj.id) + '&kind=' + kind;
        }
      }
    );
    return;
  }
  window.location.href = '/summary?subject=' + encodeURIComponent(subj.id) + '&kind=' + kind;
}

function showPendingSubjectDialog(subj) {
  var actions = [];
  if (subj.hasSummary) {
    actions.push({
      label: 'فتح الملخص',
      value: 'summary',
      variant: 'primary',
      onClick: function () { goToMaterial(subj, 'summary'); }
    });
  }
  if (subj.hasLectures) {
    actions.push({
      label: 'فتح المحاضرات',
      value: 'lectures',
      variant: subj.hasSummary ? 'ghost' : 'primary',
      onClick: function () { goToMaterial(subj, 'lectures'); }
    });
  }
  if (!subj.hasSummary && !subj.hasLectures) {
    actions.push({
      label: 'فتح القارئ المحلي',
      value: 'reader',
      variant: 'ghost',
      onClick: function () {
        window.location.href = '/summary?subject=' + encodeURIComponent(subj.id) + '&kind=summary';
      }
    });
  }
  actions.push({ label: 'حسناً', value: 'close', variant: actions.length > 1 ? 'ghost' : 'primary' });

  var parts = ['جارٍ إضافة الأسئلة والماتيريال لمادة "' + subj.title + '".'];
  if (subj.hasSummary || subj.hasLectures) {
    parts.push('يمكنك تصفح الملفات المتاحة حالياً من الأزرار بالأسفل.');
  }

  showDialog({
    badge: subj.code || 'قريباً',
    title: 'جارٍ تجهيز المادة',
    message: parts.join('\n'),
    actions: actions
  });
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

function openSubject(subjectOrId, pushUrl) {
  var subjectId = typeof subjectOrId === 'string' ? subjectOrId : subjectOrId.id;
  var meta = typeof subjectOrId === 'object'
    ? subjectOrId
    : state.subjects.filter(function (s) { return s.id === subjectId; })[0];

  if (meta && meta.count === 0) {
    showPendingSubjectDialog(meta);
    if (!pushUrl && window.location.search) {
      window.history.replaceState({}, '', '/');
      renderSubjects(els, state.subjects, openSubject);
      showView(els, 'subjects');
    }
    return;
  }

  if (pushUrl) {
    window.history.pushState({ subject: subjectId }, '', '/?subject=' + encodeURIComponent(subjectId));
  }

  showView(els, 'quiz');
  els.questionsContainer.innerHTML = '<div class="state-card">جارٍ تحميل الأسئلة...</div>';

  fetchSubjectQuestions(subjectId)
    .then(function (data) {
      if (!Array.isArray(data.questions) || !data.questions.length) {
        goToSubjects(true);
        showPendingSubjectDialog(data.subject);
        return;
      }

      state.currentSubject = data.subject;
      state.allQuestions = data.questions;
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
  confirmDialog({
    badge: 'تصفير المادة',
    title: 'مسح إجابات ' + state.currentSubject.title + '؟',
    message: 'سيتم حذف كل الإجابات المحفوظة لهذه المادة فقط ولا يمكن التراجع.',
    confirmText: 'نعم، صفّر الإجابات',
    cancelText: 'إلغاء',
    danger: true
  }).then(function (confirmed) {
    if (!confirmed) return;
    clearProgress(state.currentSubject.id);
    state.progress = {};
    applyFilters();
    showToast('تم تصفير إجابات المادة بنجاح.', { type: 'success', duration: 2800 });
  });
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
els.openSummaryBtn.addEventListener('click', function () { goToMaterial(state.currentSubject, 'summary'); });
els.openLecturesBtn.addEventListener('click', function () { goToMaterial(state.currentSubject, 'lectures'); });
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
