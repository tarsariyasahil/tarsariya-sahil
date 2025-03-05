const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Quiz = require('../models/quizModel');

dotenv.config();

const connectDB = require('../config/db');

const updateQuizFormat = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    const quizzes = await Quiz.find({});
    console.log(`Found ${quizzes.length} quizzes to update`);

    for (const quiz of quizzes) {
      if (quiz.questions && quiz.questions.length > 0) {
        const updatedQuestions = quiz.questions.map(question => {
          // Check if the question needs to be updated
          if (Array.isArray(question.options) && question.options.length > 0 && typeof question.options[0] === 'string') {
            // Convert the old format to the new format
            return {
              ...question,
              options: question.options.map(option => ({
                text: option,
                isCorrect: option === question.correctAnswer
              }))
            };
          }
          return question;
        });

        // Only update if changes were made
        if (JSON.stringify(quiz.questions) !== JSON.stringify(updatedQuestions)) {
          quiz.questions = updatedQuestions;
          await quiz.save();
          console.log(`Updated quiz: ${quiz.title}`);
        }
      }
    }

    console.log('Quiz format update completed');
    process.exit(0);
  } catch (error) {
    console.error('Error updating quiz format:', error);
    process.exit(1);
  }
};

updateQuizFormat(); 