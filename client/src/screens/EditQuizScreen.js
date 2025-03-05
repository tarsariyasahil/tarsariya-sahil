import React, { useState, useEffect } from 'react';
import { Form, Button, Row, Col, Card } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaPlus, FaTrashAlt } from 'react-icons/fa';
import Loader from '../components/Loader';
import Message from '../components/Message';

const EditQuizScreen = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [timeLimit, setTimeLimit] = useState(30);
  const [questions, setQuestions] = useState([]);
  const [isPublished, setIsPublished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { id } = useParams();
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

    const fetchQuiz = async () => {
      try {
        setLoading(true);

        const config = {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        };

        const { data } = await axios.get(
          `http://localhost:5000/api/quizzes/${id}`,
          config
        );

        // Check if user is the creator of the quiz
        if (data.createdBy._id !== userInfo._id && !userInfo.isAdmin) {
          toast.error('You are not authorized to edit this quiz');
          navigate('/');
          return;
        }

        // Set quiz data
        setTitle(data.title);
        setDescription(data.description);
        setCategory(data.category);
        setDifficulty(data.difficulty);
        setTimeLimit(data.timeLimit);
        setQuestions(data.questions);
        setIsPublished(data.isPublished);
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

    fetchQuiz();
  }, [id, navigate, userInfo]);

  const addQuestionHandler = () => {
    setQuestions([
      ...questions,
      {
        question: '',
        options: [
          { text: '', isCorrect: true },
          { text: '', isCorrect: false },
          { text: '', isCorrect: false },
          { text: '', isCorrect: false },
        ],
        points: 1,
      },
    ]);
  };

  const removeQuestionHandler = (index) => {
    if (questions.length === 1) {
      toast.error('You need at least one question');
      return;
    }
    const updatedQuestions = [...questions];
    updatedQuestions.splice(index, 1);
    setQuestions(updatedQuestions);
  };

  const handleQuestionChange = (index, field, value) => {
    const updatedQuestions = [...questions];
    updatedQuestions[index][field] = value;
    setQuestions(updatedQuestions);
  };

  const handleOptionChange = (questionIndex, optionIndex, field, value) => {
    const updatedQuestions = [...questions];
    updatedQuestions[questionIndex].options[optionIndex][field] = value;
    setQuestions(updatedQuestions);
  };

  const handleCorrectOptionChange = (questionIndex, optionIndex) => {
    const updatedQuestions = [...questions];
    // Set all options to false first
    updatedQuestions[questionIndex].options.forEach((option, idx) => {
      option.isCorrect = idx === optionIndex;
    });
    setQuestions(updatedQuestions);
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    // Validation
    if (!title || !description || !category) {
      toast.error('Please fill in all required fields');
      return;
    }

    for (let i = 0; i < questions.length; i++) {
      if (!questions[i].question.trim()) {
        toast.error(`Question ${i + 1} is empty`);
        return;
      }

      for (let j = 0; j < questions[i].options.length; j++) {
        if (!questions[i].options[j].text.trim()) {
          toast.error(`Option ${j + 1} in Question ${i + 1} is empty`);
          return;
        }
      }

      // Check if there's a correct answer
      const hasCorrectOption = questions[i].options.some(
        (option) => option.isCorrect
      );
      if (!hasCorrectOption) {
        toast.error(`Question ${i + 1} has no correct answer selected`);
        return;
      }
    }

    try {
      setLoading(true);
      setError(null);

      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.put(
        `http://localhost:5000/api/quizzes/${id}`,
        {
          title,
          description,
          category,
          difficulty,
          timeLimit,
          questions,
          isPublished,
        },
        config
      );

      setLoading(false);
      toast.success('Quiz updated successfully!');
      navigate(`/quiz/${data._id}`);
    } catch (error) {
      setError(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
      setLoading(false);
    }
  };

  return (
    <>
      <Button onClick={() => navigate(-1)} className="btn btn-light my-3">
        Go Back
      </Button>
      <Row>
        <Col>
          <h1>Edit Quiz</h1>
          {error && <Message variant="danger">{error}</Message>}
          {loading && <Loader />}
        </Col>
      </Row>

      {!loading && (
        <Form onSubmit={submitHandler}>
          <Row>
            <Col md={6}>
              <Form.Group controlId="title" className="mb-3">
                <Form.Label>Quiz Title</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter quiz title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="category" className="mb-3">
                <Form.Label>Category</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter category (e.g., Science, History)"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group controlId="description" className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              placeholder="Enter quiz description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </Form.Group>

          <Row>
            <Col md={4}>
              <Form.Group controlId="difficulty" className="mb-3">
                <Form.Label>Difficulty</Form.Label>
                <Form.Control
                  as="select"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </Form.Control>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group controlId="timeLimit" className="mb-3">
                <Form.Label>Time Limit (minutes)</Form.Label>
                <Form.Control
                  type="number"
                  min={1}
                  max={120}
                  value={timeLimit}
                  onChange={(e) => setTimeLimit(Number(e.target.value))}
                />
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group controlId="isPublished" className="mb-3">
                <Form.Label>Quiz Status</Form.Label>
                <Form.Check
                  type="switch"
                  label="Published"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                />
                <Form.Text className="text-muted">
                  Published quizzes are visible to all users
                </Form.Text>
              </Form.Group>
            </Col>
          </Row>

          <h2 className="mt-4">Questions</h2>

          {questions.map((question, questionIndex) => (
            <Card key={questionIndex} className="mb-4">
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Question {questionIndex + 1}</h5>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => removeQuestionHandler(questionIndex)}
                >
                  <FaTrashAlt />
                </Button>
              </Card.Header>
              <Card.Body>
                <Form.Group controlId={`question-${questionIndex}`} className="mb-3">
                  <Form.Label>Question</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter your question"
                    value={question.question}
                    onChange={(e) =>
                      handleQuestionChange(
                        questionIndex,
                        'question',
                        e.target.value
                      )
                    }
                    required
                  />
                </Form.Group>

                <Form.Group controlId={`points-${questionIndex}`} className="mb-3">
                  <Form.Label>Points</Form.Label>
                  <Form.Control
                    type="number"
                    min={1}
                    max={10}
                    value={question.points}
                    onChange={(e) =>
                      handleQuestionChange(
                        questionIndex,
                        'points',
                        Number(e.target.value)
                      )
                    }
                  />
                </Form.Group>

                <h6>Options (select one as correct):</h6>
                {question.options.map((option, optionIndex) => (
                  <Row key={optionIndex} className="mb-2">
                    <Col md={8}>
                      <Form.Group
                        controlId={`option-${questionIndex}-${optionIndex}`}
                      >
                        <Form.Control
                          type="text"
                          placeholder={`Option ${optionIndex + 1}`}
                          value={option.text}
                          onChange={(e) =>
                            handleOptionChange(
                              questionIndex,
                              optionIndex,
                              'text',
                              e.target.value
                            )
                          }
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={4} className="d-flex align-items-center">
                      <Form.Check
                        type="radio"
                        name={`correct-option-${questionIndex}`}
                        label="Correct Answer"
                        checked={option.isCorrect}
                        onChange={() =>
                          handleCorrectOptionChange(questionIndex, optionIndex)
                        }
                      />
                    </Col>
                  </Row>
                ))}
              </Card.Body>
            </Card>
          ))}

          <div className="text-center mb-4">
            <Button variant="outline-primary" onClick={addQuestionHandler}>
              <FaPlus className="me-2" /> Add More Questions
            </Button>
          </div>

          <Button type="submit" variant="primary" className="mb-5">
            Update Quiz
          </Button>
        </Form>
      )}
    </>
  );
};

export default EditQuizScreen; 