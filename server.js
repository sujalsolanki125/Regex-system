const express = require('express');
const uploadRoute = require('./routes/upload');

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    endpoint: 'POST /api/extract (multipart/form-data, field name: file)',
    accepts: ['.xlsx', '.xls', '.docx'],
  });
});

app.use('/api', uploadRoute);

// Error handler for multer file type/size errors
app.use((err, req, res, next) => {
  res.status(400).json({ success: false, error: err.message });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));