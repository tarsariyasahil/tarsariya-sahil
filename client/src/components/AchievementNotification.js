import React from 'react';
import { Toast } from 'react-bootstrap';
import './AchievementNotification.css';

const AchievementNotification = ({ achievement, onClose }) => {
  if (!achievement) return null;

  const getRarityColor = (rarity) => {
    switch (rarity) {
      case 'common':
        return '#808080';
      case 'rare':
        return '#4169E1';
      case 'epic':
        return '#9932CC';
      case 'legendary':
        return '#FFD700';
      default:
        return '#808080';
    }
  };

  return (
    <Toast 
      onClose={onClose}
      className="achievement-notification"
      style={{
        '--rarity-color': getRarityColor(achievement.rarity)
      }}
    >
      <Toast.Header>
        <span className="achievement-icon me-2">{achievement.icon}</span>
        <strong className="me-auto">Achievement Unlocked!</strong>
        <small className="achievement-rarity" style={{ color: getRarityColor(achievement.rarity) }}>
          {achievement.rarity.toUpperCase()}
        </small>
      </Toast.Header>
      <Toast.Body>
        <div className="achievement-name">{achievement.name}</div>
        <div className="achievement-description">{achievement.description}</div>
        <div className="achievement-points">+{achievement.points} points</div>
      </Toast.Body>
    </Toast>
  );
};

export default AchievementNotification; 