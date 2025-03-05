const Achievement = require('../models/achievementModel');
const UserAchievement = require('../models/userAchievementModel');
const asyncHandler = require('express-async-handler');

// @desc    Get all achievements
// @route   GET /api/achievements
// @access  Public
exports.getAchievements = asyncHandler(async (req, res) => {
  try {
    // Ensure achievements are initialized
    await Achievement.initializeAchievements();
    
    const achievements = await Achievement.find({});
    if (!achievements) {
      res.status(404);
      throw new Error('No achievements found');
    }
    res.json(achievements);
  } catch (error) {
    res.status(500);
    throw new Error('Error fetching achievements: ' + error.message);
  }
});

// @desc    Get user's achievements
// @route   GET /api/achievements/user
// @access  Private
exports.getUserAchievements = asyncHandler(async (req, res) => {
  try {
    // First, ensure achievements are initialized
    await Achievement.initializeAchievements();
    
    // Get all achievements
    const achievements = await Achievement.find({});
    if (!achievements) {
      res.status(404);
      throw new Error('No achievements found');
    }
    
    // Get or create user achievements
    const userAchievements = await UserAchievement.find({ user: req.user._id })
      .populate('achievement')
      .sort('-completedAt -createdAt');
    
    // If no achievements exist for user, create them
    if (userAchievements.length === 0) {
      const newUserAchievements = await Promise.all(
        achievements.map(achievement => 
          UserAchievement.create({
            user: req.user._id,
            achievement: achievement._id,
            progress: 0,
            completed: false
          })
        )
      );
      return res.json(newUserAchievements);
    }
    
    res.json(userAchievements);
  } catch (error) {
    res.status(500);
    throw new Error('Error fetching user achievements: ' + error.message);
  }
});

// @desc    Update achievement progress
// @route   PUT /api/achievements/progress
// @access  Private
exports.updateAchievementProgress = asyncHandler(async (req, res) => {
  try {
    const { achievementId, progress } = req.body;

    if (!achievementId || progress === undefined) {
      res.status(400);
      throw new Error('Achievement ID and progress are required');
    }

    // Get achievement requirements
    const achievement = await Achievement.findById(achievementId);
    if (!achievement) {
      res.status(404);
      throw new Error('Achievement not found');
    }

    // Find or create user achievement
    let userAchievement = await UserAchievement.findOne({
      user: req.user._id,
      achievement: achievementId
    });

    if (!userAchievement) {
      userAchievement = await UserAchievement.create({
        user: req.user._id,
        achievement: achievementId,
        progress: 0
      });
    }

    // Update progress
    userAchievement.progress = progress;

    // Check if achievement is completed
    if (progress >= achievement.requirements.value && !userAchievement.completed) {
      userAchievement.completed = true;
      userAchievement.completedAt = new Date();
      
      // Add points to user's total
      req.user.points = (req.user.points || 0) + achievement.points;
      await req.user.save();
    }

    await userAchievement.save();

    res.json(userAchievement);
  } catch (error) {
    res.status(500);
    throw new Error('Error updating achievement progress: ' + error.message);
  }
});

// @desc    Get achievement statistics
// @route   GET /api/achievements/stats
// @access  Private
exports.getAchievementStats = asyncHandler(async (req, res) => {
  try {
    const stats = await UserAchievement.aggregate([
      {
        $match: { user: req.user._id }
      },
      {
        $lookup: {
          from: 'achievements',
          localField: 'achievement',
          foreignField: '_id',
          as: 'achievement'
        }
      },
      {
        $unwind: '$achievement'
      },
      {
        $group: {
          _id: '$achievement.category',
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$completed', true] }, 1, 0] }
          },
          points: {
            $sum: { $cond: [{ $eq: ['$completed', true] }, '$achievement.points', 0] }
          }
        }
      }
    ]);

    res.json(stats);
  } catch (error) {
    res.status(500);
    throw new Error('Error fetching achievement statistics: ' + error.message);
  }
}); 