const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({ text: { type: String, required: true } }, { _id: false });

const questionSchema = new mongoose.Schema(
  {
    question:      { type: String, required: true },
    options:       { type: [optionSchema], required: true, validate: v => v.length >= 2 },
    correctAnswer: { type: Number, required: true },   // 0-based index into options[]
    explanation:   { type: String, default: '' },
  },
  { _id: false }
);

const quizSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Quiz title is required'] },
    materialId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LearningMaterial',
      default: null,
    },
    category:    { type: String, required: [true, 'Category is required'] },
    difficulty:  { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    description: { type: String, default: '' },
    timeLimit:   { type: Number, default: 10 },   // minutes; 0 = no limit
    questions:   { type: [questionSchema], default: [] },
    isActive:    { type: Boolean, default: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Quiz', quizSchema);
