const ExcelJS = require('exceljs');
const path = require('path');
const xlsToJson = require('xls-to-json-lc');
const { extractMCQ } = require('./regexMapper');

function mapRowsToQuestions(rows, sheetName) {
  return rows.map(({ rowObj, rowNumber }) => {
    // Flatten each row into "Key: Value\n" text block for regex
    const text = Object.entries(rowObj)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');

    const extracted = extractMCQ(text);

    // Also try to pick up column-mapped fields directly (common in Excel tables)
    if (rowObj['Question'] || rowObj['Statement'])
      extracted.statement = extracted.text = rowObj['Question'] || rowObj['Statement'];
    if (rowObj['Option A']) extracted.options[0] = { text: rowObj['Option A'], isCorrect: rowObj['Answer'] === 'A' };
    if (rowObj['Option B']) extracted.options[1] = { text: rowObj['Option B'], isCorrect: rowObj['Answer'] === 'B' };
    if (rowObj['Option C']) extracted.options[2] = { text: rowObj['Option C'], isCorrect: rowObj['Answer'] === 'C' };
    if (rowObj['Option D']) extracted.options[3] = { text: rowObj['Option D'], isCorrect: rowObj['Answer'] === 'D' };
    if (rowObj['Answer'])   extracted.answer = extracted.correctAnswer = String(rowObj['Answer']).toUpperCase();
    if (rowObj['Marks'])    extracted.marks = parseFloat(rowObj['Marks']);
    if (rowObj['Subject'])  extracted.subject = rowObj['Subject'];
    if (rowObj['Chapter'])  extracted.chapter = rowObj['Chapter'];

    return { rowIndex: rowNumber, sheet: sheetName, ...extracted };
  });
}

async function parseXlsx(filePath) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  const results = [];

  workbook.eachSheet((sheet) => {
    const headers = [];
    const rows = [];

    sheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      const values = row.values || [];

      if (rowNumber === 1) {
        for (let i = 1; i < values.length; i++) {
          headers[i] = String(values[i] ?? '').trim();
        }
        return;
      }

      const rowObj = {};
      for (let i = 1; i < headers.length; i++) {
        const key = headers[i] || `Column ${i}`;
        let value = values[i];

        if (value && typeof value === 'object') {
          if (value.text) value = value.text;
          else if (value.result !== undefined) value = value.result;
          else if (Array.isArray(value.richText)) value = value.richText.map(part => part.text).join('');
          else if (value.hyperlink) value = value.text || value.hyperlink;
        }

        rowObj[key] = value ?? '';
      }

      rows.push({ rowObj, rowNumber });
    });

    results.push(...mapRowsToQuestions(rows, sheet.name));
  });

  return results;
}

function parseXls(filePath) {
  return new Promise((resolve, reject) => {
    xlsToJson(
      {
        input: filePath,
        output: null,
        lowerCaseHeaders: false,
      },
      (err, data) => {
        if (err) return reject(err);

        const results = [];

        if (Array.isArray(data)) {
          const rows = data.map((rowObj, idx) => ({ rowObj, rowNumber: idx + 1 }));
          results.push(...mapRowsToQuestions(rows, 'Sheet1'));
          return resolve(results);
        }

        if (data && typeof data === 'object') {
          Object.entries(data).forEach(([sheetName, sheetRows]) => {
            if (!Array.isArray(sheetRows)) return;
            const rows = sheetRows.map((rowObj, idx) => ({ rowObj, rowNumber: idx + 1 }));
            results.push(...mapRowsToQuestions(rows, sheetName));
          });
        }

        resolve(results);
      }
    );
  });
}

async function parseExcel(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.xls') return parseXls(filePath);
  return parseXlsx(filePath);
}

module.exports = { parseExcel };