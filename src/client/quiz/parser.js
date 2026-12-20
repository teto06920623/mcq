export default String.raw`
export var TYPE_LABELS = {
  tf: 'True / False',
  mcq: 'Multiple Choice',
  scenario: 'Scenario-Based'
};

var CODE_START_RE = /^(struct\s+\w+|class\s+\w+|const\s+\w+|int\s+\w+|char\s+\w+|double\s+\w+|float\s+\w+|void\s+\w+|bool\s+\w+|queue<|stack<|vector<|for\s*\(|while\s*\(|if\s*\(|return\b|cout\s*<<|cin\s*>>|delete\b|Node\s*\*|\/\/|#include\b)|[;{}]$/;

export function parseQuestionText(raw) {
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
`;
