const express = require('express');
const router = express.Router();
const {
  createQuiz,
  getQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  submitQuiz,
  getMyQuizzes,
  publishQuiz,
} = require('../controllers/quizController');
const { protect, admin } = require('../middleware/authMiddleware');

// Public routes
router.get('/', getQuizzes);
router.get('/:id', getQuizById);

// Protected routes
router.post('/', protect, createQuiz);
router.put('/:id', protect, updateQuiz);
router.delete('/:id', protect, deleteQuiz);
router.post('/:id/submit', protect, submitQuiz);
router.get('/user/my-quizzes', protect, getMyQuizzes);
router.put('/:id/publish', protect, publishQuiz);

module.exports = router; 