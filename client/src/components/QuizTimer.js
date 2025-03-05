import React, { useEffect, useState } from 'react';
import { ProgressBar } from 'react-bootstrap';

const QuizTimer = ({ timeLimit, onTimeUp }) => {
  const [timeLeft, setTimeLeft] = useState(timeLimit * 60); // Convert minutes to seconds
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timer);
          onTimeUp();
          return 0;
        }
        const newTime = prevTime - 1;
        setProgress((newTime / (timeLimit * 60)) * 100);
        return newTime;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLimit, onTimeUp]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getProgressVariant = () => {
    if (progress > 50) return 'success';
    if (progress > 25) return 'warning';
    return 'danger';
  };

  return (
    <div className="quiz-timer">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h5 className="mb-0">Time Remaining</h5>
        <h5 className="mb-0">{formatTime(timeLeft)}</h5>
      </div>
      <ProgressBar
        variant={getProgressVariant()}
        now={progress}
        className="quiz-timer-progress"
      />
    </div>
  );
};

export default QuizTimer; 