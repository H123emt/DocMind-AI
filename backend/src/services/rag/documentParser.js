const fs = require('fs/promises');
const mammoth = require('mammoth');
const { PDFParse } = require('pdf-parse');

/**
 * Clean extracted text while preserving paragraph breaks.
 */
const normalizeText = (text) => {
  if (!text) return '';
  return text
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

/**
 * Extract text from PDF, DOCX, or TXT files, preserving page numbers when available.
 * @param {string} filePath
 * @param {'pdf'|'docx'|'txt'} fileType
 * @returns {Promise<{ pages: Array<{ pageNumber: number | null, text: string }>, pageCount: number | null }>}
 */
const extractDocumentPages = async (filePath, fileType) => {
  if (fileType === 'pdf') {
    const buffer = await fs.readFile(filePath);
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      const pages = (result.pages || [])
        .map((p) => ({
          pageNumber: p.num,
          text: normalizeText(p.text),
        }))
        .filter((p) => p.text.length > 0);

      if (pages.length === 0) {
        const err = new Error('The uploaded PDF appears to be empty or contains only scanned images without selectable text.');
        err.statusCode = 400;
        throw err;
      }

      return {
        pages,
        pageCount: result.total || pages.length,
      };
    } finally {
      if (typeof parser.destroy === 'function') {
        await parser.destroy().catch(() => {});
      }
    }
  }

  if (fileType === 'docx') {
    const result = await mammoth.extractRawText({ path: filePath });
    const text = normalizeText(result.value);
    if (!text) {
      const err = new Error('The uploaded DOCX file is empty or unreadable.');
      err.statusCode = 400;
      throw err;
    }
    return {
      pages: [{ pageNumber: null, text }],
      pageCount: null,
    };
  }

  if (fileType === 'txt') {
    const raw = await fs.readFile(filePath, 'utf8');
    const text = normalizeText(raw);
    if (!text) {
      const err = new Error('The uploaded TXT file is empty.');
      err.statusCode = 400;
      throw err;
    }
    return {
      pages: [{ pageNumber: null, text }],
      pageCount: null,
    };
  }

  const err = new Error(`Unsupported file type: ${fileType}`);
  err.statusCode = 400;
  throw err;
};

module.exports = { extractDocumentPages };
