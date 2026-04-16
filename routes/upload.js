const express  = require('express');
const multer   = require('multer');
const path     = require('path');
const fs       = require('fs');
const { parseExcel } = require('../extractors/excelExtractor');
const { parseWord }  = require('../extractors/wordExtractor');

const router  = express.Router();
const storage = multer.diskStorage({
  destination: (req, file, cb) => { fs.mkdirSync('uploads', { recursive: true }); cb(null, 'uploads/'); },
  filename:    (req, file, cb) => { cb(null, Date.now() + path.extname(file.originalname)); },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = ['.xlsx', '.xls', '.docx'].includes(path.extname(file.originalname).toLowerCase());
    cb(ok ? null : new Error('Only .xlsx/.xls/.docx supported'), ok);
  },
});

router.post('/extract', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No file uploaded' });

  const filePath = req.file.path;
  const ext      = path.extname(req.file.originalname).toLowerCase();

  try {
    let questions;
    if (ext === '.xlsx' || ext === '.xls') questions = await parseExcel(filePath);
    else if (ext === '.docx')              questions = await parseWord(filePath);

    const outputDir = 'outputs';
    fs.mkdirSync(outputDir, { recursive: true });

    const inputBaseName = path.basename(req.file.originalname, ext);
    const safeBaseName = inputBaseName.replace(/[^a-zA-Z0-9-_]/g, '_') || 'result';
    const outputFileName = `${Date.now()}-${safeBaseName}.json`;
    const outputFilePath = path.join(outputDir, outputFileName);

    const outputPayload = {
      success: true,
      filename: req.file.originalname,
      totalExtracted: questions.length,
      questions,
    };

    fs.writeFileSync(outputFilePath, JSON.stringify(outputPayload, null, 2), 'utf8');

    res.json({
      success: true,
      filename: req.file.originalname,
      totalExtracted: questions.length,
      questions,
      outputFile: outputFileName,
      outputPath: outputFilePath,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  } finally {
    fs.unlink(filePath, () => {});
  }
});

router.get('/outputs/latest', (req, res) => {
  try {
    const outputDir = 'outputs';
    if (!fs.existsSync(outputDir)) {
      return res.status(404).json({ success: false, error: 'No outputs folder found' });
    }

    const latestFile = fs
      .readdirSync(outputDir)
      .filter(name => name.toLowerCase().endsWith('.json'))
      .map(name => ({
        name,
        fullPath: path.join(outputDir, name),
        mtimeMs: fs.statSync(path.join(outputDir, name)).mtimeMs,
      }))
      .sort((a, b) => b.mtimeMs - a.mtimeMs)[0];

    if (!latestFile) {
      return res.status(404).json({ success: false, error: 'No output JSON files found' });
    }

    const content = fs.readFileSync(latestFile.fullPath, 'utf8');
    const data = JSON.parse(content);

    res.json({
      success: true,
      outputFile: latestFile.name,
      outputPath: latestFile.fullPath,
      data,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;