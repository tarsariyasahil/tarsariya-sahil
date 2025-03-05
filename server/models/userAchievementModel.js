const mongoose = require('mongoose');

const userAchievementSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: [true, 'User ID is required'],
    ref: 'User',
    index: true
  },
  achievement: {
    type: mongoose.Schema.Types.ObjectId,
    required: [true, 'Achievement ID is required'],
    ref: 'Achievement',
    index: true
  },
  progress: {
    type: Number,
    required: [true, 'Progress is required'],
    default: 0,
    min: [0, 'Progress cannot be negative']
  },
  completed: {
    type: Boolean,
    required: [true, 'Completed status is required'],
    default: false
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Compound index for faster queries and uniqueness
userAchievementSchema.index({ user: 1, achievement: 1 }, { unique: true });

// Pre-save middleware to update completedAt
userAchievementSchema.pre('save', function(next) {
  if (this.isModified('completed') && this.completed && !this.completedAt) {
    this.completedAt = new Date();
  }
  next();
});

module.exports = mongoose.model('UserAchievement', userAchievementSchema); 