const rules = require('../regexConfig');

const ANSWER_LETTERS = ['A', 'B', 'C', 'D'];

function normalizeText(text) {
  return String(text || '')
    .replace(/\r/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/\t/g, ' ');
}

function isMetaTokenLine(line) {
  return /^(?:subject|chapter|topic|unit|difficulty|level|marks?|negative\s*marks?|neg\.?\s*marks?|penalty|tags?|year|pyq|previous\s*year)\s*[:\-=]/i.test(line);
}

function parseMetadata(lines) {
  const out = {
    subject: null,
    chapter: null,
    difficulty: null,
    marks: null,
    negativeMarks: null,
    tags: null,
    year: null,
    isPYQ: null,
    explanation: null,
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const explanationMatch = line.match(/^(?:Explanation|Solution|Sol\.?|Hint)\s*[:\-=]?\s*(.+)$/i);
    if (explanationMatch && !out.explanation) {
      out.explanation = explanationMatch[1].trim();
    }

    const tokens = line.split('|').map(t => t.trim()).filter(Boolean);
    for (const token of tokens) {
      let m;
      if (!out.subject && (m = token.match(/^Subject\s*[:\-=]\s*(.+)$/i))) out.subject = m[1].trim();
      else if (!out.chapter && (m = token.match(/^(?:Chapter|Topic|Unit)\s*[:\-=]\s*(.+)$/i))) out.chapter = m[1].trim();
      else if (!out.difficulty && (m = token.match(/^(?:Difficulty|Level)\s*[:\-=]\s*(Easy|Medium|Hard)$/i))) out.difficulty = m[1].trim();
      else if (out.marks == null && (m = token.match(/^(?:Marks?|Max\.?\s*Marks?)\s*[:\-=]\s*(\d+(?:\.\d+)?)$/i))) out.marks = parseFloat(m[1]);
      else if (out.negativeMarks == null && (m = token.match(/^(?:Negative\s*Marks?|Neg\.?\s*Marks?|Penalty)\s*[:\-=]\s*(-?[\d.]+)$/i))) out.negativeMarks = parseFloat(m[1]);
      else if (!out.tags && (m = token.match(/^Tags?\s*[:\-=]\s*(.+)$/i))) out.tags = m[1].trim();
      else if (out.year == null && (m = token.match(/^(?:Year|PYQ\s*Year)\s*[:\-=]\s*(\d{4})$/i))) out.year = parseInt(m[1], 10);
      else if (out.isPYQ == null && (m = token.match(/^(?:PYQ|Previous\s*Year)\s*[:\-=]\s*(Yes|No|true|false)$/i))) out.isPYQ = /yes|true/i.test(m[1]);
    }
  }

  return out;
}

function extractOptions(lines) {
  const options = {};
  const optionRegex = /^\s*(?:\(([A-D])\)|([A-D])[\).])\s+(.+)$/i;

  for (const line of lines) {
    const m = line.match(optionRegex);
    if (!m) continue;
    const letter = (m[1] || m[2]).toUpperCase();
    if (!options[letter]) options[letter] = m[3].trim();
  }

  return options;
}

function extractStatement(lines) {
  const qRegex = /^\s*(?:Q(?:uestion)?\s*\.?\s*\d+|\d{1,3})\s*[\).:]?\s*(.+)$/i;
  const optionRegex = /^\s*(?:\([A-D]\)|[A-D][\).])\s+/i;

  let start = lines.findIndex(line => qRegex.test(line));
  if (start === -1) {
    start = lines.findIndex(line => line.trim().length > 10 && !isMetaTokenLine(line) && !/^[A-Z][A-Z\s&-]{2,}$/.test(line.trim()));
  }
  if (start === -1) return '';

  const parts = [];
  for (let i = start; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) {
      continue;
    }
    if (optionRegex.test(line)) break;

    const qm = line.match(qRegex);
    if (qm) parts.push(qm[1].trim());
    else parts.push(line);
  }

  return parts.join(' ').replace(/\s{2,}/g, ' ').trim();
}

function extractMCQ(text) {
  const normalized = normalizeText(text);
  const lines = normalized.split('\n').map(line => line.trimRight());

  const get = (key) => {
    const pattern = rules[key];
    if (!pattern) return null;
    const regex = new RegExp(pattern.source, pattern.flags || 'i');
    const match = normalized.match(regex);
    return match ? (match[1] || match[0]).trim() : null;
  };

  const metadata = parseMetadata(lines);
  const parsedOptions = extractOptions(lines);
  const questionNumberMatch = normalized.match(new RegExp(rules.questionNumber.source, rules.questionNumber.flags || 'im'));
  const questionNumber = questionNumberMatch ? parseInt(questionNumberMatch[1], 10) : null;

  // Question text
  const statement = extractStatement(lines) || get('statement') || lines.find(l => l.trim().length > 20) || '';

  // Options
  const optTexts = {
    A: parsedOptions.A || get('optionA'),
    B: parsedOptions.B || get('optionB'),
    C: parsedOptions.C || get('optionC'),
    D: parsedOptions.D || get('optionD'),
  };

  const answerFromLine = lines
    .map(line => line.match(/^\s*(?:Ans(?:wer)?|Correct\s*Ans(?:wer)?|Key)\s*[.:\-=]?\s*([A-D])\b/i))
    .find(Boolean);

  const correctLetter = (answerFromLine?.[1] || get('correctAnswer') || '').toUpperCase();

  const options = ANSWER_LETTERS
    .filter(k => optTexts[k])
    .map((k) => ({
      text: optTexts[k],
      isCorrect: Boolean(correctLetter) && k === correctLetter,
    }));

  // Marks
  const marksRaw = Number.isFinite(metadata.marks) ? metadata.marks : parseFloat(get('marks') || '1');
  const negRaw = Number.isFinite(metadata.negativeMarks) ? metadata.negativeMarks : parseFloat(get('negativeMarks') || '0');
  const negVal = negRaw > 0 ? -negRaw : negRaw;

  // Tags
  const tagsRaw = metadata.tags || get('tags');
  const tags = tagsRaw
    ? tagsRaw.split(/[,;|]/).map(t => t.trim().toLowerCase()).filter(Boolean)
    : [];

  // isPYQ
  const isPYQRaw = metadata.isPYQ;
  const isPYQ = typeof isPYQRaw === 'boolean' ? isPYQRaw : (get('isPYQ') ? /yes|true/i.test(get('isPYQ')) : false);

  // Year
  const yearRaw = metadata.year ?? get('year');
  const year = yearRaw ? parseInt(yearRaw, 10) : null;

  // Difficulty
  const difficulty = metadata.difficulty || get('difficulty') || 'Medium';

  const parseWarnings = [];
  if (!statement) parseWarnings.push('Missing question statement');
  if (options.length < 2) parseWarnings.push('Low option count detected');
  if (!correctLetter) parseWarnings.push('Correct answer not detected');
  if (correctLetter && !optTexts[correctLetter]) parseWarnings.push('Detected answer letter has no matching option');

  // Build output matching your schema
  const now = new Date().toISOString();

  return {
    questionNumber,
    statement: statement,
    text: statement,
    options,
    answer: correctLetter || '',
    correctAnswer: correctLetter || '',
    questionType: 'MCQ',
    type: 'MCQ',
    marks: isNaN(marksRaw) ? 1 : marksRaw,
    negativeMarks: isNaN(negVal) ? 0 : Math.abs(negVal),
    negativeMarking: isNaN(negVal) ? 0 : negVal,
    subject: metadata.subject || get('subject') || '',
    chapter: metadata.chapter || get('chapter') || '',
    difficulty,
    tags,
    explanation: metadata.explanation || get('explanation') || '',
    parseWarnings,
    status: 'published',
    isPublished: true,
    isPYQ,
    year,
    tolerance: 0.01,
    createdAt: { $date: now },
    updatedAt: { $date: now },
    __v: 0,
    allowInPractice: true,
    availability: 'both',
  };
}

module.exports = { extractMCQ };