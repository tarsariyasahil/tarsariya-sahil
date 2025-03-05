const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getQuizLeaderboard,
  getUserLeaderboardHistory
} = require('../controllers/leaderboardController');

// Public route to get quiz leaderboard
router.get('/:quizId', getQuizLeaderboard);

// Private route to get user's leaderboard history
router.get('/user/history', protect, getUserLeaderboardHistory);

module.exports = router; 