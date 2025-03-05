import React from 'react';
import { Card, Badge, Button, Row, Col } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Rating } from 'react-simple-star-rating';

const QuizCard = ({ quiz }) => {
  const navigate = useNavigate();
  const userInfo = localStorage.getItem('userInfo')
    ? JSON.parse(localStorage.getItem('userInfo'))
    : null;

  // Add null check for quiz
  if (!quiz) {
    return null;
  }

  const isOwner = userInfo && quiz.createdBy && userInfo._id === quiz.createdBy._id;

  const handlePublish = async () => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      await axios.put(
        `http://localhost:5000/api/quizzes/${quiz._id}/publish`,
        {},
        config
      );

      toast.success('Quiz published successfully!');
      navigate(0); // Refresh the page
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || 'Error publishing quiz'
      );
    }
  };

  const getQuizLink = (mode = 'take') => {
    return `/quiz/${quiz._id}?mode=${mode}`;
  };

  return (
    <Card className="my-3 p-3 rounded">
      <Card.Body>
        <Card.Title as="div">
          <strong>{quiz.title || 'Untitled Quiz'}</strong>
        </Card.Title>
        <Card.Text as="div">
          <Row>
            <Col>
              <div className="my-3">
                {quiz.rating !== undefined ? (
                  <Rating
                    value={quiz.rating}
                    text={`${quiz.numReviews || 0} reviews`}
                    color={'#f8e825'}
                    readonly
                  />
                ) : (
                  <div className="text-muted">No ratings yet</div>
                )}
              </div>
            </Col>
            <Col className="text-end">
              <div className="my-3">
                <Badge bg="info" className="me-2">
                  {quiz.category || 'Uncategorized'}
                </Badge>
                <Badge
                  bg={
                    quiz.difficulty === 'Easy'
                      ? 'success'
                      : quiz.difficulty === 'Medium'
                      ? 'warning'
                      : 'danger'
                  }
                >
                  {quiz.difficulty || 'Medium'}
                </Badge>
                {!quiz.isPublished && (
                  <Badge bg="warning" className="ms-2">
                    Draft
                  </Badge>
                )}
              </div>
            </Col>
          </Row>
        </Card.Text>
        <Card.Text as="h3">${quiz.price}</Card.Text>
        <Card.Text as="div">
          <div className="my-3">
            <strong>Description:</strong>
            <p>{quiz.description || 'No description available'}</p>
          </div>
        </Card.Text>
        <Card.Text as="div">
          <div className="my-3">
            <strong>Questions:</strong>
            <p>{quiz.questions?.length || 0}</p>
          </div>
        </Card.Text>
        <Card.Text as="div">
          <div className="my-3">
            <strong>Time Limit:</strong>
            <p>{quiz.timeLimit || 30} minutes</p>
          </div>
        </Card.Text>
        <Card.Text as="div">
          <div className="my-3">
            <strong>Created By:</strong>
            <p>{quiz.createdBy?.name || 'Anonymous'}</p>
          </div>
        </Card.Text>
        <Card.Text as="div">
          <div className="my-3">
            <strong>Created At:</strong>
            <p>{quiz.createdAt ? new Date(quiz.createdAt).toLocaleDateString() : 'Unknown date'}</p>
          </div>
        </Card.Text>
        {isOwner && (
          <Card.Text as="div">
            <div className="my-3">
              <strong>Statistics:</strong>
              <p>Attempts: {quiz.attempts || 0}</p>
              <p>Average Score: {quiz.avgScore ? quiz.avgScore.toFixed(2) + '%' : 'N/A'}</p>
            </div>
          </Card.Text>
        )}
        <Row>
          <Col>
            {isOwner ? (
              <div className="d-flex gap-2">
                <Link to={`/quiz/${quiz._id}/edit`} className="btn btn-primary">
                  Edit Quiz
                </Link>
                <Link to={getQuizLink('view')} className="btn btn-info">
                  View Quiz
                </Link>
                <Button
                  variant="success"
                  onClick={handlePublish}
                  disabled={quiz.isPublished}
                >
                  {quiz.isPublished ? 'Published' : 'Publish Quiz'}
                </Button>
                <Button
                  variant="outline-danger"
                  onClick={() => navigate(`/quiz/${quiz._id}/delete`)}
                >
                  Delete Quiz
                </Button>
              </div>
            ) : (
              <Link to={getQuizLink()} className="btn btn-primary">
                Take Quiz
              </Link>
            )}
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
};

export default QuizCard; 