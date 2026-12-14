const express = require('express');
const {
  getDashboardStats,
  createConversation,
  getConversations,
  getConversationById,
  renameConversation,
  deleteConversation,
  sendMessage,
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/dashboard', getDashboardStats);
router.post('/conversations', createConversation);
router.get('/conversations', getConversations);
router.get('/conversations/:id', getConversationById);
router.patch('/conversations/:id', renameConversation);
router.delete('/conversations/:id', deleteConversation);
router.post('/conversations/:id/messages', sendMessage);

module.exports = router;
