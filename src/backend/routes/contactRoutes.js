const express = require('express');
const {
  createContactMessage,
  getAllContactMessages,
  markAsReplied,
} = require('../controllers/contactController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// Public routes
router.post('/', createContactMessage);

// Protected routes for admin
router.get('/', authMiddleware, roleMiddleware(['admin']), getAllContactMessages);
router.put('/:messageId/reply', authMiddleware, roleMiddleware(['admin']), markAsReplied);

module.exports = router;
