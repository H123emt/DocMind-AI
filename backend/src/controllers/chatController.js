const mongoose = require('mongoose');
const Conversation = require('../models/Conversation');
const Document = require('../models/Document');
const { answerQuestion } = require('../services/rag/ragService');

/**
 * GET /api/chat/dashboard
 * Real MongoDB statistics for the authenticated user's dashboard.
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      totalDocuments,
      indexedDocuments,
      processingDocuments,
      failedDocuments,
      recentDocuments,
      recentConversations,
      questionAgg,
    ] = await Promise.all([
      Document.countDocuments({ userId }),
      Document.countDocuments({ userId, status: 'Indexed' }),
      Document.countDocuments({ userId, status: { $in: ['Uploaded', 'Processing'] } }),
      Document.countDocuments({ userId, status: 'Failed' }),
      Document.find({ userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('originalName fileType size status chunkCount createdAt'),
      Conversation.find({ userId })
        .sort({ updatedAt: -1 })
        .limit(5)
        .select('title updatedAt messages'),
      Conversation.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },
        { $unwind: '$messages' },
        { $match: { 'messages.role': 'user' } },
        { $count: 'totalQuestions' },
      ]),
    ]);

    const totalQuestions = questionAgg[0]?.totalQuestions || 0;

    const formattedRecentConversations = recentConversations.map((conv) => ({
      _id: conv._id,
      title: conv.title,
      messageCount: conv.messages.length,
      updatedAt: conv.updatedAt,
    }));

    return res.status(200).json({
      success: true,
      stats: {
        totalDocuments,
        indexedDocuments,
        processingDocuments,
        failedDocuments,
        totalQuestions,
      },
      recentDocuments,
      recentConversations: formattedRecentConversations,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/chat/conversations
 */
const createConversation = async (req, res, next) => {
  try {
    const { title, documentIds } = req.body;

    let validatedDocIds = [];
    if (Array.isArray(documentIds) && documentIds.length > 0) {
      const ownedDocs = await Document.find({
        _id: { $in: documentIds },
        userId: req.user._id,
      }).select('_id');
      validatedDocIds = ownedDocs.map((d) => d._id);
    }

    const conversation = await Conversation.create({
      userId: req.user._id,
      title: title?.trim() || 'New Conversation',
      documentIds: validatedDocIds,
      messages: [],
    });

    return res.status(201).json({
      success: true,
      conversation,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/chat/conversations
 */
const getConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({ userId: req.user._id })
      .sort({ updatedAt: -1 })
      .select('title documentIds createdAt updatedAt');

    return res.status(200).json({
      success: true,
      conversations,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/chat/conversations/:id
 */
const getConversationById = async (req, res, next) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!conversation) {
      const err = new Error('Conversation not found.');
      err.statusCode = 404;
      return next(err);
    }

    return res.status(200).json({
      success: true,
      conversation,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/chat/conversations/:id
 */
const renameConversation = async (req, res, next) => {
  try {
    const { title } = req.body;
    if (!title || !title.trim()) {
      const err = new Error('Conversation title is required.');
      err.statusCode = 400;
      return next(err);
    }

    const conversation = await Conversation.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { title: title.trim() },
      { new: true, runValidators: true }
    );

    if (!conversation) {
      const err = new Error('Conversation not found.');
      err.statusCode = 404;
      return next(err);
    }

    return res.status(200).json({
      success: true,
      conversation,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/chat/conversations/:id
 */
const deleteConversation = async (req, res, next) => {
  try {
    const deleted = await Conversation.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!deleted) {
      const err = new Error('Conversation not found.');
      err.statusCode = 404;
      return next(err);
    }

    return res.status(200).json({
      success: true,
      message: 'Conversation deleted.',
      id: deleted._id,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/chat/conversations/:id/messages
 */
const sendMessage = async (req, res, next) => {
  try {
    const { question, documentIds } = req.body;

    if (!question || !question.trim()) {
      const err = new Error('Question cannot be empty.');
      err.statusCode = 400;
      return next(err);
    }

    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!conversation) {
      const err = new Error('Conversation not found.');
      err.statusCode = 404;
      return next(err);
    }

    // Validate selected documentIds belong to the authenticated user
    let targetDocIds = conversation.documentIds || [];
    if (Array.isArray(documentIds)) {
      if (documentIds.length > 0) {
        const ownedDocs = await Document.find({
          _id: { $in: documentIds },
          userId: req.user._id,
        }).select('_id');
        targetDocIds = ownedDocs.map((d) => d._id);
      } else {
        targetDocIds = [];
      }
      conversation.documentIds = targetDocIds;
    }

    const trimmedQuestion = question.trim();

    const { answer, sources } = await answerQuestion({
      userId: req.user._id,
      question: trimmedQuestion,
      documentIds: targetDocIds,
      conversationHistory: conversation.messages,
    });

    // Auto-title conversation from first question if still default
    if (conversation.messages.length === 0 && conversation.title === 'New Conversation') {
      conversation.title =
        trimmedQuestion.length > 60 ? `${trimmedQuestion.slice(0, 60)}...` : trimmedQuestion;
    }

    const userMessage = {
      role: 'user',
      content: trimmedQuestion,
      sources: [],
    };

    const assistantMessage = {
      role: 'assistant',
      content: answer,
      sources,
    };

    conversation.messages.push(userMessage, assistantMessage);
    await conversation.save();

    const savedUserMsg = conversation.messages[conversation.messages.length - 2];
    const savedAssistantMsg = conversation.messages[conversation.messages.length - 1];

    return res.status(201).json({
      success: true,
      conversationId: conversation._id,
      title: conversation.title,
      userMessage: savedUserMsg,
      assistantMessage: savedAssistantMsg,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getDashboardStats,
  createConversation,
  getConversations,
  getConversationById,
  renameConversation,
  deleteConversation,
  sendMessage,
};
