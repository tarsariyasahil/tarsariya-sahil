import React, { useState, useEffect } from 'react';
import { Row, Col, Form, Button } from 'react-bootstrap';
import axios from 'axios';
import QuizCard from '../components/QuizCard';
import Loader from '../components/Loader';
import Message from '../components/Message';

const HomeScreen = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [totalQuizzes, setTotalQuizzes] = useState(0);

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        setLoading(true);
        setError(null);
        const { data } = await axios.get(
          `http://localhost:5000/api/quizzes?keyword=${searchKeyword}&category=${category}&difficulty=${difficulty}&pageNumber=${page}`
        );
        
        if (data) {
          setQuizzes(data.quizzes || []);
          setPages(data.pages || 1);
          setTotalQuizzes(data.totalQuizzes || 0);
          
          // Extract unique categories for the filter
          if (data.quizzes) {
            const uniqueCategories = [...new Set(data.quizzes.map(quiz => quiz.category))];
            setCategories(uniqueCategories);
          }
        } else {
          setQuizzes([]);
          setPages(1);
          setTotalQuizzes(0);
        }
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching quizzes:', error);
        setError(error.response?.data?.message || error.message);
        setQuizzes([]);
        setPages(1);
        setTotalQuizzes(0);
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, [searchKeyword, category, difficulty, page]);

  const submitHandler = (e) => {
    e.preventDefault();
    setPage(1); // Reset to first page when applying new filters
  };

  return (
    <>
      <h1>Available Quizzes</h1>
      <p>Test your knowledge with our collection of quizzes</p>

      <Row className="mb-4">
        <Col md={12}>
          <Form onSubmit={submitHandler} className="d-flex flex-wrap">
            <Col md={4} className="pe-2 mb-2">
              <Form.Control
                type="text"
                name="q"
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="Search quizzes..."
                className="mr-sm-2"
              />
            </Col>
            <Col md={3} className="pe-2 mb-2">
              <Form.Control
                as="select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((cat, index) => (
                  <option key={index} value={cat}>
                    {cat}
                  </option>
                ))}
              </Form.Control>
            </Col>
            <Col md={3} className="pe-2 mb-2">
              <Form.Control
                as="select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option value="">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </Form.Control>
            </Col>
            <Col md={2} className="mb-2">
              <Button type="submit" variant="primary" className="w-100">
                Filter
              </Button>
            </Col>
          </Form>
        </Col>
      </Row>

      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">{error}</Message>
      ) : (
        <>
          <Row>
            {quizzes.map((quiz) => (
              <Col key={quiz._id} sm={12} md={6} lg={4} xl={4}>
                <QuizCard quiz={quiz} />
              </Col>
            ))}
          </Row>
          {quizzes.length === 0 && (
            <Message>No quizzes found. Try different filters.</Message>
          )}
          {pages > 1 && (
            <Row className="mt-4">
              <Col md={12}>
                <div className="d-flex justify-content-center">
                  {[...Array(pages).keys()].map((x) => (
                    <Button
                      key={x + 1}
                      variant={page === x + 1 ? 'primary' : 'outline-primary'}
                      className="mx-1"
                      onClick={() => setPage(x + 1)}
                    >
                      {x + 1}
                    </Button>
                  ))}
                </div>
              </Col>
            </Row>
          )}
          <Row className="mt-2">
            <Col md={12}>
              <p className="text-center text-muted">
                Showing {quizzes.length} of {totalQuizzes} quizzes
              </p>
            </Col>
          </Row>
        </>
      )}
    </>
  );
};

export default HomeScreen; 