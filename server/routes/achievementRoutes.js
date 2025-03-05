const express = require('express');
const router = express.Router();
const {
  getAchievements,
  getUserAchievements,
  updateAchievementProgress,
  getAchievementStats
} = require('../controllers/achievementController');
const { protect } = require('../middleware/authMiddleware');

// Public routes
router.get('/', getAchievements);

// Protected routes
router.get('/user', protect, getUserAchievements);
router.put('/progress', protect, updateAchievementProgress);
router.get('/stats', protect, getAchievementStats);

module.exports = router; 