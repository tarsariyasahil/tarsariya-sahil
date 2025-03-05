import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Button } from 'react-bootstrap';
import './LandingScreen.css';

const LandingScreen = () => {
  const navigate = useNavigate();

  const handleStart = () => {
    navigate('/home');
  };

  return (
    <div className="landing-container">
      <div className="decorative-circle circle-1"></div>
      <div className="decorative-circle circle-2"></div>
      <Container fluid>
        <Row className="min-vh-100 align-items-center">
          <Col md={6} className="landing-content">
            <h1 className="display-4 fw-bold mb-4">
              Master Your Knowledge with Quiz Master
            </h1>
            <p className="lead mb-4">
              Embark on an exciting journey of learning and competition! 
              Create custom quizzes, challenge friends, and climb the global leaderboard.
              Whether you're a student, teacher, or knowledge enthusiast, Quiz Master is your perfect companion.
            </p>
            <div className="features mb-5">
              <div className="feature-item">
                <i className="fas fa-trophy"></i>
                <span>Compete on Global Leaderboards</span>
              </div>
              <div className="feature-item">
                <i className="fas fa-pencil-alt"></i>
                <span>Create & Share Custom Quizzes</span>
              </div>
              <div className="feature-item">
                <i className="fas fa-users"></i>
                <span>Challenge Friends & Family</span>
              </div>
              <div className="feature-item">
                <i className="fas fa-chart-line"></i>
                <span>Track Your Progress</span>
              </div>
              <div className="feature-item">
                <i className="fas fa-star"></i>
                <span>Earn Achievements</span>
              </div>
            </div>
            <Button 
              variant="primary" 
              size="lg" 
              className="start-button"
              onClick={handleStart}
            >
              Start Your Quiz Journey
              <i className="fas fa-arrow-right ms-2"></i>
            </Button>
          </Col>
          <Col md={6} className="landing-image">
            <div className="image-container">
              <img 
                src="/images/quiz-illustration.svg" 
                alt="Quiz Master Illustration" 
                className="img-fluid"
              />
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default LandingScreen; 