// Part 3 - Backend Controllers & REST API Routes
const express = require('express');
const router = express.Router();
const {
  getConversations,
  getMessages,
  sendMessage,
  markMessagesRead,
} = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/conversations', getConversations);
router.get('/', getMessages);
router.post('/', sendMessage);
router.patch('/read', markMessagesRead);

module.exports = router;
