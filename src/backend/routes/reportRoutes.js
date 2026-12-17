const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  generateApplicationReport,
  generateJobReport,
  generateUserReport,
  generatePlacementReport,
  downloadReportPdf,
} = require('../controllers/reportController');

const router = express.Router();

// Admin-only report routes
router.get('/applications', authMiddleware, roleMiddleware(['admin']), generateApplicationReport);
router.get('/jobs',         authMiddleware, roleMiddleware(['admin']), generateJobReport);
router.get('/users',        authMiddleware, roleMiddleware(['admin']), generateUserReport);
router.get('/placement',    authMiddleware, roleMiddleware(['admin']), generatePlacementReport);

// Structured PDF export (admin only) — ?type=placement|applications|jobs|users
router.get('/pdf',          authMiddleware, roleMiddleware(['admin']), downloadReportPdf);

module.exports = router;
