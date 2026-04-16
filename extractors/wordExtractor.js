const mammoth = require('mammoth');
const { extractMCQ } = require('./regexMapper');
const rules = require('../regexConfig');

function splitQuestionBlocks(fullText) {
  const text = String(fullText || '').replace(/\r/g, '');
  const startRegex = new RegExp(rules.questionStart.source, 'gim');
  const starts = [...text.matchAll(startRegex)].map(m => m.index);

  if (starts.length === 0) return [text];

  const blocks = [];
  for (let i = 0; i < starts.length; i++) {
    const start = starts[i];
    const end = i + 1 < starts.length ? starts[i + 1] : text.length;
    const chunk = text.slice(start, end).trim();
    if (chunk) blocks.push(chunk);
  }

  return blocks;
}

async function parseWord(filePath) {
  const { value: fullText } = await mammoth.extractRawText({ path: filePath });

  const blocks = splitQuestionBlocks(fullText)
    .map(b => b.trim())
    .filter(b => b.length > 20);

  const finalBlocks = blocks.length > 0 ? blocks : [String(fullText || '')];

  return finalBlocks.map((block, i) => {
    const parsed = extractMCQ(block);
    return {
      questionIndex: parsed.questionNumber || i + 1,
      ...parsed,
    };
  });
}

module.exports = { parseWord };