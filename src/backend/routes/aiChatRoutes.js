const express = require('express');
const optionalAuthMiddleware = require('../middleware/optionalAuthMiddleware');
const authMiddleware = require('../middleware/authMiddleware');
const rateLimit = require('../middleware/rateLimitMiddleware');
const {
  sendMessage,
  sendMessageStream,
  listConversations,
  createConversation,
  getConversation,
  renameConversation,
  deleteConversation,
  getHistory,
  clearHistory,
  getStatus,
} = require('../controllers/aiChatController');

const router = express.Router();

// AI-generation endpoints are rate limited (fixed window, per user or IP).
const aiLimit = rateLimit({ windowMs: 60_000, max: 20 });
const readLimit = rateLimit({ windowMs: 60_000, max: 120 });

// ── Public/optional-auth routes (guests get general career guidance) ─────────
router.get('/status',  getStatus);
router.post('/message',        aiLimit, optionalAuthMiddleware, sendMessage);
router.post('/message/stream', aiLimit, optionalAuthMiddleware, sendMessageStream); // ChatGPT-style SSE

// ── Conversation history (signed-in users, always scoped to their own userId) ─
router.get('/conversations',             authMiddleware, readLimit, listConversations);
router.post('/conversations',            authMiddleware, createConversation);
router.get('/conversations/:conversationId',    authMiddleware, getConversation);
router.put('/conversations/:conversationId',    authMiddleware, renameConversation);
router.delete('/conversations/:conversationId', authMiddleware, deleteConversation);

// Legacy single-history endpoints (kept for older clients)
router.get('/history',    authMiddleware, getHistory);
router.delete('/history', authMiddleware, clearHistory);

module.exports = router;
