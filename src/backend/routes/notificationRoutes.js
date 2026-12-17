const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  getUserNotifications,
  getCampusNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getUnreadNotificationCount,
} = require('../controllers/notificationController');

const router = express.Router();

// ── Named/static routes FIRST (before parameterized) ──────────────────────────
router.get('/',                    authMiddleware, getUserNotifications);
router.get('/campus',              authMiddleware, getCampusNotifications);
router.put('/read-all',            authMiddleware, markAllNotificationsAsRead);
router.get('/unread/count',        authMiddleware, getUnreadNotificationCount);

// ── Parameterized routes LAST ─────────────────────────────────────────────────
router.put('/:notificationId/read', authMiddleware, markNotificationAsRead);

module.exports = router;
