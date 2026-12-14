const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const ALLOWED_TYPES = {
  '.pdf': {
    fileType: 'pdf',
    mimes: ['application/pdf'],
  },
  '.docx': {
    fileType: 'docx',
    mimes: [
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/octet-stream', // Some browsers send generic octet-stream for docx
    ],
  },
  '.txt': {
    fileType: 'txt',
    mimes: ['text/plain'],
  },
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const allowed = ALLOWED_TYPES[ext];

  if (!allowed || !allowed.mimes.includes(file.mimetype)) {
    const err = new Error('Unsupported file type. Only PDF, DOCX, and TXT files are allowed.');
    err.statusCode = 400;
    return cb(err, false);
  }

  return cb(null, true);
};

const maxFileSizeMb = Number(process.env.MAX_FILE_SIZE_MB) || 10;

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: maxFileSizeMb * 1024 * 1024,
    files: 1,
  },
});

const getFileTypeFromExt = (filename) => {
  const ext = path.extname(filename).toLowerCase();
  return ALLOWED_TYPES[ext]?.fileType || null;
};

module.exports = { upload, uploadsDir, getFileTypeFromExt };
