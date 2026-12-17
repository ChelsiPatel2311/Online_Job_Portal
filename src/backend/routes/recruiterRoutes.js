const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  createRecruiterProfile,
  getRecruiterProfile,
  getRecruiterDashboard,
  sendNotification,
  getCandidateListForJob,
  sendCampusNotification,
  getMyCampusNotifications,
  getRecruiterPlacementStats,
} = require('../controllers/recruiterController');

const router = express.Router();

// Protected routes
router.post('/profile',   authMiddleware, roleMiddleware(['recruiter']), createRecruiterProfile);
router.get('/profile',    authMiddleware, roleMiddleware(['recruiter']), getRecruiterProfile);
router.get('/dashboard',  authMiddleware, roleMiddleware(['recruiter']), getRecruiterDashboard);
// Coordinators reuse this to notify students from their own dashboard
router.post('/notification', authMiddleware, roleMiddleware(['recruiter', 'coordinator']), sendNotification);
router.get('/candidates/:jobId', authMiddleware, roleMiddleware(['recruiter']), getCandidateListForJob);

// Campus notification routes — named before parameterized
router.post('/campus-notifications',       authMiddleware, roleMiddleware(['recruiter']), sendCampusNotification);
router.get('/campus-notifications/mine',   authMiddleware, roleMiddleware(['recruiter']), getMyCampusNotifications);

// Placement stats — aggregate view across all posted jobs
router.get('/placement-stats', authMiddleware, roleMiddleware(['recruiter']), getRecruiterPlacementStats);

module.exports = router;
