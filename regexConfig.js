module.exports = {

  // Question block boundaries
  questionStart: /(?:^|\n)\s*(?:Q(?:uestion)?\s*\.?\s*\d+|\d{1,3})\s*[\).:]?\s+/im,
  questionNumber: /(?:^|\n)\s*(?:Q(?:uestion)?\s*\.?)?\s*(\d{1,3})\s*[\).:]?\s+/im,

  // Question statement (handles Q1. / Q. / Question 1: / numbered lines)
  statement: /(?:^|\n)\s*(?:Q(?:uestion)?\s*\.?\s*\d+|\d{1,3})\s*[\).:]?\s*(.+?)(?=\n\s*(?:\([A-D]\)|[A-D][\).])\s+|$)/is,

  // Options — captures A) / A. / (A) style, up to end of line
  optionA: /(?:^|\n)\s*(?:\(A\)|A[\).])\s+([^\n\r]+)/im,
  optionB: /(?:^|\n)\s*(?:\(B\)|B[\).])\s+([^\n\r]+)/im,
  optionC: /(?:^|\n)\s*(?:\(C\)|C[\).])\s+([^\n\r]+)/im,
  optionD: /(?:^|\n)\s*(?:\(D\)|D[\).])\s+([^\n\r]+)/im,

  // Correct answer
  correctAnswer: /(?:^|\n)\s*(?:Ans(?:wer)?|Correct\s*Ans(?:wer)?|Key)\s*[.:\-=]?\s*([A-D])\b/im,

  // Marks
  marks:         /(?:Marks?|Max\.?\s*Marks?)\s*[:\-=]\s*(\d+(?:\.\d+)?)/i,
  negativeMarks: /(?:Negative\s*Marks?|Neg\.?\s*Marks?|Penalty)\s*[:\-=]\s*(-?[\d.]+)/i,

  // Metadata
  subject:    /Subject\s*[:\-=]\s*([^\n\r|]+)/i,
  chapter:    /(?:Chapter|Topic|Unit)\s*[:\-=]\s*([^\n\r|]+)/i,
  difficulty: /(?:Difficulty|Level)\s*[:\-=]\s*(Easy|Medium|Hard)/i,
  explanation:/(?:Explanation|Solution|Hint)\s*[:\-=]\s*([^\n\r]{5,})/i,
  tags:       /Tags?\s*[:\-=]\s*([^\n\r]+)/i,
  year:       /(?:Year|PYQ Year)\s*[:\-=]\s*(\d{4})/i,
  isPYQ:      /(?:PYQ|Previous Year)\s*[:\-=]\s*(Yes|No|true|false)/i,
};