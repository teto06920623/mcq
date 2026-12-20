export default String.raw`
export function escapeHTML(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function isOptionMatch(optionText, answerText) {
  return String(optionText == null ? '' : optionText).trim().toLowerCase() ===
         String(answerText == null ? '' : answerText).trim().toLowerCase();
}
`;
