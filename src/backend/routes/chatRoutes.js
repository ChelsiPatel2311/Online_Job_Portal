const express        = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  getConversations,
  getOrCreateConversation,
  getMessages,
  sendMessage,
  markRead,
  getRecruiters,
  getCandidates,
} = require('../controllers/chatController');

const router = express.Router();

// All chat routes require authentication
router.use(authMiddleware);

// User lookup
router.get('/users/recruiters',  getRecruiters);   // for students/jobseekers
router.get('/users/candidates',  getCandidates);   // for recruiters

// Conversations
router.get('/conversations',     getConversations);
router.post('/conversations',    getOrCreateConversation);

// Messages inside a conversation
router.get('/conversations/:convId/messages',  getMessages);
router.post('/conversations/:convId/messages', sendMessage);
router.put('/conversations/:convId/read',      markRead);

module.exports = router;
