const express          = require('express');
const authMiddleware   = require('../middleware/authMiddleware');
const roleMiddleware   = require('../middleware/roleMiddleware');
const { getRecommendations } = require('../controllers/jobMatchingController');

const router = express.Router();

// Only students and jobseekers get recommendations
router.get(
  '/recommendations',
  authMiddleware,
  roleMiddleware(['student', 'jobseeker']),
  getRecommendations
);

module.exports = router;
