const Achievement = require('../models/achievementModel');
const UserAchievement = require('../models/userAchievementModel');
const User = require('../models/userModel');
const Quiz = require('../models/quizModel');
const QuizScore = require('../models/quizScoreModel');

const updateAchievements = async (userId, quizData) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      console.error('User not found for achievement update:', userId);
      return;
    }

    const achievements = await Achievement.find({});
    let newlyCompletedAchievements = [];
    
    for (const achievement of achievements) {
      try {
        let progress = 0;
        let shouldUpdate = false;
        let isCompleted = false;

        switch (achievement.requirements.type) {
          case 'quizzes_taken':
            progress = await QuizScore.countDocuments({ user: userId });
            shouldUpdate = true;
            break;

          case 'quiz_variety':
            // Count unique quizzes taken
            const uniqueQuizzes = await QuizScore.distinct('quiz', { user: userId });
            progress = uniqueQuizzes.length;
            shouldUpdate = true;
            break;

          case 'perfect_scores':
            if (quizData.percentageScore === 100) {
              progress = (user.perfectScores || 0) + 1;
            } else {
              progress = user.perfectScores || 0;
            }
            shouldUpdate = true;
            break;

          case 'correct_answers':
            // Add current quiz's correct answers to total
            const totalCorrectAnswers = await QuizScore.aggregate([
              { $match: { user: userId } },
              { $group: { _id: null, total: { $sum: '$correctAnswers' } } }
            ]);
            progress = (totalCorrectAnswers[0]?.total || 0) + (quizData.correctAnswers || 0);
            shouldUpdate = true;
            break;

          case 'streak':
            progress = user.currentStreak || 0;
            shouldUpdate = true;
            break;

          case 'categories_mastered':
            // Calculate category mastery including current quiz
            const categories = await Quiz.distinct('category');
            const masteredCategories = new Set();

            for (const category of categories) {
              const categoryScores = await QuizScore.aggregate([
                { 
                  $match: { 
                    user: userId,
                    quiz: { 
                      $in: (await Quiz.find({ category })).map(q => q._id) 
                    }
                  }
                },
                { 
                  $group: { 
                    _id: null, 
                    avgScore: { $avg: '$percentageScore' }
                  }
                }
              ]);

              if (categoryScores.length > 0 && categoryScores[0].avgScore >= 80) {
                masteredCategories.add(category);
              }
            }

            // Check if current quiz contributes to category mastery
            if (quizData.category && quizData.percentageScore >= 80) {
              masteredCategories.add(quizData.category);
            }

            progress = masteredCategories.size;
            shouldUpdate = true;
            break;

          case 'fast_completion':
            if (quizData.timeTaken && quizData.timeLimit && quizData.percentageScore) {
              const { minAccuracy, timeMultiplier } = achievement.requirements.additionalCriteria || 
                { minAccuracy: 80, timeMultiplier: 0.5 };
              
              if (quizData.percentageScore >= minAccuracy && 
                  quizData.timeTaken <= quizData.timeLimit * timeMultiplier) {
                progress = 1;
                shouldUpdate = true;
              }
            }
            break;

          case 'total_points':
            // Include points from current quiz
            const pointsFromQuiz = Math.floor((quizData.score || 0) / 10);
            progress = (user.points || 0) + pointsFromQuiz;
            shouldUpdate = true;
            break;

          default:
            console.warn('Unknown achievement type:', achievement.requirements.type);
            continue;
        }

        if (shouldUpdate) {
          isCompleted = progress >= achievement.requirements.value;
          
          const currentUserAchievement = await UserAchievement.findOne({
            user: userId,
            achievement: achievement._id
          });

          // Only update if progress has changed or achievement is newly completed
          if (!currentUserAchievement || 
              currentUserAchievement.progress !== progress || 
              (!currentUserAchievement.completed && isCompleted)) {
            
            const updatedAchievement = await UserAchievement.findOneAndUpdate(
              { user: userId, achievement: achievement._id },
              { 
                $set: { 
                  progress,
                  completed: isCompleted,
                  completedAt: isCompleted && !currentUserAchievement?.completed ? new Date() : currentUserAchievement?.completedAt
                }
              },
              { upsert: true, new: true }
            ).populate('achievement');

            // If newly completed, add to the list
            if (isCompleted && (!currentUserAchievement || !currentUserAchievement.completed)) {
              newlyCompletedAchievements.push({
                achievement,
                userAchievement: updatedAchievement,
                isNewlyCompleted: true
              });
            }
          }
        }
      } catch (achievementError) {
        console.error('Error updating achievement:', achievement._id, achievementError);
        continue;
      }
    }

    // Update user's total points from newly completed achievements
    if (newlyCompletedAchievements.length > 0) {
      const additionalPoints = newlyCompletedAchievements.reduce(
        (total, { achievement }) => total + achievement.points, 
        0
      );
      user.points = (user.points || 0) + additionalPoints;
      await user.save();
    }

    return newlyCompletedAchievements.length > 0 ? newlyCompletedAchievements : null;
  } catch (error) {
    console.error('Error in updateAchievements:', error);
    return null;
  }
};

module.exports = { updateAchievements }; 