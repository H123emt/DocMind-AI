const express = require('express');
const {
  uploadDocument,
  getDocuments,
  getDocumentById,
  reprocessDocument,
  deleteDocument,
} = require('../controllers/documentController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.post('/upload', upload.single('file'), uploadDocument);
router.get('/', getDocuments);
router.get('/:id', getDocumentById);
router.post('/:id/reprocess', reprocessDocument);
router.delete('/:id', deleteDocument);

module.exports = router;
