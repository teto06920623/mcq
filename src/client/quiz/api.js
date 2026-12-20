export default String.raw`
export function fetchSubjects() {
  return fetch('/api/subjects').then(function (res) {
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  });
}

export function fetchSubjectQuestions(subjectId) {
  return fetch('/api/questions/' + encodeURIComponent(subjectId)).then(function (res) {
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  });
}
`;
