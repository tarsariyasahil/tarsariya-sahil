import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, ProgressBar, Row, Col, ListGroup, Badge } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { FaTrophy, FaMedal, FaStar, FaChartLine, FaFire, FaCheckCircle, FaAward } from 'react-icons/fa';
import axios from 'axios';

const QuizResultScreen = () => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newAchievements, setNewAchievements] = useState([]);
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get quiz result from localStorage
        const quizResult = localStorage.getItem('quizResult');
        if (!quizResult) {
          toast.error('No quiz result found');
          navigate('/');
          return;
        }
        const parsedResult = JSON.parse(quizResult);
        
        // Calculate percentage score if not present
        if (!parsedResult.percentageScore && parsedResult.score !== undefined && parsedResult.totalPoints) {
          parsedResult.percentageScore = (parsedResult.score / parsedResult.totalPoints) * 100;
        }
        
        setResult(parsedResult);

        // Get user achievements
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (userInfo) {
          const config = {
            headers: {
              Authorization: `Bearer ${userInfo.token}`,
            },
          };
          const { data } = await axios.get('http://localhost:5000/api/achievements/user', config);
          
          // Filter for newly completed achievements
          const newlyCompleted = data.filter(achievement => 
            achievement.completed && 
            achievement.completedAt && 
            new Date(achievement.completedAt) > new Date(Date.now() - 10000) // Within last 10 seconds
          );
          setNewAchievements(newlyCompleted);
          
          // Show achievement notifications
          newlyCompleted.forEach((achievement, index) => {
            setTimeout(() => {
              toast.success(
                <div>
                  <div style={{ fontSize: '1.1em', marginBottom: '5px' }}>
                    {achievement.achievement.icon} Achievement Unlocked!
                  </div>
                  <div style={{ fontWeight: 'bold' }}>{achievement.achievement.name}</div>
                  <div style={{ fontSize: '0.9em', color: '#666' }}>
                    {achievement.achievement.description}
                  </div>
                  <div style={{ fontSize: '0.9em', color: '#28a745', marginTop: '5px' }}>
                    +{achievement.achievement.points} points
                  </div>
                </div>,
                {
                  position: "top-right",
                  autoClose: 7000,
                  hideProgressBar: false,
                  closeOnClick: true,
                  pauseOnHover: true,
                  draggable: true,
                  className: 'achievement-toast',
                  icon: '🏆'
                }
              );
            }, index * 1000); // Show each achievement notification with a 1-second delay
          });
        }

        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Error loading quiz results');
        navigate('/');
      }
    };

    fetchData();
  }, [navigate]);

  const getScoreColor = (score) => {
    if (!score) return 'danger';
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'danger';
  };

  const getPerformanceMessage = (score) => {
    if (!score) return 'Unable to calculate score.';
    if (score >= 90) return 'Outstanding! You are a master of this subject!';
    if (score >= 80) return 'Excellent work! You have a strong understanding.';
    if (score >= 70) return 'Good job! You have a solid grasp of the material.';
    if (score >= 60) return 'Fair performance. Consider reviewing the material.';
    return 'You might want to study more and try again.';
  };

  const getPerformanceIcon = (score) => {
    if (!score) return <FaChartLine className="text-secondary" size={40} />;
    if (score >= 90) return <FaTrophy className="text-warning" size={40} />;
    if (score >= 80) return <FaMedal className="text-primary" size={40} />;
    if (score >= 70) return <FaStar className="text-info" size={40} />;
    return <FaChartLine className="text-secondary" size={40} />;
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (loading) return <div className="text-center py-5">Loading...</div>;
  if (!result) return <div className="text-center py-5">No result found</div>;

  return (
    <div className="container py-5">
      <Row>
        <Col md={8} className="mx-auto">
          {/* New Achievements Card */}
          {newAchievements.length > 0 && (
            <Card className="mb-4 border-warning">
              <Card.Header className="bg-warning text-white">
                <h5 className="mb-0">
                  <FaAward className="me-2" />
                  New Achievements Unlocked!
                </h5>
              </Card.Header>
              <Card.Body>
                <ListGroup variant="flush">
                  {newAchievements.map((achievement) => (
                    <ListGroup.Item key={achievement._id}>
                      <div className="d-flex align-items-center">
                        <div className="me-3">
                          <FaTrophy className="text-warning" size={24} />
                        </div>
                        <div>
                          <h6 className="mb-0">{achievement.achievement.name}</h6>
                          <small className="text-muted">{achievement.achievement.description}</small>
                        </div>
                      </div>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              </Card.Body>
            </Card>
          )}

          <Card className="mb-4">
            <Card.Body className="text-center">
              <div className="mb-4">
                {getPerformanceIcon(result.percentageScore)}
              </div>
              <h2>Quiz Results</h2>
              <div className="my-4">
                <ProgressBar
                  variant={getScoreColor(result.percentageScore)}
                  now={result.percentageScore || 0}
                  label={`${(result.percentageScore || 0).toFixed(1)}%`}
                  style={{ height: '2rem', fontSize: '1.2rem' }}
                />
              </div>
              <h4 className="mb-4">
                You scored {result.score || 0} out of {result.totalPoints || 0} points
              </h4>
              <p className="lead">{getPerformanceMessage(result.percentageScore)}</p>
            </Card.Body>
          </Card>

          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Performance Analysis</h5>
            </Card.Header>
            <Card.Body>
              <ListGroup variant="flush">
                <ListGroup.Item>
                  <div className="d-flex justify-content-between align-items-center">
                    <span>Accuracy Rate</span>
                    <Badge bg={getScoreColor(result.percentageScore)}>
                      {(result.percentageScore || 0).toFixed(1)}%
                    </Badge>
                  </div>
                </ListGroup.Item>
                <ListGroup.Item>
                  <div className="d-flex justify-content-between align-items-center">
                    <span>Questions Attempted</span>
                    <Badge bg="info">
                      {result.questionsAttempted}/{result.totalQuestions}
                    </Badge>
                  </div>
                </ListGroup.Item>
                <ListGroup.Item>
                  <div className="d-flex justify-content-between align-items-center">
                    <span>Time Taken</span>
                    <Badge bg="secondary">
                      {formatTime(result.timeTaken)}
                    </Badge>
                  </div>
                </ListGroup.Item>
                <ListGroup.Item>
                  <div className="d-flex justify-content-between align-items-center">
                    <span>Points Earned</span>
                    <Badge bg="success">
                      +{result.pointsEarned} points
                    </Badge>
                  </div>
                </ListGroup.Item>
                {result.streak > 0 && (
                  <ListGroup.Item>
                    <div className="d-flex justify-content-between align-items-center">
                      <span>Current Streak</span>
                      <Badge bg="danger">
                        <FaFire className="me-1" />
                        {result.streak} days
                      </Badge>
                    </div>
                  </ListGroup.Item>
                )}
                {result.percentageScore === 100 && (
                  <ListGroup.Item>
                    <div className="d-flex justify-content-between align-items-center">
                      <span>Perfect Score!</span>
                      <Badge bg="warning">
                        <FaCheckCircle className="me-1" />
                        Achievement Unlocked!
                      </Badge>
                    </div>
                  </ListGroup.Item>
                )}
              </ListGroup>
            </Card.Body>
          </Card>

          <div className="text-center">
            <Button
              variant="primary"
              onClick={() => navigate('/')}
              className="me-2"
            >
              Back to Home
            </Button>
            <Button
              variant="outline-primary"
              onClick={() => navigate(`/quiz/${id}`)}
              className="me-2"
            >
              Review Quiz
            </Button>
            <Button
              variant="success"
              onClick={() => navigate(`/quiz/${id}?mode=take`)}
            >
              Try Again
            </Button>
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default QuizResultScreen; 