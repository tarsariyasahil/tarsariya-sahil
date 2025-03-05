const mongoose = require('mongoose');

const quizScoreSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: [true, 'User ID is required'],
    ref: 'User',
    index: true
  },
  quiz: {
    type: mongoose.Schema.Types.ObjectId,
    required: [true, 'Quiz ID is required'],
    ref: 'Quiz',
    index: true
  },
  score: {
    type: Number,
    required: [true, 'Score is required'],
    min: [0, 'Score cannot be negative']
  },
  percentageScore: {
    type: Number,
    required: [true, 'Percentage score is required'],
    min: [0, 'Percentage score cannot be negative'],
    max: [100, 'Percentage score cannot exceed 100']
  },
  correctAnswers: {
    type: Number,
    required: [true, 'Number of correct answers is required'],
    min: [0, 'Number of correct answers cannot be negative']
  },
  totalQuestions: {
    type: Number,
    required: [true, 'Total number of questions is required'],
    min: [1, 'Total questions must be at least 1']
  },
  timeTaken: {
    type: Number,
    required: [true, 'Time taken is required'],
    min: [0, 'Time taken cannot be negative']
  },
  date: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Compound index for efficient leaderboard queries
quizScoreSchema.index({ quiz: 1, percentageScore: -1, timeTaken: 1 });

// Index for user's quiz history
quizScoreSchema.index({ user: 1, date: -1 });

const QuizScore = mongoose.model('QuizScore', quizScoreSchema);

module.exports = QuizScore; 