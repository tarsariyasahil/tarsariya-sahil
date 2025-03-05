import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Row, Col, Card, Button, Badge, ProgressBar, Modal } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import Loader from '../components/Loader';
import Message from '../components/Message';
import AchievementNotification from '../components/AchievementNotification';

const QuizScreen = () => {
  const [quiz, setQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quizStarted, setQuizStarted] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [showDanger, setShowDanger] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [showAchievement, setShowAchievement] = useState(null);

  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode') || 'view';
  const navigate = useNavigate();

  // Check if user is logged in
  const userInfo = localStorage.getItem('userInfo')
    ? JSON.parse(localStorage.getItem('userInfo'))
    : null;

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        setLoading(true);
        setError(null);

        const config = {
          headers: {
            Authorization: `Bearer ${userInfo?.token}`,
          },
        };

        const { data } = await axios.get(
          `http://localhost:5000/api/quizzes/${id}?mode=${mode}`,
          config
        );

        // Detailed logging
        console.log('Full Quiz Data:', JSON.stringify(data, null, 2));
        console.log('Questions Array:', JSON.stringify(data.questions, null, 2));
        
        if (data.questions && data.questions.length > 0) {
          console.log('First Question:', JSON.stringify(data.questions[0], null, 2));
          console.log('First Question Options:', JSON.stringify(data.questions[0].options, null, 2));
          
          // Log each option's structure
          data.questions[0].options.forEach((option, index) => {
            console.log(`Option ${index + 1}:`, JSON.stringify(option, null, 2));
          });
        }

        if (!data.questions || data.questions.length === 0) {
          setError('No questions found in this quiz');
          setLoading(false);
          return;
        }

        // Validate that each question has options
        const hasInvalidQuestions = data.questions.some(
          question => !question.options || question.options.length === 0
        );

        if (hasInvalidQuestions) {
          setError('Some questions are missing options');
          setLoading(false);
          return;
        }

        setQuiz(data);
        if (mode === 'take') {
          setTimeLeft(data.timeLimit * 60); // Convert minutes to seconds
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching quiz:', error); // Debug log
        setError(
          error.response?.data?.message || error.message || 'Error fetching quiz'
        );
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [id, mode, userInfo?.token]);

  const submitQuiz = useCallback(async () => {
    if (!userInfo) {
      toast.error('Please login to submit the quiz');
      navigate('/login');
      return;
    }

    try {
      // Calculate time taken
      const timeTaken = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;

      // Format answers for submission
      const answers = quiz.questions.map((question, index) => 
        selectedOptions[question._id] || null
      );

      // Validate that all questions are answered
      const unansweredCount = answers.filter(a => a === null).length;
      if (unansweredCount > 0) {
        toast.warning(`You have ${unansweredCount} unanswered questions. Are you sure you want to submit?`);
        return;
      }

      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.post(
        `http://localhost:5000/api/quizzes/${id}/submit`,
        { 
          answers,
          timeTaken
        },
        config
      );

      // Store results in local storage for the result page
      localStorage.setItem('quizResult', JSON.stringify({
        ...data,
        totalPoints: quiz.questions.reduce((acc, q) => acc + q.points, 0),
        questionsAttempted: answers.filter(a => a !== null).length,
        totalQuestions: quiz.questions.length
      }));

      // Store achievement update time if any achievements were earned
      if (data.achievements && data.achievements.length > 0) {
        localStorage.setItem('lastAchievementUpdate', Date.now().toString());
        
        // Show achievement notifications one by one with a delay
        data.achievements.forEach((achievement, index) => {
          setTimeout(() => {
            setShowAchievement(achievement);
          }, index * 3000); // Show each achievement for 3 seconds
        });

        // Navigate to result page after all achievements are shown
        setTimeout(() => {
          setShowAchievement(null);
          navigate(`/quiz/${id}/result`);
        }, data.achievements.length * 3000);
      } else {
        navigate(`/quiz/${id}/result`);
      }
    } catch (error) {
      console.error('Quiz submission error:', error);
      toast.error(
        error.response?.data?.message || error.message || 'Error submitting quiz'
      );
    }
  }, [userInfo, id, navigate, selectedOptions, startTime, quiz]);

  useEffect(() => {
    // Timer for quiz
    if (quizStarted && timeLeft > 0 && mode === 'take' && quiz?.timeLimit) {
      const timerInterval = setInterval(() => {
        setTimeLeft((prevTime) => {
          if (prevTime <= 1) {
            clearInterval(timerInterval);
            submitQuiz();
            return 0;
          }
          
          // Show warning when less than 25% time remains
          if (prevTime <= (quiz.timeLimit * 60 * 0.25) && !showWarning) {
            setShowWarning(true);
          }
          
          // Show danger when less than 10% time remains
          if (prevTime <= (quiz.timeLimit * 60 * 0.1) && !showDanger) {
            setShowDanger(true);
          }
          
          return prevTime - 1;
        });
      }, 1000);

      return () => clearInterval(timerInterval);
    }
  }, [quizStarted, timeLeft, submitQuiz, mode, quiz?.timeLimit, showWarning, showDanger]);

  const startQuiz = () => {
    if (!userInfo) {
      toast.error('Please login to take the quiz');
      navigate('/login');
      return;
    }
    if (!quiz?.timeLimit) {
      toast.error('Quiz time limit not set');
      return;
    }
    setQuizStarted(true);
    setStartTime(Date.now());
  };

  const handleOptionSelect = (questionId, optionId) => {
    if (mode === 'take') {
      setSelectedOptions({
        ...selectedOptions,
        [questionId]: optionId,
      });
    }
  };

  const goToNextQuestion = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const goToPrevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const formatTime = (timeInSeconds) => {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = timeInSeconds % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const getQuestionStatus = (index) => {
    const questionId = quiz.questions[index]._id;
    if (selectedOptions[questionId]) {
      return 'answered';
    }
    if (index === currentQuestion) {
      return 'current';
    }
    return 'unanswered';
  };

  const goToQuestion = (index) => {
    setCurrentQuestion(index);
  };

  const handleSubmitClick = () => {
    setShowSummary(true);
  };

  const handleConfirmSubmit = () => {
    setShowSummary(false);
    submitQuiz();
  };

  const getUnansweredCount = () => {
    return quiz.questions.length - Object.keys(selectedOptions).length;
  };

  const getOptionStyle = (option, questionId) => {
    if (mode === 'review') {
      if (option.isCorrect) {
        return 'bg-success text-white';
      }
      if (selectedOptions[questionId] === option._id && !option.isCorrect) {
        return 'bg-danger text-white';
      }
    }
    if (mode === 'take' && selectedOptions[questionId] === option._id) {
      return 'bg-primary text-white';
    }
    return '';
  };

  if (loading) return <Loader />;
  if (error) return <Message variant="danger">{error}</Message>;
  if (!quiz) return <Message>Quiz not found</Message>;
  if (!quiz.questions || quiz.questions.length === 0) {
    return <Message>No questions available in this quiz</Message>;
  }

  const currentQuestionData = quiz.questions[currentQuestion];
  console.log('Current Question:', currentQuestionData); // Debug log

  return (
    <div className="container py-4">
      <Row className="mb-4">
        <Col>
          <h1>{quiz.title}</h1>
          <p className="text-muted">{quiz.description}</p>
          <div className="mb-3">
            <Badge bg="info" className="me-2">
              {quiz.category}
            </Badge>
            <Badge
              bg={
                quiz.difficulty === 'Easy'
                  ? 'success'
                  : quiz.difficulty === 'Medium'
                  ? 'warning'
                  : 'danger'
              }
              className="me-2"
            >
              {quiz.difficulty}
            </Badge>
            <Badge bg="secondary">
              {quiz.questions.length} Questions
            </Badge>
            {!quiz.isPublished && (
              <Badge bg="warning" className="ms-2">
                Draft
              </Badge>
            )}
            <Link to={`/quiz/${id}/leaderboard`} className="ms-2">
              <Button variant="outline-primary" size="sm">
                <i className="fas fa-trophy"></i> Leaderboard
              </Button>
            </Link>
          </div>
        </Col>
      </Row>

      {!quizStarted ? (
        <Card className="mb-4">
          <Card.Body className="text-center">
            <h3>Ready to start?</h3>
            <p>This quiz has {quiz.questions.length} questions and a time limit of {quiz.timeLimit} minutes.</p>
            <Button variant="primary" size="lg" onClick={startQuiz}>
              Start Quiz
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <>
          {mode === 'take' && (
            <Card className={`mb-4 ${showDanger ? 'border-danger' : showWarning ? 'border-warning' : ''}`}>
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <h4 className={showDanger ? 'text-danger' : showWarning ? 'text-warning' : ''}>
                    Time Remaining: {formatTime(timeLeft)}
                  </h4>
                  <ProgressBar
                    variant={showDanger ? 'danger' : showWarning ? 'warning' : 'primary'}
                    now={(timeLeft / (quiz.timeLimit * 60)) * 100}
                    style={{ width: '50%' }}
                  />
                </div>
                {showWarning && !showDanger && (
                  <div className="text-warning mt-2">
                    <i className="fas fa-exclamation-triangle"></i> Less than 25% time remaining!
                  </div>
                )}
                {showDanger && (
                  <div className="text-danger mt-2">
                    <i className="fas fa-exclamation-circle"></i> Less than 10% time remaining!
                  </div>
                )}
              </Card.Body>
            </Card>
          )}

          {mode === 'take' && (
            <Card className="mb-4">
              <Card.Body>
                <h5 className="mb-3">Question Navigation</h5>
                <div className="d-flex flex-wrap gap-2">
                  {quiz.questions.map((_, index) => (
                    <Button
                      key={index}
                      variant={
                        getQuestionStatus(index) === 'answered'
                          ? 'success'
                          : getQuestionStatus(index) === 'current'
                          ? 'primary'
                          : 'outline-secondary'
                      }
                      size="sm"
                      onClick={() => goToQuestion(index)}
                      className="question-nav-btn"
                    >
                      {index + 1}
                    </Button>
                  ))}
                </div>
                <div className="mt-2">
                  <small className="text-muted">
                    <span className="me-2">
                      <span className="badge bg-success me-1"></span>Answered
                    </span>
                    <span className="me-2">
                      <span className="badge bg-primary me-1"></span>Current
                    </span>
                    <span>
                      <span className="badge bg-outline-secondary me-1"></span>Unanswered
                    </span>
                  </small>
                </div>
              </Card.Body>
            </Card>
          )}

          <Card className="mb-4">
            <Card.Body>
              <div className="d-flex justify-content-between mb-3">
                <h5>
                  Question {currentQuestion + 1} of {quiz.questions.length}
                </h5>
                {mode === 'take' && (
                  <div>
                    {Object.keys(selectedOptions).length} of {quiz.questions.length} answered
                  </div>
                )}
              </div>

              <h4 className="mb-4">{currentQuestionData.question}</h4>

              {currentQuestionData.options && currentQuestionData.options.length > 0 ? (
                <div className="options-list">
                  {currentQuestionData.options.map((option, index) => (
                    <div
                      key={option._id}
                      className={`option-item ${getOptionStyle(option, currentQuestionData._id)}`}
                      onClick={() =>
                        mode === 'take' && handleOptionSelect(currentQuestionData._id, option._id)
                      }
                    >
                      <div className="d-flex align-items-center">
                        <div className="option-number me-3">
                          {String.fromCharCode(65 + index)}.
                        </div>
                        <div className="option-text">
                          {option.text || 'No option text available'}
                        </div>
                        {mode === 'review' && (
                          <div className="ms-auto">
                            {option.isCorrect ? (
                              <FaCheckCircle className="text-success" size={20} />
                            ) : selectedOptions[currentQuestionData._id] === option._id ? (
                              <FaTimesCircle className="text-danger" size={20} />
                            ) : null}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="alert alert-warning">
                  No options available for this question.
                </div>
              )}

              {mode === 'review' && (
                <div className="mt-4">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <span className="badge bg-success me-2">Correct Answer</span>
                      <span className="badge bg-danger me-2">Your Answer</span>
                    </div>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => setShowAnswers(!showAnswers)}
                    >
                      {showAnswers ? 'Hide Explanation' : 'Show Explanation'}
                    </Button>
                  </div>
                  {showAnswers && (
                    <div className="mt-3 p-3 bg-light rounded">
                      <h6>Explanation:</h6>
                      <p>{currentQuestionData.explanation || 'No explanation available.'}</p>
                    </div>
                  )}
                </div>
              )}

              <Row className="mt-4">
                <Col xs={6}>
                  <Button
                    variant="outline-primary"
                    onClick={goToPrevQuestion}
                    disabled={currentQuestion === 0}
                    className="px-4"
                  >
                    Previous
                  </Button>
                </Col>
                <Col xs={6} className="text-end">
                  {currentQuestion < quiz.questions.length - 1 ? (
                    <Button
                      variant="primary"
                      onClick={goToNextQuestion}
                      className="px-4"
                    >
                      Next
                    </Button>
                  ) : mode === 'take' ? (
                    <Button
                      variant="success"
                      onClick={handleSubmitClick}
                      className="px-4"
                    >
                      Submit Quiz
                    </Button>
                  ) : null}
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Quiz Summary Modal */}
          <Modal show={showSummary} onHide={() => setShowSummary(false)}>
            <Modal.Header closeButton>
              <Modal.Title>Quiz Summary</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div className="mb-3">
                <h6>Quiz Progress:</h6>
                <ProgressBar
                  variant="primary"
                  now={(Object.keys(selectedOptions).length / quiz.questions.length) * 100}
                  label={`${Object.keys(selectedOptions).length}/${quiz.questions.length} Questions Answered`}
                />
              </div>
              <div className="mb-3">
                <h6>Time Remaining:</h6>
                <p>{formatTime(timeLeft)}</p>
              </div>
              {getUnansweredCount() > 0 && (
                <div className="alert alert-warning">
                  <i className="fas fa-exclamation-triangle"></i> You have {getUnansweredCount()} unanswered questions.
                </div>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowSummary(false)}>
                Continue Quiz
              </Button>
              <Button variant="success" onClick={handleConfirmSubmit}>
                Submit Quiz
              </Button>
            </Modal.Footer>
          </Modal>
        </>
      )}

      {/* Achievement Notification */}
      {showAchievement && (
        <AchievementNotification
          achievement={showAchievement}
          onClose={() => setShowAchievement(null)}
        />
      )}
    </div>
  );
};

export default QuizScreen; 