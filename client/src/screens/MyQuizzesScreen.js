import React, { useState, useEffect } from 'react';
import { Row, Col, Button, Table, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaEdit, FaTrash, FaEye, FaPlus } from 'react-icons/fa';
import Loader from '../components/Loader';
import Message from '../components/Message';

const MyQuizzesScreen = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  // Check if user is logged in
  const userInfo = localStorage.getItem('userInfo')
    ? JSON.parse(localStorage.getItem('userInfo'))
    : null;

  useEffect(() => {
    if (!userInfo) {
      navigate('/login');
      return;
    }

    const fetchMyQuizzes = async () => {
      try {
        setLoading(true);

        const config = {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        };

        const { data } = await axios.get(
          'http://localhost:5000/api/quizzes/user/my-quizzes',
          config
        );

        setQuizzes(data);
        setLoading(false);
      } catch (error) {
        setError(
          error.response && error.response.data.message
            ? error.response.data.message
            : error.message
        );
        setLoading(false);
      }
    };

    fetchMyQuizzes();
  }, [navigate, userInfo]);

  const deleteHandler = async (id) => {
    if (window.confirm('Are you sure you want to delete this quiz?')) {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        };

        await axios.delete(`http://localhost:5000/api/quizzes/${id}`, config);
        
        // Remove deleted quiz from state
        setQuizzes(quizzes.filter((quiz) => quiz._id !== id));
        
        toast.success('Quiz deleted successfully');
      } catch (error) {
        toast.error(
          error.response && error.response.data.message
            ? error.response.data.message
            : error.message
        );
      }
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <>
      <Row className="align-items-center mb-4">
        <Col>
          <h1>My Quizzes</h1>
        </Col>
        <Col className="text-end">
          <Button
            as={Link}
            to="/create-quiz"
            className="my-3"
            variant="primary"
          >
            <FaPlus className="me-2" /> Create New Quiz
          </Button>
        </Col>
      </Row>

      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">{error}</Message>
      ) : quizzes.length === 0 ? (
        <Message>
          You haven't created any quizzes yet.{' '}
          <Link to="/create-quiz">Create your first quiz</Link>
        </Message>
      ) : (
        <Table striped bordered hover responsive className="table-sm">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Difficulty</th>
              <th>Created On</th>
              <th>Status</th>
              <th>Stats</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {quizzes.map((quiz) => (
              <tr key={quiz._id}>
                <td>{quiz.title}</td>
                <td>{quiz.category}</td>
                <td>
                  <Badge
                    bg={
                      quiz.difficulty === 'Easy'
                        ? 'success'
                        : quiz.difficulty === 'Medium'
                        ? 'warning'
                        : 'danger'
                    }
                  >
                    {quiz.difficulty}
                  </Badge>
                </td>
                <td>{formatDate(quiz.createdAt)}</td>
                <td>
                  <Badge bg={quiz.isPublished ? 'success' : 'secondary'}>
                    {quiz.isPublished ? 'Published' : 'Draft'}
                  </Badge>
                </td>
                <td>
                  <small>
                    Attempts: {quiz.attempts} <br />
                    Avg Score: {quiz.avgScore ? quiz.avgScore.toFixed(2) + '%' : 'N/A'}
                  </small>
                </td>
                <td>
                  <div className="d-flex justify-content-around">
                    <Button
                      variant="light"
                      className="btn-sm"
                      onClick={() => navigate(`/quiz/${quiz._id}`)}
                      title="View Quiz"
                    >
                      <FaEye />
                    </Button>
                    <Button
                      variant="light"
                      className="btn-sm"
                      onClick={() => navigate(`/edit-quiz/${quiz._id}`)}
                      title="Edit Quiz"
                    >
                      <FaEdit />
                    </Button>
                    <Button
                      variant="danger"
                      className="btn-sm"
                      onClick={() => deleteHandler(quiz._id)}
                      title="Delete Quiz"
                    >
                      <FaTrash />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
};

export default MyQuizzesScreen; 