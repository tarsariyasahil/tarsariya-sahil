import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, ListGroup, ProgressBar } from 'react-bootstrap';
import { FaStar, FaTrophy, FaMedal, FaCrown, FaUserCircle } from 'react-icons/fa';
import axios from '../utils/axios';
import Loader from '../components/Loader';
import Message from '../components/Message';

const UserProfileScreen = () => {
  const [userProfile, setUserProfile] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setLoading(true);
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        
        if (!userInfo) {
          throw new Error('Please login to view your profile');
        }

        // Fetch user profile and achievements
        const [profileRes, achievementsRes] = await Promise.all([
          axios.get('/users/profile'),
          axios.get('/achievements/user')
        ]);

        setUserProfile(profileRes.data);
        setAchievements(achievementsRes.data);
        setError(null);
      } catch (error) {
        setError(error.response?.data?.message || error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  const getAchievementIcon = (rarity) => {
    switch (rarity) {
      case 'legendary':
        return <FaCrown className="text-warning" />;
      case 'epic':
        return <FaTrophy className="text-purple" />;
      case 'rare':
        return <FaMedal className="text-info" />;
      default:
        return <FaStar className="text-secondary" />;
    }
  };

  const calculateStats = () => {
    if (!achievements.length) return null;

    const completedAchievements = achievements.filter(a => a.completed);
    const totalPoints = completedAchievements.reduce((sum, a) => sum + (a.achievement?.points || 0), 0);
    
    return {
      totalAchievements: achievements.length,
      completedCount: completedAchievements.length,
      completionRate: (completedAchievements.length / achievements.length * 100).toFixed(1),
      totalPoints
    };
  };

  if (loading) return <Loader />;
  if (error) return <Message variant="danger">{error}</Message>;

  const stats = calculateStats();

  return (
    <Container className="py-5">
      <Row>
        <Col lg={4} className="mb-4">
          <Card>
            <Card.Body className="text-center">
              <div className="mb-3">
                <FaUserCircle size={80} className="text-primary" />
              </div>
              <h3>{userProfile?.name}</h3>
              <p className="text-muted">{userProfile?.email}</p>
              <div className="d-flex justify-content-center mb-3">
                <Badge bg="primary" className="me-2">
                  <FaStar className="me-1" />
                  {stats?.totalPoints || 0} Points
                </Badge>
                <Badge bg="success">
                  Level {Math.floor((stats?.totalPoints || 0) / 100) + 1}
                </Badge>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={8}>
          <Card className="mb-4">
            <Card.Header>
              <h4 className="mb-0">Achievement Progress</h4>
            </Card.Header>
            <Card.Body>
              <div className="mb-4">
                <h5>Overall Progress</h5>
                <ProgressBar 
                  now={stats?.completionRate} 
                  label={`${stats?.completionRate}%`}
                  variant="success"
                />
                <div className="mt-2 text-muted">
                  {stats?.completedCount} of {stats?.totalAchievements} Achievements Completed
                </div>
              </div>

              <ListGroup variant="flush">
                {achievements
                  .sort((a, b) => {
                    // Sort by completion status first
                    if (a.completed && !b.completed) return -1;
                    if (!a.completed && b.completed) return 1;
                    // Then by rarity
                    const rarityOrder = { legendary: 4, epic: 3, rare: 2, common: 1 };
                    return rarityOrder[b.achievement?.rarity] - rarityOrder[a.achievement?.rarity];
                  })
                  .map((achievement) => (
                    <ListGroup.Item key={achievement._id}>
                      <div className="d-flex align-items-center">
                        <div className="me-3">
                          {getAchievementIcon(achievement.achievement?.rarity)}
                        </div>
                        <div className="flex-grow-1">
                          <h6 className="mb-0">{achievement.achievement?.name}</h6>
                          <small className="text-muted">
                            {achievement.achievement?.description}
                          </small>
                          <ProgressBar 
                            now={(achievement.progress / achievement.achievement?.requirements.value) * 100}
                            variant={achievement.completed ? "success" : "info"}
                            className="mt-2"
                            style={{ height: "0.5rem" }}
                          />
                        </div>
                        <div className="ms-3 text-end">
                          <Badge 
                            bg={achievement.completed ? "success" : "secondary"}
                          >
                            {achievement.completed ? (
                              <>
                                <FaStar className="me-1" />
                                {achievement.achievement?.points} pts
                              </>
                            ) : (
                              `${achievement.progress}/${achievement.achievement?.requirements.value}`
                            )}
                          </Badge>
                          {achievement.completed && (
                            <div className="mt-1">
                              <small className="text-muted">
                                {new Date(achievement.completedAt).toLocaleDateString()}
                              </small>
                            </div>
                          )}
                        </div>
                      </div>
                    </ListGroup.Item>
                  ))}
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default UserProfileScreen; 