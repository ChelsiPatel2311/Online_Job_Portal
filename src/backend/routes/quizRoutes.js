const express = require('express');
const auth    = require('../middleware/authMiddleware');
const role    = require('../middleware/roleMiddleware');
const {
  createQuiz, updateQuiz, deleteQuiz, getAllQuizzesAdmin,
  getQuizzes, getQuizById, submitQuiz, getMyAttempts, getQuizStats,
  generateQuiz,
} = require('../controllers/quizController');

const router = express.Router();

// ── Static paths MUST come before /:quizId param routes ──────────────────────

// Public list
router.get('/',     getQuizzes);   // ?materialId= or ?category=
router.get('/list', getQuizzes);   // alias

// Admin-only static paths
router.get('/admin/all',           auth, role(['admin']), getAllQuizzesAdmin);
router.get('/admin/stats/:quizId', auth, role(['admin']), getQuizStats);
router.post('/generate',           auth, role(['admin']), generateQuiz);   // AI quiz generator
router.post('/',                   auth, role(['admin']), createQuiz);

// Authenticated user static path
router.get('/my/attempts', auth, getMyAttempts);

// ── Param routes (after all static paths) ────────────────────────────────────
router.get('/:quizId',             getQuizById);               // public (no answers)
router.post('/:quizId/submit',     auth, submitQuiz);          // submit attempt
router.put('/:quizId',             auth, role(['admin']), updateQuiz);
router.delete('/:quizId',          auth, role(['admin']), deleteQuiz);

module.exports = router;
