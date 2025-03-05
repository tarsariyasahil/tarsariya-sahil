const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a name'],
    },
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please add a valid email',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please add a password'],
      minlength: 6,
    },
    isAdmin: {
      type: Boolean,
      required: true,
      default: false,
    },
    points: {
      type: Number,
      default: 0,
    },
    quizzesTaken: [
      {
        quiz: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Quiz',
        },
        score: {
          type: Number,
          default: 0,
        },
        date: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    lastQuizDate: {
      type: Date,
    },
    currentStreak: {
      type: Number,
      default: 0,
    },
    highestStreak: {
      type: Number,
      default: 0,
    },
    categoriesMastered: [{
      type: String,
    }],
    perfectScores: {
      type: Number,
      default: 0,
    },
    totalQuizzesCreated: {
      type: Number,
      default: 0,
    },
    friendsChallenged: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    leaderboardRank: {
      type: Number,
    }
  },
  {
    timestamps: true,
  }
);

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
  try {
    return await bcrypt.compare(enteredPassword, this.password);
  } catch (error) {
    console.error('Password comparison error:', error);
    return false;
  }
};

// Encrypt password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    console.error('Password hashing error:', error);
    next(error);
  }
});

// Update streak when taking a quiz
userSchema.methods.updateStreak = async function() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (this.lastQuizDate) {
      const lastQuiz = new Date(this.lastQuizDate);
      lastQuiz.setHours(0, 0, 0, 0);
      
      const daysDiff = Math.floor((today - lastQuiz) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === 1) {
        this.currentStreak += 1;
        if (this.currentStreak > this.highestStreak) {
          this.highestStreak = this.currentStreak;
        }
      } else if (daysDiff > 1) {
        this.currentStreak = 1;
      }
    } else {
      this.currentStreak = 1;
    }
    
    this.lastQuizDate = today;
    await this.save();
  } catch (error) {
    console.error('Streak update error:', error);
    throw error;
  }
};

const User = mongoose.model('User', userSchema);

module.exports = User; 