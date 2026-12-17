const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { resumeUpload } = require('../middleware/uploadMiddleware');
const {
  getMyProfile,
  createJobseekerProfile,
  getJobseekerProfile,
  createStudentProfile,
  getStudentProfile,
  uploadResume,
  updateProfilePhoto,
} = require('../controllers/profileController');

const router = express.Router();

// ── Unified profile endpoint (works for both jobseeker and student) ───────────
router.get('/me', authMiddleware, getMyProfile);

// ── Jobseeker Profile ─────────────────────────────────────────────────────────
router.post('/jobseeker', authMiddleware, roleMiddleware(['jobseeker']), createJobseekerProfile);
router.get('/jobseeker',  authMiddleware, roleMiddleware(['jobseeker']), getJobseekerProfile);

// ── Student Profile ───────────────────────────────────────────────────────────
router.post('/student', authMiddleware, roleMiddleware(['student']), createStudentProfile);
router.get('/student',  authMiddleware, roleMiddleware(['student']), getStudentProfile);

// ── Resume & Photo upload (any authenticated user) ────────────────────────────
router.post('/resume', authMiddleware, resumeUpload.single('resume'), uploadResume);
router.put('/photo',   authMiddleware, resumeUpload.single('profilePhoto'), updateProfilePhoto);

module.exports = router;
