import React from 'react';
import { Card, Badge } from 'react-bootstrap';
import './AchievementCard.css';

const AchievementCard = ({ achievement, userProgress }) => {
  const getRarityColor = (rarity) => {
    switch (rarity) {
      case 'legendary':
        return '#ffd700';
      case 'epic':
        return '#9932cc';
      case 'rare':
        return '#4169e1';
      default:
        return '#808080';
    }
  };

  const getProgressPercentage = () => {
    if (!userProgress?.progress || !achievement.requirements.value) return 0;
    return Math.min((userProgress.progress / achievement.requirements.value) * 100, 100);
  };

  const getRarityBadgeColor = (rarity) => {
    switch (rarity) {
      case 'legendary':
        return 'warning';
      case 'epic':
        return 'purple';
      case 'rare':
        return 'primary';
      default:
        return 'secondary';
    }
  };

  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Card 
      className={`achievement-card ${userProgress?.completed ? 'completed' : ''}`}
      data-rarity={achievement.rarity}
    >
      <Card.Body>
        <div className="achievement-header">
          <div className="achievement-icon" style={{ color: getRarityColor(achievement.rarity) }}>
            {achievement.icon}
          </div>
          <Badge bg={getRarityBadgeColor(achievement.rarity)} className="rarity-badge">
            {achievement.rarity.charAt(0).toUpperCase() + achievement.rarity.slice(1)}
          </Badge>
        </div>
        
        <div className="achievement-content">
          <Card.Title>{achievement.name}</Card.Title>
          <Card.Text>{achievement.description}</Card.Text>
          
          <div className="achievement-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ 
                  width: `${getProgressPercentage()}%`,
                  backgroundColor: getRarityColor(achievement.rarity)
                }}
              ></div>
            </div>
            <div className="progress-details">
              <span className="progress-text">
                {userProgress?.progress || 0} / {achievement.requirements.value}
              </span>
              <span className="progress-percentage">
                {getProgressPercentage().toFixed(1)}%
              </span>
            </div>
          </div>

          <div className="achievement-footer">
            <div className="achievement-points">
              <i className="fas fa-star"></i>
              <span>{achievement.points} points</span>
            </div>
            {userProgress?.completed && (
              <div className="completion-date">
                Completed: {formatDate(userProgress.completedAt)}
              </div>
            )}
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};

export default AchievementCard; 