const Quiz         = require('../models/Quiz');
const QuizAttempt  = require('../models/QuizAttempt');
const sendResponse = require('../utils/responseHandler');

const { generateAIQuiz } = require('../services/aiQuizService');
const { normalizeQuestions, mapCategory } = require('../services/localQuizBank');

const MAX_QUIZ_QUESTIONS = 50;

const sanitizeQuizQuestions = (questions) =>
  normalizeQuestions(questions).slice(0, MAX_QUIZ_QUESTIONS);

// ─── ADMIN: Create quiz ───────────────────────────────────────────────────────
const createQuiz = async (req, res) => {
  try {
    const createdBy = req.user.userId;
    const { title, materialId, category, difficulty, description, timeLimit, questions } = req.body;

    const cleanQuestions = sanitizeQuizQuestions(questions);
    if (!cleanQuestions.length) {
      return sendResponse(res, 400, false, 'At least one valid question is required (maximum 50)');
    }

    const quiz = new Quiz({
      title, materialId: materialId || null,
      category, difficulty, description,
      timeLimit: timeLimit || 10,
      questions: cleanQuestions,
      createdBy,
      isActive: true,
    });

    await quiz.save();
    sendResponse(res, 201, true, 'Quiz created successfully', quiz);
  } catch (err) {
    console.error(err);
    sendResponse(res, 500, false, err.message);
  }
};

// ─── ADMIN: Update quiz ───────────────────────────────────────────────────────
const updateQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;
    const { title, materialId, category, difficulty, description, timeLimit, questions, isActive } = req.body;

    const quiz = await Quiz.findById(quizId);
    if (!quiz) return sendResponse(res, 404, false, 'Quiz not found');

    if (title       !== undefined) quiz.title       = title;
    if (materialId  !== undefined) quiz.materialId  = materialId || null;
    if (category    !== undefined) quiz.category    = category;
    if (difficulty  !== undefined) quiz.difficulty  = difficulty;
    if (description !== undefined) quiz.description = description;
    if (timeLimit   !== undefined) quiz.timeLimit   = timeLimit;
    if (questions   !== undefined) {
      const cleanQuestions = sanitizeQuizQuestions(questions);
      if (!cleanQuestions.length) {
        return sendResponse(res, 400, false, 'At least one valid question is required (maximum 50)');
      }
      quiz.questions = cleanQuestions;
    }
    if (isActive    !== undefined) quiz.isActive    = isActive;

    await quiz.save();
    sendResponse(res, 200, true, 'Quiz updated successfully', quiz);
  } catch (err) {
    console.error(err);
    sendResponse(res, 500, false, err.message);
  }
};

// ─── ADMIN: Delete quiz ───────────────────────────────────────────────────────
const deleteQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;
    const quiz = await Quiz.findById(quizId);
    if (!quiz) return sendResponse(res, 404, false, 'Quiz not found');
    await Quiz.findByIdAndDelete(quizId);
    sendResponse(res, 200, true, 'Quiz deleted successfully');
  } catch (err) {
    console.error(err);
    sendResponse(res, 500, false, err.message);
  }
};

// ─── ADMIN: Get all quizzes ───────────────────────────────────────────────────
const getAllQuizzesAdmin = async (req, res) => {
  try {
    const quizzes = await Quiz.find()
      .populate('materialId', 'title category')
      .populate('createdBy',  'fullName email')
      .sort({ createdAt: -1 });
    sendResponse(res, 200, true, 'Quizzes retrieved', quizzes);
  } catch (err) {
    sendResponse(res, 500, false, err.message);
  }
};

// ─── PUBLIC: Get active quizzes (optionally by materialId or category) ────────
// Questions are returned WITHOUT correctAnswer/explanation to prevent cheating
const getQuizzes = async (req, res) => {
  try {
    const { materialId, category } = req.query;
    const filter = { isActive: true };
    if (materialId) filter.materialId = materialId;
    if (category)   filter.category   = category;

    const quizzes = await Quiz.find(filter)
      .select('-questions.correctAnswer -questions.explanation')
      .populate('materialId', 'title category')
      .sort({ createdAt: -1 });

    sendResponse(res, 200, true, 'Quizzes retrieved', quizzes);
  } catch (err) {
    sendResponse(res, 500, false, err.message);
  }
};

// ─── PUBLIC: Get single quiz for taking (no answers exposed) ─────────────────
const getQuizById = async (req, res) => {
  try {
    const { quizId } = req.params;
    const quiz = await Quiz.findById(quizId)
      .select('-questions.correctAnswer -questions.explanation')
      .populate('materialId', 'title category');
    if (!quiz || !quiz.isActive) return sendResponse(res, 404, false, 'Quiz not found');
    sendResponse(res, 200, true, 'Quiz retrieved', quiz);
  } catch (err) {
    sendResponse(res, 500, false, err.message);
  }
};

// ─── USER: Submit quiz attempt ────────────────────────────────────────────────
const submitQuiz = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { quizId } = req.params;
    const { answers, timeTaken } = req.body;   // answers: [{questionIndex, selectedOption}]

    // Fetch full quiz WITH correct answers (server-side grading)
    const quiz = await Quiz.findById(quizId);
    if (!quiz || !quiz.isActive) return sendResponse(res, 404, false, 'Quiz not found');

    if (!Array.isArray(answers)) return sendResponse(res, 400, false, 'Answers array required');

    const totalQuestions = quiz.questions.length;
    let score = 0;

    const gradedAnswers = quiz.questions.map((q, idx) => {
      const ans = answers.find(a => a.questionIndex === idx);
      const selectedOption = ans?.selectedOption ?? -1;
      const isCorrect = selectedOption !== -1 && selectedOption === q.correctAnswer;
      if (isCorrect) score++;
      return { questionIndex: idx, selectedOption, isCorrect };
    });

    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const passed     = percentage >= 60;

    const attempt = await QuizAttempt.create({
      userId,
      quizId,
      materialId:     quiz.materialId || null,
      answers:        gradedAnswers,
      score,
      totalQuestions,
      percentage,
      timeTaken:      timeTaken || 0,
      passed,
      completedAt:    new Date(),
    });

    // Return full quiz with correct answers + explanations for the result screen
    const fullQuiz = await Quiz.findById(quizId).populate('materialId', 'title category');

    sendResponse(res, 201, true, 'Quiz submitted', {
      attempt,
      score,
      totalQuestions,
      percentage,
      passed,
      questions: fullQuiz.questions,   // includes correctAnswer + explanation
      gradedAnswers,
    });
  } catch (err) {
    console.error(err);
    sendResponse(res, 500, false, err.message);
  }
};

// ─── USER: My quiz attempts ───────────────────────────────────────────────────
const getMyAttempts = async (req, res) => {
  try {
    const userId = req.user.userId;
    const attempts = await QuizAttempt.find({ userId })
      .populate('quizId',     'title category difficulty timeLimit')
      .populate('materialId', 'title category')
      .sort({ completedAt: -1 });
    sendResponse(res, 200, true, 'Attempts retrieved', attempts);
  } catch (err) {
    sendResponse(res, 500, false, err.message);
  }
};

// ─── ADMIN: Quiz attempt stats ────────────────────────────────────────────────
const getQuizStats = async (req, res) => {
  try {
    const { quizId } = req.params;
    const attempts = await QuizAttempt.find({ quizId })
      .populate('userId', 'fullName email')
      .sort({ completedAt: -1 });

    const total   = attempts.length;
    const passed  = attempts.filter(a => a.passed).length;
    const avgPct  = total > 0
      ? Math.round(attempts.reduce((s, a) => s + a.percentage, 0) / total)
      : 0;

    sendResponse(res, 200, true, 'Quiz stats retrieved', { total, passed, failed: total - passed, avgPct, attempts });
  } catch (err) {
    sendResponse(res, 500, false, err.message);
  }
};

//Genrate AI Quize
const generateQuiz = async (req, res) => {
  try {
    const {
      subject,
      difficulty,
      timeLimit,
      numberOfQuestions,
    } = req.body;

    // Validate subject
    if (!subject || !subject.trim()) {
      return sendResponse(
        res,
        400,
        false,
        'Subject is required'
      );
    }

    // Validate difficulty
    const allowedDifficulties = [
      'beginner',
      'intermediate',
      'advanced',
    ];

    if (!allowedDifficulties.includes(difficulty)) {
      return sendResponse(
        res,
        400,
        false,
        'Invalid difficulty'
      );
    }

    // Validate number of questions
    const questionCount = Number(numberOfQuestions);

    if (
      !Number.isInteger(questionCount) ||
      questionCount < 1 ||
      questionCount > 50
    ) {
      return sendResponse(
        res,
        400,
        false,
        'Number of questions must be between 1 and 50'
      );
    }

    // Validate time
    const quizTime = Number(timeLimit);

    if (
      !Number.isFinite(quizTime) ||
      quizTime < 0 ||
      quizTime > 180
    ) {
      return sendResponse(
        res,
        400,
        false,
        'Time limit must be between 0 and 180 minutes'
      );
    }

    console.log(
      `Generating AI quiz: ${subject} | ${difficulty} | ${questionCount} questions`
    );

    const generatedQuiz = await generateAIQuiz({
      subject: subject.trim(),
      difficulty,
      timeLimit: quizTime,
      numberOfQuestions: questionCount,
    });

    // Do NOT save to MongoDB here.
    // Admin will preview the generated quiz first.
    sendResponse(
      res,
      200,
      true,
      'Quiz generated successfully',
      {
        title: generatedQuiz.title,
        description: generatedQuiz.description,
        category: mapCategory(subject.trim(), 'Interview'),
        difficulty,
        timeLimit: quizTime,
        questions: sanitizeQuizQuestions(generatedQuiz.questions),
      }
    );

  } catch (err) {
    console.error('AI quiz generation error:', err);

    sendResponse(
      res,
      500,
      false,
      err.message || 'Failed to generate quiz'
    );
  }
};

module.exports = {
  createQuiz,
  updateQuiz,
  deleteQuiz,
  getAllQuizzesAdmin,
  getQuizzes,
  getQuizById,
  submitQuiz,
  getMyAttempts,
  getQuizStats,
  generateQuiz,
};