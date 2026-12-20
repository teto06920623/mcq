export default String.raw`
export function getProgressKey(subjectId) {
  return 'mcq_progress_' + subjectId;
}

export function getLastKey(subjectId) {
  return 'mcq_last_q_' + subjectId;
}

export function readProgress(subjectId) {
  try {
    var raw = localStorage.getItem(getProgressKey(subjectId));
    var parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (e) {
    return {};
  }
}

export function saveProgress(subjectId, progress) {
  localStorage.setItem(getProgressKey(subjectId), JSON.stringify(progress));
}

export function clearProgress(subjectId) {
  localStorage.removeItem(getProgressKey(subjectId));
  localStorage.removeItem(getLastKey(subjectId));
}

export function readLastQuestion(subjectId) {
  return localStorage.getItem(getLastKey(subjectId));
}

export function saveLastQuestion(subjectId, qId) {
  localStorage.setItem(getLastKey(subjectId), String(qId));
}
`;
