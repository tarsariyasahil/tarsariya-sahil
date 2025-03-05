const QuizScore = require('../models/quizScoreModel');
const Quiz = require('../models/quizModel');
const User = require('../models/userModel');

// @desc    Get global leaderboard for a specific quiz
// @route   GET /api/leaderboard/:quizId
// @access  Public
const getQuizLeaderboard = async (req, res) => {
  try {
    const quizId = req.params.quizId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get total count for pagination
    const total = await QuizScore.countDocuments({ quiz: quizId });

    // Get leaderboard data with user details
    const leaderboard = await QuizScore.find({ quiz: quizId })
      .sort({ percentageScore: -1, timeTaken: 1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'name')
      .populate('quiz', 'title');

    // Get user's best score and rank if user is logged in
    let userRank = null;
    let userBestScore = null;
    if (req.user) {
      const userScore = await QuizScore.findOne({ 
        quiz: quizId, 
        user: req.user._id 
      }).sort({ percentageScore: -1, timeTaken: 1 });

      if (userScore) {
        userBestScore = userScore;
        // Calculate user's rank
        userRank = await QuizScore.countDocuments({
          quiz: quizId,
          $or: [
            { percentageScore: { $gt: userScore.percentageScore } },
            {
              percentageScore: userScore.percentageScore,
              timeTaken: { $lt: userScore.timeTaken }
            }
          ]
        }) + 1;
      }
    }

    res.json({
      leaderboard,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      userRank,
      userBestScore
    });
  } catch (error) {
    console.error('Error in getQuizLeaderboard:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's leaderboard history
// @route   GET /api/leaderboard/user/history
// @access  Private
const getUserLeaderboardHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get total count for pagination
    const total = await QuizScore.countDocuments({ user: req.user._id });

    // Get user's quiz history with leaderboard data
    const history = await QuizScore.find({ user: req.user._id })
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit)
      .populate('quiz', 'title category');

    // Get user's rank for each quiz
    const historyWithRanks = await Promise.all(
      history.map(async (score) => {
        const rank = await QuizScore.countDocuments({
          quiz: score.quiz,
          $or: [
            { percentageScore: { $gt: score.percentageScore } },
            {
              percentageScore: score.percentageScore,
              timeTaken: { $lt: score.timeTaken }
            }
          ]
        }) + 1;

        return {
          ...score.toObject(),
          rank
        };
      })
    );

    res.json({
      history: historyWithRanks,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error) {
    console.error('Error in getUserLeaderboardHistory:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getQuizLeaderboard,
  getUserLeaderboardHistory
}; 