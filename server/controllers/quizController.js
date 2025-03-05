const Quiz = require('../models/quizModel');
const User = require('../models/userModel');
const QuizScore = require('../models/quizScoreModel');
const { updateAchievements } = require('../utils/achievementTracker');
const mongoose = require('mongoose');
const generateToken = require('../utils/generateToken');

// @desc    Create a new quiz
// @route   POST /api/quizzes
// @access  Private
const createQuiz = async (req, res) => {
  try {
    const { title, description, category, difficulty, timeLimit, questions, isPublished } = req.body;

    if (!title || !description || !category || !questions || questions.length === 0) {
      res.status(400);
      throw new Error('Please fill in all required fields and add at least one question');
    }

    // Validate each question has at least one correct answer
    const hasInvalidQuestions = questions.some(question => 
      !question.options || 
      question.options.length < 2 || 
      !question.options.some(option => option.isCorrect)
    );

    if (hasInvalidQuestions) {
      res.status(400);
      throw new Error('Each question must have at least 2 options and one correct answer');
    }

    const quiz = await Quiz.create({
      title,
      description,
      category,
      difficulty: difficulty || 'Medium',
      timeLimit: timeLimit || 30,
      questions,
      createdBy: req.user._id,
      isPublished: isPublished || false,
      attempts: 0,
      avgScore: 0
    });

    if (quiz) {
      res.status(201).json(quiz);
    } else {
      res.status(400);
      throw new Error('Invalid quiz data');
    }
  } catch (error) {
    console.error('Error in createQuiz:', error);
    res.status(error.status || 500);
    throw new Error(error.message || 'Error creating quiz');
  }
};

// @desc    Get all quizzes
// @route   GET /api/quizzes
// @access  Public
const getQuizzes = async (req, res) => {
  try {
    const pageSize = 10;
    const page = Number(req.query.pageNumber) || 1;
    const category = req.query.category || '';
    const difficulty = req.query.difficulty || '';
    const searchTerm = req.query.keyword || '';
    const userId = req.user ? req.user._id : null;

    const categoryFilter = category ? { category } : {};
    const difficultyFilter = difficulty ? { difficulty } : {};
    const searchFilter = searchTerm
      ? {
          title: {
            $regex: searchTerm,
            $options: 'i',
          },
        }
      : {};

    // Show published quizzes or quizzes created by the current user
    const filter = {
      ...categoryFilter,
      ...difficultyFilter,
      ...searchFilter,
      $or: [
        { isPublished: true },
        { createdBy: userId }
      ]
    };

    const count = await Quiz.countDocuments(filter);

    const quizzes = await Quiz.find(filter)
      .limit(pageSize)
      .skip(pageSize * (page - 1))
      .sort({ createdAt: -1 })
      .populate('createdBy', 'name');

    res.json({
      quizzes,
      page,
      pages: Math.ceil(count / pageSize),
      totalQuizzes: count,
    });
  } catch (error) {
    console.error('Error in getQuizzes:', error);
    res.status(500);
    throw new Error('Error fetching quizzes');
  }
};

// @desc    Get quiz by ID
// @route   GET /api/quizzes/:id
// @access  Public
const getQuizById = async (req, res) => {
  try {
    // Check if the ID is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid quiz ID format' });
    }

    const quiz = await Quiz.findById(req.params.id).populate('createdBy', 'name');

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    const isCreator = req.user && req.user._id.toString() === quiz.createdBy._id.toString();
    const isAdmin = req.user && req.user.isAdmin;
    const isTakingQuiz = req.query.mode === 'take';
    const isViewingQuiz = !isTakingQuiz;

    // Handle permissions based on mode and user role
    if (!quiz.isPublished) {
      if (!isCreator && !isAdmin) {
        return res.status(403).json({ 
          message: 'This quiz is not published yet. Only the creator can view unpublished quizzes.',
          isCreator: isCreator,
          isAdmin: isAdmin
        });
      }
    }

    const quizData = quiz.toObject();
    
    // Debug logging
    console.log('Original Quiz Data:', JSON.stringify(quizData, null, 2));
    console.log('First Question:', JSON.stringify(quizData.questions[0], null, 2));
    console.log('First Question Options:', JSON.stringify(quizData.questions[0].options, null, 2));
    
    // If taking the quiz, remove correct answers but keep all options
    if (isTakingQuiz) {
      quizData.questions = quizData.questions.map(question => {
        // Create a new options array with all options but without isCorrect flag
        const options = question.options.map(option => ({
          _id: option._id,
          text: option.text
        }));

        // Shuffle the options array to randomize the order
        for (let i = options.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [options[i], options[j]] = [options[j], options[i]];
        }

        return {
          _id: question._id,
          question: question.question,
          points: question.points,
          options: options
        };
      });
    }

    // Debug logging after processing
    console.log('Processed Quiz Data:', JSON.stringify(quizData, null, 2));
    console.log('Processed First Question:', JSON.stringify(quizData.questions[0], null, 2));
    console.log('Processed First Question Options:', JSON.stringify(quizData.questions[0].options, null, 2));

    // If viewing the quiz and user is creator/admin, include additional info
    if (isViewingQuiz && (isCreator || isAdmin)) {
      quizData.stats = {
        attempts: quiz.attempts,
        avgScore: quiz.avgScore,
        isPublished: quiz.isPublished,
        createdAt: quiz.createdAt,
        lastUpdated: quiz.updatedAt
      };
    }

    return res.json(quizData);
  } catch (error) {
    console.error('Error in getQuizById:', error);
    return res.status(error.status || 500).json({ 
      message: error.message || 'Error fetching quiz',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// @desc    Update quiz
// @route   PUT /api/quizzes/:id
// @access  Private
const updateQuiz = async (req, res) => {
  try {
    const { title, description, category, difficulty, timeLimit, questions, isPublished } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(400);
      throw new Error('Invalid quiz ID format');
    }

    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      res.status(404);
      throw new Error('Quiz not found');
    }

    // Check if user is the creator or admin
    if (quiz.createdBy.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      res.status(403);
      throw new Error('You are not authorized to update this quiz');
    }

    // Validate questions if they are being updated
    if (questions && questions.length > 0) {
      const hasInvalidQuestions = questions.some(question => 
        !question.options || 
        question.options.length < 2 || 
        !question.options.some(option => option.isCorrect)
      );

      if (hasInvalidQuestions) {
        res.status(400);
        throw new Error('Each question must have at least 2 options and one correct answer');
      }
    }

    quiz.title = title || quiz.title;
    quiz.description = description || quiz.description;
    quiz.category = category || quiz.category;
    quiz.difficulty = difficulty || quiz.difficulty;
    quiz.timeLimit = timeLimit || quiz.timeLimit;
    
    if (questions && questions.length > 0) {
      quiz.questions = questions;
    }
    
    if (isPublished !== undefined) {
      quiz.isPublished = isPublished;
    }

    const updatedQuiz = await quiz.save();
    res.json(updatedQuiz);
  } catch (error) {
    console.error('Error in updateQuiz:', error);
    res.status(error.status || 500);
    throw new Error(error.message || 'Error updating quiz');
  }
};

// @desc    Delete quiz
// @route   DELETE /api/quizzes/:id
// @access  Private
const deleteQuiz = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(400);
      throw new Error('Invalid quiz ID format');
    }

    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      res.status(404);
      throw new Error('Quiz not found');
    }

    // Check if user is the creator or admin
    if (quiz.createdBy.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      res.status(403);
      throw new Error('You are not authorized to delete this quiz');
    }

    await Quiz.findByIdAndDelete(req.params.id);
    res.json({ message: 'Quiz removed' });
  } catch (error) {
    console.error('Error in deleteQuiz:', error);
    res.status(error.status || 500);
    throw new Error(error.message || 'Error deleting quiz');
  }
};

// @desc    Submit quiz answers
// @route   POST /api/quizzes/:id/submit
// @access  Private
const submitQuiz = async (req, res) => {
  try {
    const { answers, timeTaken } = req.body;
    const quizId = req.params.id;

    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      res.status(400);
      throw new Error('Please provide answers for the quiz');
    }

    // Get the quiz
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      res.status(404);
      throw new Error('Quiz not found');
    }

    // Calculate score
    let totalScore = 0;
    let maxPossibleScore = 0;
    let correctAnswers = 0;
    let totalQuestions = quiz.questions.length;

    quiz.questions.forEach((question, index) => {
      maxPossibleScore += question.points;
      const userAnswer = answers[index];
      
      if (userAnswer) {
        const selectedOption = question.options.find(opt => opt._id.toString() === userAnswer);
        if (selectedOption && selectedOption.isCorrect) {
          totalScore += question.points;
          correctAnswers++;
        }
      }
    });

    // Calculate percentage score
    const percentageScore = (totalScore / maxPossibleScore) * 100;

    // Create quiz score record
    const quizScore = await QuizScore.create({
      user: req.user._id,
      quiz: quizId,
      score: totalScore,
      percentageScore: percentageScore,
      timeTaken: timeTaken || 0,
      correctAnswers: correctAnswers,
      totalQuestions: totalQuestions
    });

    // Calculate leaderboard position
    const leaderboardPosition = await QuizScore.countDocuments({
      quiz: quizId,
      $or: [
        { percentageScore: { $gt: percentageScore } },
        {
          percentageScore: percentageScore,
          timeTaken: { $lt: timeTaken || 0 }
        }
      ]
    }) + 1;

    // Update quiz statistics
    quiz.attempts += 1;
    quiz.avgScore = ((quiz.avgScore * (quiz.attempts - 1)) + percentageScore) / quiz.attempts;
    await quiz.save();

    // Get fresh user data to ensure we have the latest state
    const user = await User.findById(req.user._id);
    if (!user) {
      throw new Error('User not found');
    }

    // Initialize arrays if they don't exist
    if (!user.quizzesTaken) {
      user.quizzesTaken = [];
    }
    if (!user.categoriesMastered) {
      user.categoriesMastered = [];
    }

    // Update user's quiz history
    user.quizzesTaken.push({
      quiz: quizId,
      score: totalScore,
      date: new Date()
    });

    // Update user's streak
    await user.updateStreak();

    // Update perfect scores if applicable
    if (percentageScore === 100) {
      user.perfectScores = (user.perfectScores || 0) + 1;
    }

    // Calculate points earned from this quiz
    const pointsEarned = Math.floor(totalScore / 10); // 1 point per 10 score points
    user.points = (user.points || 0) + pointsEarned;

    // Save user updates
    await user.save();

    // Update achievements with all relevant quiz data
    const achievementResults = await updateAchievements(user._id, {
      correctAnswers,
      percentageScore,
      timeTaken: timeTaken || 0,
      timeLimit: quiz.timeLimit,
      category: quiz.category,
      rank: leaderboardPosition,
      score: totalScore,
      totalPoints: maxPossibleScore
    });

    // Prepare response with quiz results and any achievements
    const response = {
      score: totalScore,
      totalPoints: maxPossibleScore,
      percentageScore: percentageScore,
      correctAnswers,
      totalQuestions,
      timeTaken: timeTaken || 0,
      pointsEarned,
      streak: user.currentStreak || 0,
      message: 'Quiz submitted successfully'
    };

    // Add achievements to response if any were earned
    if (achievementResults && achievementResults.length > 0) {
      response.achievements = achievementResults.map(result => ({
        name: result.achievement.name,
        description: result.achievement.description,
        icon: result.achievement.icon,
        points: result.achievement.points,
        rarity: result.achievement.rarity
      }));
    }

    res.json(response);
  } catch (error) {
    console.error('Error in submitQuiz:', error);
    res.status(error.status || 500);
    throw new Error(error.message || 'Error submitting quiz');
  }
};

// @desc    Get quizzes created by the current user
// @route   GET /api/quizzes/my-quizzes
// @access  Private
const getMyQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ createdBy: req.user._id })
      .sort({ createdAt: -1 })
      .populate('createdBy', 'name');

    res.json(quizzes);
  } catch (error) {
    console.error('Error in getMyQuizzes:', error);
    res.status(500);
    throw new Error('Error fetching your quizzes');
  }
};

// @desc    Publish a quiz
// @route   PUT /api/quizzes/:id/publish
// @access  Private
const publishQuiz = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(400);
      throw new Error('Invalid quiz ID format');
    }

    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      res.status(404);
      throw new Error('Quiz not found');
    }

    // Check if user is the creator or admin
    if (quiz.createdBy.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      res.status(403);
      throw new Error('You are not authorized to publish this quiz');
    }

    // Validate quiz before publishing
    if (!quiz.title || !quiz.description || !quiz.category || !quiz.questions || quiz.questions.length === 0) {
      res.status(400);
      throw new Error('Quiz must have all required fields before publishing');
    }

    // Validate each question has at least one correct answer
    const hasInvalidQuestions = quiz.questions.some(question => 
      !question.options || 
      question.options.length < 2 || 
      !question.options.some(option => option.isCorrect)
    );

    if (hasInvalidQuestions) {
      res.status(400);
      throw new Error('Each question must have at least 2 options and one correct answer');
    }

    quiz.isPublished = true;
    const updatedQuiz = await quiz.save();

    res.json({
      message: 'Quiz published successfully',
      quiz: updatedQuiz
    });
  } catch (error) {
    console.error('Error in publishQuiz:', error);
    res.status(error.status || 500);
    throw new Error(error.message || 'Error publishing quiz');
  }
};

module.exports = {
  createQuiz,
  getQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  submitQuiz,
  getMyQuizzes,
  publishQuiz,
}; 