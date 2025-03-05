const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('../models/userModel');
const Quiz = require('../models/quizModel');
const connectDB = require('../config/db');

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

// Sample data
const users = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: bcrypt.hashSync('123456', 10),
    isAdmin: true,
  },
  {
    name: 'Regular User',
    email: 'user@example.com',
    password: bcrypt.hashSync('123456', 10),
    isAdmin: false,
  },
];

const quizzes = [
  {
    title: 'General Knowledge Quiz',
    description: 'Test your general knowledge with these interesting questions.',
    category: 'General Knowledge',
    difficulty: 'Medium',
    timeLimit: 15,
    questions: [
      {
        question: 'What is the capital of France?',
        options: [
          { text: 'Paris', isCorrect: true },
          { text: 'London', isCorrect: false },
          { text: 'Berlin', isCorrect: false },
          { text: 'Madrid', isCorrect: false },
        ],
        points: 1,
      },
      {
        question: 'Which planet is known as the Red Planet?',
        options: [
          { text: 'Venus', isCorrect: false },
          { text: 'Mars', isCorrect: true },
          { text: 'Jupiter', isCorrect: false },
          { text: 'Saturn', isCorrect: false },
        ],
        points: 1,
      },
      {
        question: 'Who wrote "Romeo and Juliet"?',
        options: [
          { text: 'Charles Dickens', isCorrect: false },
          { text: 'William Shakespeare', isCorrect: true },
          { text: 'Jane Austen', isCorrect: false },
          { text: 'Mark Twain', isCorrect: false },
        ],
        points: 1,
      },
      {
        question: 'What is the largest mammal in the world?',
        options: [
          { text: 'Elephant', isCorrect: false },
          { text: 'Blue Whale', isCorrect: true },
          { text: 'Giraffe', isCorrect: false },
          { text: 'Gorilla', isCorrect: false },
        ],
        points: 1,
      },
      {
        question: 'Which element has the chemical symbol "O"?',
        options: [
          { text: 'Gold', isCorrect: false },
          { text: 'Oxygen', isCorrect: true },
          { text: 'Silver', isCorrect: false },
          { text: 'Osmium', isCorrect: false },
        ],
        points: 1,
      },
    ],
    isPublished: true,
  },
  {
    title: 'Science Quiz',
    description: 'Challenge yourself with these science questions.',
    category: 'Science',
    difficulty: 'Hard',
    timeLimit: 20,
    questions: [
      {
        question: 'What is the atomic number of Carbon?',
        options: [
          { text: '4', isCorrect: false },
          { text: '6', isCorrect: true },
          { text: '12', isCorrect: false },
          { text: '8', isCorrect: false },
        ],
        points: 2,
      },
      {
        question: 'Which of these is NOT a subatomic particle?',
        options: [
          { text: 'Proton', isCorrect: false },
          { text: 'Neutron', isCorrect: false },
          { text: 'Electron', isCorrect: false },
          { text: 'Photon', isCorrect: true },
        ],
        points: 2,
      },
      {
        question: 'What is the approximate speed of light in a vacuum?',
        options: [
          { text: '300,000 km/s', isCorrect: true },
          { text: '150,000 km/s', isCorrect: false },
          { text: '500,000 km/s', isCorrect: false },
          { text: '100,000 km/s', isCorrect: false },
        ],
        points: 2,
      },
    ],
    isPublished: true,
  },
  {
    title: 'History Trivia',
    description: 'How well do you know world history?',
    category: 'History',
    difficulty: 'Easy',
    timeLimit: 10,
    questions: [
      {
        question: 'In which year did World War II end?',
        options: [
          { text: '1943', isCorrect: false },
          { text: '1945', isCorrect: true },
          { text: '1947', isCorrect: false },
          { text: '1950', isCorrect: false },
        ],
        points: 1,
      },
      {
        question: 'Who was the first President of the United States?',
        options: [
          { text: 'Thomas Jefferson', isCorrect: false },
          { text: 'Abraham Lincoln', isCorrect: false },
          { text: 'George Washington', isCorrect: true },
          { text: 'John Adams', isCorrect: false },
        ],
        points: 1,
      },
      {
        question: 'Which ancient civilization built the pyramids of Giza?',
        options: [
          { text: 'Mayans', isCorrect: false },
          { text: 'Romans', isCorrect: false },
          { text: 'Greeks', isCorrect: false },
          { text: 'Egyptians', isCorrect: true },
        ],
        points: 1,
      },
      {
        question: 'In which year did Columbus arrive in the Americas?',
        options: [
          { text: '1492', isCorrect: true },
          { text: '1776', isCorrect: false },
          { text: '1620', isCorrect: false },
          { text: '1066', isCorrect: false },
        ],
        points: 1,
      },
    ],
    isPublished: true,
  },
];

// Import data
const importData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Quiz.deleteMany();

    // Insert users
    const createdUsers = await User.insertMany(users);
    
    // Get admin user for quizzes
    const adminUser = createdUsers[0]._id;

    // Add creator to quizzes
    const sampleQuizzes = quizzes.map(quiz => {
      return { ...quiz, createdBy: adminUser };
    });

    // Insert quizzes
    await Quiz.insertMany(sampleQuizzes);

    console.log('Data imported!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Delete data
const destroyData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Quiz.deleteMany();

    console.log('Data destroyed!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Run script
if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
} 