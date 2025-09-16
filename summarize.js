const fs = require('fs');
const pdfParse = require('pdf-parse');
const path = require('path');
const mammoth = require('mammoth');

// ✅ Check file extension
function validateFileType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (['.pdf', '.docx', '.txt'].includes(ext)) return 'valid';
  if (['.xls', '.xlsx', '.png', '.jpg', '.jpeg'].includes(ext)) return 'exception';
  return 'invalid';
}

// ✅ Extract text from supported files
async function extractText(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  if (ext === '.pdf') {
    const buffer = fs.readFileSync(filePath);
    const data = await pdfParse(buffer);
    return data.text;
  }

  if (ext === '.txt') {
    return fs.readFileSync(filePath, 'utf-8');
  }

  if (ext === '.docx') {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  }

  throw new Error('Unsupported file type');
}

// ✅ Fake summarization based on level (Low = ~10 pages, etc.)
function fakeSummary(text, level) {
  const sentences = text.split(/(?<=[.?!])\s+/).filter(s => s.length > 40); // clean
  let count;

  switch (level) {
    case 'low': count = 100; break;   // max 10 pages (assuming 10 sentences per page)
    case 'medium': count = 50; break; // max 5 pages
    case 'high': count = 10; break;   // max 1 page
    default: count = 30;
  }

  return sentences.slice(0, count).join(' ');
}

module.exports = {
  validateFileType,
  extractText,
  fakeSummary
};
