const mongoose = require('mongoose');

const achievementSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
      required: true,
    },
    icon: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['participation', 'performance', 'mastery', 'social', 'special'],
    },
    requirements: {
      type: {
        type: String,
        required: true,
        enum: [
          'quizzes_taken',
          'perfect_scores',
          'correct_answers',
          'streak',
          'categories_mastered',
          'quizzes_created',
          'friends_challenged',
          'leaderboard_rank',
          'high_scores',
          'fast_completion',
          'total_points',
          'quiz_variety'
        ],
      },
      value: {
        type: Number,
        required: true,
      },
      additionalCriteria: {
        type: Map,
        of: mongoose.Schema.Types.Mixed,
        default: new Map(),
      },
    },
    points: {
      type: Number,
      required: true,
      default: 0,
    },
    rarity: {
      type: String,
      required: true,
      enum: ['common', 'rare', 'epic', 'legendary'],
    },
    secret: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Initialize default achievements
achievementSchema.statics.initializeAchievements = async function() {
  try {
    const defaultAchievements = [
      // Participation Achievements
      {
        name: 'First Steps',
        description: 'Complete your first quiz',
        icon: '🎯',
        category: 'participation',
        requirements: {
          type: 'quizzes_taken',
          value: 1,
        },
        points: 10,
        rarity: 'common',
      },
      {
        name: 'Quiz Enthusiast',
        description: 'Complete 10 different quizzes',
        icon: '📚',
        category: 'participation',
        requirements: {
          type: 'quiz_variety',
          value: 10,
        },
        points: 25,
        rarity: 'common',
      },
      {
        name: 'Quiz Master',
        description: 'Complete 50 different quizzes',
        icon: '🎓',
        category: 'participation',
        requirements: {
          type: 'quiz_variety',
          value: 50,
        },
        points: 100,
        rarity: 'epic',
      },

      // Performance Achievements
      {
        name: 'Perfect Start',
        description: 'Get a perfect score on any quiz',
        icon: '💯',
        category: 'performance',
        requirements: {
          type: 'perfect_scores',
          value: 1,
        },
        points: 50,
        rarity: 'rare',
      },
      {
        name: 'Perfectionist',
        description: 'Get 5 perfect scores',
        icon: '🌟',
        category: 'performance',
        requirements: {
          type: 'perfect_scores',
          value: 5,
        },
        points: 100,
        rarity: 'epic',
      },
      {
        name: 'Speed Demon',
        description: 'Complete a quiz in less than half the time limit with at least 80% accuracy',
        icon: '⚡',
        category: 'performance',
        requirements: {
          type: 'fast_completion',
          value: 1,
          additionalCriteria: {
            minAccuracy: 80,
            timeMultiplier: 0.5,
          },
        },
        points: 75,
        rarity: 'rare',
      },

      // Mastery Achievements
      {
        name: 'Category Novice',
        description: 'Master your first category (80% average score)',
        icon: '🏆',
        category: 'mastery',
        requirements: {
          type: 'categories_mastered',
          value: 1,
        },
        points: 50,
        rarity: 'rare',
      },
      {
        name: 'Category Expert',
        description: 'Master 3 different categories',
        icon: '👑',
        category: 'mastery',
        requirements: {
          type: 'categories_mastered',
          value: 3,
        },
        points: 150,
        rarity: 'epic',
      },
      {
        name: 'Knowledge Guardian',
        description: 'Master all categories',
        icon: '🏰',
        category: 'mastery',
        requirements: {
          type: 'categories_mastered',
          value: 5,
        },
        points: 500,
        rarity: 'legendary',
      },

      // Streak Achievements
      {
        name: 'Getting Started',
        description: 'Maintain a 3-day quiz streak',
        icon: '🔥',
        category: 'performance',
        requirements: {
          type: 'streak',
          value: 3,
        },
        points: 25,
        rarity: 'common',
      },
      {
        name: 'Streak Master',
        description: 'Maintain a 7-day quiz streak',
        icon: '🌋',
        category: 'performance',
        requirements: {
          type: 'streak',
          value: 7,
        },
        points: 100,
        rarity: 'epic',
      },
      {
        name: 'Unstoppable',
        description: 'Maintain a 30-day quiz streak',
        icon: '⭐',
        category: 'performance',
        requirements: {
          type: 'streak',
          value: 30,
        },
        points: 300,
        rarity: 'legendary',
      },

      // Social Achievements
      {
        name: 'Quiz Creator',
        description: 'Create your first quiz',
        icon: '✍️',
        category: 'social',
        requirements: {
          type: 'quizzes_created',
          value: 1,
        },
        points: 25,
        rarity: 'common',
      },
      {
        name: 'Popular Creator',
        description: 'Create 5 quizzes that have been taken by at least 10 people each',
        icon: '🌟',
        category: 'social',
        requirements: {
          type: 'quizzes_created',
          value: 5,
          additionalCriteria: {
            minAttempts: 10,
          },
        },
        points: 150,
        rarity: 'epic',
      },

      // Special Achievements
      {
        name: 'Rising Star',
        description: 'Reach top 100 on any quiz leaderboard',
        icon: '⭐',
        category: 'special',
        requirements: {
          type: 'leaderboard_rank',
          value: 100,
        },
        points: 50,
        rarity: 'rare',
      },
      {
        name: 'Elite',
        description: 'Reach top 10 on any quiz leaderboard',
        icon: '👑',
        category: 'special',
        requirements: {
          type: 'leaderboard_rank',
          value: 10,
        },
        points: 200,
        rarity: 'legendary',
      },
      {
        name: 'Point Collector',
        description: 'Earn 1000 total points from quizzes',
        icon: '💎',
        category: 'special',
        requirements: {
          type: 'total_points',
          value: 1000,
        },
        points: 100,
        rarity: 'epic',
      },

      // Secret Achievements
      {
        name: 'Night Owl',
        description: 'Complete a quiz between midnight and 4 AM',
        icon: '🦉',
        category: 'special',
        requirements: {
          type: 'quizzes_taken',
          value: 1,
          additionalCriteria: {
            timeRange: { start: 0, end: 4 },
          },
        },
        points: 50,
        rarity: 'rare',
        secret: true,
      },
    ];

    for (const achievement of defaultAchievements) {
      await this.findOneAndUpdate(
        { name: achievement.name },
        achievement,
        { upsert: true, new: true, runValidators: true }
      );
    }

    console.log('Default achievements initialized successfully');
  } catch (error) {
    console.error('Error initializing achievements:', error);
    throw new Error('Failed to initialize achievements: ' + error.message);
  }
};

const Achievement = mongoose.model('Achievement', achievementSchema);

module.exports = Achievement; 