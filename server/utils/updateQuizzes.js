const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Quiz = require('../models/quizModel');
const connectDB = require('../config/db');

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

const updateQuizzes = async () => {
  try {
    const result = await Quiz.updateMany(
      { isPublished: { $ne: true } },
      { $set: { isPublished: true } }
    );

    console.log(`Updated ${result.modifiedCount} quizzes to published status`);
    process.exit();
  } catch (error) {
    console.error('Error updating quizzes:', error);
    process.exit(1);
  }
};

updateQuizzes(); 