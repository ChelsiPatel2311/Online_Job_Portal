const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  aiShortlistCandidates,
  generateAiQuestions,
  scheduleInterview,
  rescheduleInterview,
  cancelInterview,
  updateInterviewStatus,
  getCandidateInterviews,
  getRecruiterInterviews,
  getCoordinatorInterviews,
  getAllInterviews,
  getInterviewById,
} = require('../controllers/interviewController');

const router = express.Router();

const CANDIDATES = ['student', 'jobseeker'];
const MANAGERS   = ['recruiter', 'admin'];

// ── AI assistance (recruiter only, scoped to their own jobs) ─────────────────
router.post('/ai/shortlist', authMiddleware, roleMiddleware(MANAGERS), aiShortlistCandidates);
router.post('/ai/questions', authMiddleware, roleMiddleware(MANAGERS), generateAiQuestions);

// ── Named routes MUST come before parameterized routes ────────────────────────
router.get('/candidate/interviews',   authMiddleware, roleMiddleware(CANDIDATES), getCandidateInterviews);
router.get('/recruiter/interviews',   authMiddleware, roleMiddleware(['recruiter']), getRecruiterInterviews);
router.get('/coordinator/interviews', authMiddleware, roleMiddleware(['coordinator']), getCoordinatorInterviews);

// ── General routes ────────────────────────────────────────────────────────────
router.post('/', authMiddleware, roleMiddleware(MANAGERS), scheduleInterview);
router.get('/',  authMiddleware, roleMiddleware(['admin']), getAllInterviews);
router.get('/:interviewId', authMiddleware, getInterviewById);

router.put('/:interviewId/status',     authMiddleware, roleMiddleware(MANAGERS), updateInterviewStatus);
router.put('/:interviewId/reschedule', authMiddleware, roleMiddleware(MANAGERS), rescheduleInterview);
router.put('/:interviewId/cancel',     authMiddleware, roleMiddleware(MANAGERS), cancelInterview);
// Kept for clients that cancel via DELETE
router.delete('/:interviewId',         authMiddleware, roleMiddleware(MANAGERS), cancelInterview);

module.exports = router;
