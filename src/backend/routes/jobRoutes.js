const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  createJob,
  getAllJobs,
  getJobById,
  updateJob,
  deleteJob,
  getRecruiterJobs,
  renewJob,
} = require('../controllers/jobController');

const router = express.Router();

// Public routes
router.get('/', getAllJobs);
router.get('/:jobId', getJobById);

// Protected routes
router.post('/', authMiddleware, roleMiddleware(['recruiter']), createJob);
router.put('/:jobId', authMiddleware, roleMiddleware(['recruiter']), updateJob);
router.delete('/:jobId', authMiddleware, roleMiddleware(['recruiter']), deleteJob);
router.get('/recruiter/jobs', authMiddleware, roleMiddleware(['recruiter']), getRecruiterJobs);

// Renew an expired job (deadline passed, vacancy not fully filled) with a new
// application deadline — the flow the expiry-reminder email points to.
router.post('/:jobId/renew', authMiddleware, roleMiddleware(['recruiter']), renewJob);

module.exports = router;
