const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema(
  {
    questionIndex: { type: Number, required: true },
    selectedOption: { type: Number, default: -1 },   // -1 = skipped
    isCorrect:      { type: Boolean, default: false },
  },
  { _id: false }
);

const quizAttemptSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    materialId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LearningMaterial',
      default: null,
    },
    answers:        { type: [answerSchema], default: [] },
    score:          { type: Number, default: 0 },          // correct answers count
    totalQuestions: { type: Number, required: true },
    percentage:     { type: Number, default: 0 },          // 0–100
    timeTaken:      { type: Number, default: 0 },          // seconds
    passed:         { type: Boolean, default: false },     // >= 60% to pass
    completedAt:    { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);
