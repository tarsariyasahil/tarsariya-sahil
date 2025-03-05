import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// Components
import Header from './components/Header';
import Footer from './components/Footer';
import PrivateRoute from './utils/PrivateRoute';

// Screens
import LandingScreen from './screens/LandingScreen';
import HomeScreen from './screens/HomeScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import ProfileScreen from './screens/ProfileScreen';
import QuizScreen from './screens/QuizScreen';
import QuizResultScreen from './screens/QuizResultScreen';
import CreateQuizScreen from './screens/CreateQuizScreen';
import EditQuizScreen from './screens/EditQuizScreen';
import MyQuizzesScreen from './screens/MyQuizzesScreen';
import LeaderboardScreen from './screens/LeaderboardScreen';
import AchievementsScreen from './screens/AchievementsScreen';
import UserProfileScreen from './screens/UserProfileScreen';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingScreen />} />
        <Route
          path="/*"
          element={
            <>
              <Header />
              <main className="py-3">
                <Container>
                  <Routes>
                    <Route path="/home" element={<HomeScreen />} />
                    <Route path="/login" element={<LoginScreen />} />
                    <Route path="/register" element={<RegisterScreen />} />
                    <Route path="/profile" element={
                      <PrivateRoute>
                        <ProfileScreen />
                      </PrivateRoute>
                    } />
                    <Route path="/user-profile" element={
                      <PrivateRoute>
                        <UserProfileScreen />
                      </PrivateRoute>
                    } />
                    <Route path="/quiz/:id" element={<QuizScreen />} />
                    <Route path="/quiz/:id/result" element={
                      <PrivateRoute>
                        <QuizResultScreen />
                      </PrivateRoute>
                    } />
                    <Route path="/create-quiz" element={
                      <PrivateRoute>
                        <CreateQuizScreen />
                      </PrivateRoute>
                    } />
                    <Route path="/edit-quiz/:id" element={
                      <PrivateRoute>
                        <EditQuizScreen />
                      </PrivateRoute>
                    } />
                    <Route path="/my-quizzes" element={
                      <PrivateRoute>
                        <MyQuizzesScreen />
                      </PrivateRoute>
                    } />
                    <Route path="/quiz/:quizId/leaderboard" element={<LeaderboardScreen />} />
                    <Route path="/achievements" element={
                      <PrivateRoute>
                        <AchievementsScreen />
                      </PrivateRoute>
                    } />
                  </Routes>
                </Container>
              </main>
              <Footer />
            </>
          }
        />
      </Routes>
      <ToastContainer />
    </Router>
  );
}

export default App;
