const mongoose = require('mongoose');
const User = require('../models/userModel');
require('dotenv').config();

const createAdmin = async () => {
  try {
    // Connect to MongoDB
    console.log('Attempting to connect to MongoDB with URI:', process.env.MONGO_URI);
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected Successfully');

    // Check if admin already exists
    console.log('Checking if admin exists...');
    const adminExists = await User.findOne({ email: 'sahiltarsariya1@gmail.com' });
    
    if (adminExists) {
      console.log('Admin user already exists with ID:', adminExists._id);
      // Update admin privileges if not set
      if (!adminExists.isAdmin) {
        adminExists.isAdmin = true;
        await adminExists.save();
        console.log('Updated admin privileges for existing user');
      }
      process.exit(0);
    }

    // Create admin user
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

createAdmin(); 