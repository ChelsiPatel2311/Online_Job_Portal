const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  createAnnouncement,
  getAllAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement,
} = require('../controllers/announcementController');

const router = express.Router();

// Public routes
router.get('/', getAllAnnouncements);
router.get('/:announcementId', getAnnouncementById);

// Protected routes
router.post('/', authMiddleware, roleMiddleware(['admin']), createAnnouncement);
router.put('/:announcementId', authMiddleware, roleMiddleware(['admin']), updateAnnouncement);
router.delete('/:announcementId', authMiddleware, roleMiddleware(['admin']), deleteAnnouncement);

module.exports = router;
