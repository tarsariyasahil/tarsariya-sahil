import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Badge, Button, Form, Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from '../utils/axios';
import AchievementCard from '../components/AchievementCard';
import '../screens/AchievementsScreen.css';
import { toast } from 'react-toastify';
import { FaStar } from 'react-icons/fa';

const AchievementsScreen = () => {
  const navigate = useNavigate();
  const [achievements, setAchievements] = useState([]);
  const [userAchievements, setUserAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('progress');
  const [achievementStats, setAchievementStats] = useState({
    totalPoints: 0,
    earnedPoints: 0,
    categoryProgress: {},
    recentAchievements: []
  });

  const calculateAchievementStats = useCallback(() => {
    const stats = {
      totalPoints: 0,
      earnedPoints: 0,
      categoryProgress: {},
      recentAchievements: []
    };

    // Calculate total possible points and earned points
    achievements.forEach(achievement => {
      stats.totalPoints += achievement.points;
      const userAchievement = userAchievements.find(ua => ua.achievement === achievement._id);
      if (userAchievement?.completed) {
        stats.earnedPoints += achievement.points;
      }

      // Calculate category progress
      if (!stats.categoryProgress[achievement.category]) {
        stats.categoryProgress[achievement.category] = {
          total: 0,
          completed: 0,
          points: 0,
          possiblePoints: 0
        };
      }
      stats.categoryProgress[achievement.category].total++;
      stats.categoryProgress[achievement.category].possiblePoints += achievement.points;
      if (userAchievement?.completed) {
        stats.categoryProgress[achievement.category].completed++;
        stats.categoryProgress[achievement.category].points += achievement.points;
      }
    });

    // Get recent achievements (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentAchievements = userAchievements
      .filter(ua => ua.completed && new Date(ua.completedAt) > thirtyDaysAgo)
      .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

    stats.recentAchievements = recentAchievements;

    setAchievementStats(stats);

    // Show notifications for recent achievements (completed in the last 5 seconds)
    const veryRecentAchievements = recentAchievements.filter(
      ua => new Date(ua.completedAt) > new Date(Date.now() - 5000)
    );

    veryRecentAchievements.forEach(ua => {
      const achievement = achievements.find(a => a._id === ua.achievement);
      if (achievement) {
        toast.success(
          <div>
            <div style={{ fontSize: '1.1em', marginBottom: '5px' }}>
              {achievement.icon} Achievement Unlocked!
            </div>
            <div style={{ fontWeight: 'bold' }}>{achievement.name}</div>
            <div style={{ fontSize: '0.9em', color: '#666' }}>
              {achievement.description}
            </div>
            <div style={{ fontSize: '0.9em', color: '#28a745', marginTop: '5px' }}>
              +{achievement.points} points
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
      }
    });
  }, [achievements, userAchievements]);

  useEffect(() => {
    calculateAchievementStats();
  }, [calculateAchievementStats]);

  const fetchAchievements = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Making API requests...');
      const [achievementsRes, userAchievementsRes] = await Promise.all([
        axios.get('/achievements'),
        axios.get('/achievements/user')
      ]);

      console.log('API responses received:', {
        achievements: achievementsRes.data,
        userAchievements: userAchievementsRes.data
      });

      if (achievementsRes.data && userAchievementsRes.data) {
        setAchievements(achievementsRes.data);
        setUserAchievements(userAchievementsRes.data);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      console.error('Error fetching achievements:', err);
      if (err.response?.status === 401) {
        localStorage.removeItem('userInfo');
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        setError(err.response?.data?.message || 'Failed to load achievements. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo');
    const token = localStorage.getItem('token');
    
    if (!userInfo || !token) {
      console.log('User not logged in, redirecting to login');
      navigate('/login');
      return;
    }

    console.log('Fetching achievements...');
    fetchAchievements();

    // Set up an interval to check for achievement updates
    const checkInterval = setInterval(() => {
      const lastUpdate = localStorage.getItem('lastAchievementUpdate');
      if (lastUpdate) {
        const updateTime = parseInt(lastUpdate);
        const now = Date.now();
        // If achievement was updated in the last 5 seconds, refresh
        if (now - updateTime < 5000) {
          fetchAchievements();
          localStorage.removeItem('lastAchievementUpdate');
        }
      }
    }, 1000);

    return () => clearInterval(checkInterval);
  }, [navigate, fetchAchievements]);

  const getFilteredAchievements = () => {
    let filtered = achievements;

    // Apply category filter
    if (filter !== 'all') {
      filtered = filtered.filter(achievement => achievement.category === filter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      const aProgress = userAchievements.find(ua => ua.achievement === a._id)?.progress || 0;
      const bProgress = userAchievements.find(ua => ua.achievement === b._id)?.progress || 0;

      if (sortBy === 'progress') {
        return bProgress - aProgress;
      } else if (sortBy === 'rarity') {
        const rarityOrder = { legendary: 4, epic: 3, rare: 2, common: 1 };
        return rarityOrder[b.rarity] - rarityOrder[a.rarity];
      } else if (sortBy === 'points') {
        return b.points - a.points;
      }
      return 0;
    });

    return filtered;
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'participation':
        return 'info';
      case 'performance':
        return 'success';
      case 'social':
        return 'primary';
      case 'special':
        return 'warning';
      default:
        return 'secondary';
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading achievements...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
        <Button variant="primary" onClick={fetchAchievements}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <Container className="achievements-container">
      <Row className="mb-4">
        <Col>
          <h1 className="text-center">Achievements</h1>
          <div className="total-points">
            <Badge bg="primary" className="points-badge">
              <i className="fas fa-star"></i> {achievementStats.earnedPoints} / {achievementStats.totalPoints} Points
            </Badge>
          </div>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col>
          <div className="stats-summary">
            <div className="stat-item">
              <h4>Total Achievements</h4>
              <p>{achievements.length}</p>
            </div>
            <div className="stat-item">
              <h4>Completed</h4>
              <p>{userAchievements.filter(ua => ua.completed).length}</p>
            </div>
            <div className="stat-item">
              <h4>Completion Rate</h4>
              <p>{((userAchievements.filter(ua => ua.completed).length / achievements.length) * 100).toFixed(1)}%</p>
            </div>
          </div>
        </Col>
      </Row>

      {/* Category Progress Cards */}
      <Row className="mb-4">
        {Object.entries(achievementStats.categoryProgress).map(([category, stats]) => (
          <Col md={6} lg={3} key={category} className="mb-3">
            <Card className="category-card">
              <Card.Body>
                <h5 className="category-title">
                  <Badge bg={getCategoryColor(category)} className="me-2">
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </Badge>
                </h5>
                <div className="category-stats">
                  <div className="progress mb-2">
                    <div 
                      className="progress-bar" 
                      role="progressbar"
                      style={{ 
                        width: `${(stats.completed / stats.total * 100)}%`,
                        backgroundColor: `var(--bs-${getCategoryColor(category)})`
                      }}
                      aria-valuenow={stats.completed}
                      aria-valuemin="0"
                      aria-valuemax={stats.total}
                    />
                  </div>
                  <small className="text-muted">
                    {stats.completed}/{stats.total} Completed
                  </small>
                  <div className="points-earned mt-2">
                    <FaStar className="text-warning me-1" />
                    {stats.points}/{stats.possiblePoints} pts
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Recent Achievements */}
      {achievementStats.recentAchievements.length > 0 && (
        <Row className="mb-4">
          <Col>
            <Card>
              <Card.Header>
                <h5 className="mb-0">Recent Achievements</h5>
              </Card.Header>
              <Card.Body>
                <div className="recent-achievements">
                  {achievementStats.recentAchievements.slice(0, 5).map((ua) => {
                    const achievement = achievements.find(a => a._id === ua.achievement);
                    return (
                      <div key={ua._id} className="recent-achievement-item">
                        <div className="achievement-icon">
                          {achievement?.icon}
                        </div>
                        <div className="achievement-info">
                          <h6>{achievement?.name}</h6>
                          <small className="text-muted">
                            Completed {new Date(ua.completedAt).toLocaleDateString()}
                          </small>
                        </div>
                        <Badge bg="success">+{achievement?.points} pts</Badge>
                      </div>
                    );
                  })}
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      <Row className="mb-4">
        <Col md={6}>
          <Form.Select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="mb-3"
          >
            <option value="all">All Categories</option>
            <option value="participation">Participation</option>
            <option value="performance">Performance</option>
            <option value="social">Social</option>
            <option value="special">Special</option>
          </Form.Select>
        </Col>
        <Col md={6}>
          <Form.Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="mb-3"
          >
            <option value="progress">Sort by Progress</option>
            <option value="rarity">Sort by Rarity</option>
            <option value="points">Sort by Points</option>
          </Form.Select>
        </Col>
      </Row>

      <Row>
        {getFilteredAchievements().map((achievement) => (
          <Col key={achievement._id} md={6} lg={4}>
            <AchievementCard
              achievement={achievement}
              userProgress={userAchievements.find(
                ua => ua.achievement === achievement._id
              )}
            />
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default AchievementsScreen; 