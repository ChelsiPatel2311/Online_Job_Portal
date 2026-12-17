const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { resumeUpload } = require('../middleware/uploadMiddleware');
const {
  createApplication,
  getAllApplications,
  getApplicationById,
  updateApplicationStatus,
  getApplicantApplications,
  getJobApplications,
  deleteApplication,
} = require('../controllers/applicationController');

const router = express.Router();

// Static-path routes MUST be declared before :param routes to avoid Express shadowing them
router.get('/', authMiddleware, roleMiddleware(['admin']), getAllApplications);
router.get('/applicant/applications', authMiddleware, getApplicantApplications);  // ← before /:applicationId
router.get('/job/:jobId', authMiddleware, getJobApplications);

// Param routes
router.get('/:applicationId', authMiddleware, getApplicationById);
router.post('/', authMiddleware, resumeUpload.single('resume'), createApplication);
router.put('/:applicationId/status', authMiddleware, updateApplicationStatus);
router.delete('/:applicationId', authMiddleware, deleteApplication);

module.exports = router;
