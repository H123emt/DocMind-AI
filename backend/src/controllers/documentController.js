const fs = require('fs/promises');
const Document = require('../models/Document');
const DocumentChunk = require('../models/DocumentChunk');
const { getFileTypeFromExt } = require('../middleware/uploadMiddleware');
const { indexDocument } = require('../services/rag/ragService');
const {
  uploadDocumentToCloudinary,
  deleteDocumentFromCloudinary,
} = require('../config/cloudinary');

const safeUnlink = async (filePath) => {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error('Failed to remove file:', err.message);
    }
  }
};

const verifyFileSignature = async (filePath, fileType) => {
  if (fileType === 'txt') return true;
  const handle = await fs.open(filePath, 'r');
  try {
    const buffer = Buffer.alloc(5);
    const { bytesRead } = await handle.read(buffer, 0, 5, 0);
    if (fileType === 'pdf') {
      return bytesRead >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-';
    }
    if (fileType === 'docx') {
      return bytesRead >= 4 && buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;
    }
    return false;
  } finally {
    await handle.close();
  }
};

/**
 * POST /api/documents/upload
 */
const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      const err = new Error('Please attach a PDF, DOCX, or TXT file to upload.');
      err.statusCode = 400;
      return next(err);
    }

    const fileType = getFileTypeFromExt(req.file.originalname);
    if (!fileType) {
      await safeUnlink(req.file.path);
      const err = new Error('Unsupported file type. Only PDF, DOCX, and TXT files are allowed.');
      err.statusCode = 400;
      return next(err);
    }

    const isValidSignature = await verifyFileSignature(req.file.path, fileType);
    if (!isValidSignature) {
      await safeUnlink(req.file.path);
      const err = new Error(`Invalid ${fileType.toUpperCase()} file signature.`);
      err.statusCode = 400;
      return next(err);
    }

    // Prevent duplicate processing if the exact same file is currently processing
    const duplicateProcessing = await Document.findOne({
      userId: req.user._id,
      originalName: req.file.originalname,
      size: req.file.size,
      status: { $in: ['Uploaded', 'Processing'] },
    });

    if (duplicateProcessing) {
      await safeUnlink(req.file.path);
      const err = new Error('This document is already being processed.');
      err.statusCode = 409;
      return next(err);
    }

    let cloudInfo = null;
    try {
      cloudInfo = await uploadDocumentToCloudinary(req.file.path, req.file.originalname);
    } catch (cloudErr) {
      console.warn('Cloudinary upload skipped/failed:', cloudErr.message);
    }

    const doc = await Document.create({
      userId: req.user._id,
      originalName: req.file.originalname,
      storedFilename: req.file.filename,
      filePath: req.file.path,
      cloudinaryUrl: cloudInfo?.url || null,
      cloudinaryPublicId: cloudInfo?.publicId || null,
      mimeType: req.file.mimetype,
      fileType,
      size: req.file.size,
      status: 'Uploaded',
    });

    try {
      const indexedDoc = await indexDocument(doc);
      return res.status(201).json({
        success: true,
        message: 'Document uploaded and indexed successfully.',
        document: indexedDoc,
      });
    } catch (indexError) {
      // Document is saved with status='Failed' and errorMessage so the user can inspect or reprocess
      const failedDoc = await Document.findById(doc._id);
      return res.status(201).json({
        success: true,
        message: `Document uploaded, but indexing failed: ${indexError.message}`,
        document: failedDoc,
        indexingFailed: true,
      });
    }
  } catch (error) {
    if (req.file?.path) {
      await safeUnlink(req.file.path);
    }
    return next(error);
  }
};

/**
 * GET /api/documents
 */
const getDocuments = async (req, res, next) => {
  try {
    const documents = await Document.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select('-filePath -storedFilename');

    return res.status(200).json({
      success: true,
      documents,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/documents/:id
 */
const getDocumentById = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).select('-filePath -storedFilename');

    if (!document) {
      const err = new Error('Document not found.');
      err.statusCode = 404;
      return next(err);
    }

    return res.status(200).json({
      success: true,
      document,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/documents/:id/reprocess
 */
const reprocessDocument = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!document) {
      const err = new Error('Document not found.');
      err.statusCode = 404;
      return next(err);
    }

    if (document.status === 'Processing') {
      const err = new Error('Document is already being processed.');
      err.statusCode = 409;
      return next(err);
    }

    const updated = await indexDocument(document);
    return res.status(200).json({
      success: true,
      message: 'Document reprocessed and indexed successfully.',
      document: updated,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/documents/:id
 */
const deleteDocument = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!document) {
      const err = new Error('Document not found.');
      err.statusCode = 404;
      return next(err);
    }

    await DocumentChunk.deleteMany({
      documentId: document._id,
      userId: req.user._id,
    });

    await safeUnlink(document.filePath);
    await deleteDocumentFromCloudinary(document.cloudinaryPublicId);
    await Document.deleteOne({ _id: document._id, userId: req.user._id });

    return res.status(200).json({
      success: true,
      message: 'Document and all associated chunks deleted.',
      id: document._id,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  uploadDocument,
  getDocuments,
  getDocumentById,
  reprocessDocument,
  deleteDocument,
};
