# Quiz Application

A full-featured quiz application built with React, Express, Node.js, and MongoDB. Create, take, and share quizzes with others.

## Features

- User authentication (register, login, profile management)
- Create quizzes with multiple-choice questions
- Take quizzes with automatic scoring
- Filter quizzes by category and difficulty
- View quiz results and performance history
- Responsive design that works on mobile and desktop

## Tech Stack

- **Frontend**: React, React Bootstrap, React Router, Axios
- **Backend**: Node.js, Express, MongoDB
- **Authentication**: JWT (JSON Web Tokens)

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)

### Installation

1. Clone the repository
```
git clone <repository-url>
cd quiz-app
```

2. Install dependencies for both frontend and backend
```
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

3. Set up environment variables
   - Create a `.env` file in the `server` directory and add:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/QuizApplication
JWT_SECRET=quizapp_secret_key_2025
NODE_ENV=development
```

4. Start the application
```
# Start backend server
cd server
npm run dev

# Start frontend in another terminal
cd client
npm start
```

The application should now be running with:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## Usage

### Creating a Quiz

1. Register or log in to your account
2. Click on "Create Quiz" in the navigation bar
3. Fill in the quiz details and add questions
4. Click "Create Quiz" to save

### Taking a Quiz

1. Browse the available quizzes on the home page
2. Click on a quiz to view details
3. Click "Start Quiz" when ready
4. Answer the questions and submit to see your results

## Sample Users

For testing, you can use these sample credentials:

- Regular User:
  - Email: user@example.com
  - Password: 123456

- Admin User:
  - Email: admin@example.com
  - Password: 123456

## Sample Quizzes

The application comes with a few sample quizzes:

1. **General Knowledge**
   - A mix of questions on various topics
   - Difficulty: Medium

2. **Science Quiz**
   - Test your knowledge of basic science concepts
   - Difficulty: Hard

3. **History Trivia**
   - Questions about world history
   - Difficulty: Easy 