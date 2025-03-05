const mongoose = require('mongoose');
const User = require('../models/userModel');
require('dotenv').config();

const resetAdmin = async () => {
  try {
    // Connect to MongoDB
    console.log('Attempting to connect to MongoDB with URI:', process.env.MONGO_URI);
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected Successfully');

    // Delete existing admin
    console.log('Deleting existing admin user if exists...');
    await User.deleteOne({ email: 'sahiltarsariya1@gmail.com' });
    
    // Create new admin user
    console.log('Creating new admin user...');
    const admin = await User.create({
      name: 'Tarsariya Sahil Devshibhai',
      email: 'sahiltarsariya1@gmail.com',
      password: 'Sahiltarsariya123:QuizMasterCreator123:Sahil_1*',
      isAdmin: true,
      points: 0,
      currentStreak: 0,
      perfectScores: 0,
      quizzesTaken: [],
      categoriesMastered: []
    });

    if (admin) {
      console.log('Admin user created successfully with ID:', admin._id);
      console.log('Admin Details:', {
        name: admin.name,
        email: admin.email,
        isAdmin: admin.isAdmin
      });
    }

    await mongoose.connection.close();
    console.log('MongoDB connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      console.log('MongoDB connection closed after error');
    }
    process.exit(1);
  }
};

resetAdmin(); 