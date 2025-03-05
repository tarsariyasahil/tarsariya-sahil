import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Table, Card, Row, Col, Badge, Pagination, Spinner } from 'react-bootstrap';
import axios from 'axios';
import { FaTrophy, FaMedal, FaStar } from 'react-icons/fa';
import Message from '../components/Message';

const LeaderboardScreen = () => {
  const { quizId } = useParams();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [userRank, setUserRank] = useState(null);
  const [userBestScore, setUserBestScore] = useState(null);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(
          `http://localhost:5000/api/leaderboard/${quizId}?page=${page}`
        );
        
        // Filter out entries with missing user data
        const validLeaderboardEntries = data.leaderboard.filter(entry => entry.user && entry.user.name);
        setLeaderboard(validLeaderboardEntries);
        
        setTotalPages(data.pages);
        setUserRank(data.userRank);
        setUserBestScore(data.userBestScore);
        setError(null);
      } catch (error) {
        setError(
          error.response?.data?.message || error.message || 'Error fetching leaderboard'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [quizId, page]);

  const getRankIcon = (rank) => {
    if (rank === 1) return <FaTrophy className="text-warning" />;
    if (rank === 2) return <FaMedal className="text-secondary" />;
    if (rank === 3) return <FaStar className="text-info" />;
    return null;
  };

  if (loading) return <Spinner animation="border" />;
  if (error) return <Message variant="danger">{error}</Message>;

  return (
    <div className="container py-4">
      <Row>
        <Col md={8} className="mx-auto">
          <Card className="mb-4">
            <Card.Header className="bg-primary text-white">
              <h3 className="mb-0">Quiz Leaderboard</h3>
            </Card.Header>
            <Card.Body>
              {userBestScore && (
                <div className="mb-4 p-3 bg-light rounded">
                  <h5>Your Best Score</h5>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <strong>Score:</strong> {userBestScore.percentageScore.toFixed(1)}%
                      <br />
                      <strong>Time:</strong> {userBestScore.timeTaken} minutes
                    </div>
                    {userRank && (
                      <Badge bg="primary" className="fs-5">
                        Rank #{userRank}
                      </Badge>
                    )}
                  </div>
                </div>
              )}

              {leaderboard.length > 0 ? (
                <>
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Player</th>
                        <th>Score</th>
                        <th>Time</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaderboard.map((entry, index) => (
                        <tr key={entry._id}>
                          <td className="text-center">
                            {getRankIcon(index + 1) || (
                              <span className="fw-bold">{index + 1}</span>
                            )}
                          </td>
                          <td>{entry.user?.name || 'Deleted User'}</td>
                          <td>{entry.percentageScore.toFixed(1)}%</td>
                          <td>{entry.timeTaken} minutes</td>
                          <td>{new Date(entry.date).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>

                  <div className="d-flex justify-content-center mt-4">
                    <Pagination>
                      <Pagination.First
                        onClick={() => setPage(1)}
                        disabled={page === 1}
                      />
                      <Pagination.Prev
                        onClick={() => setPage(page - 1)}
                        disabled={page === 1}
                      />
                      {[...Array(totalPages)].map((_, i) => (
                        <Pagination.Item
                          key={i + 1}
                          active={page === i + 1}
                          onClick={() => setPage(i + 1)}
                        >
                          {i + 1}
                        </Pagination.Item>
                      ))}
                      <Pagination.Next
                        onClick={() => setPage(page + 1)}
                        disabled={page === totalPages}
                      />
                      <Pagination.Last
                        onClick={() => setPage(totalPages)}
                        disabled={page === totalPages}
                      />
                    </Pagination>
                  </div>
                </>
              ) : (
                <div className="text-center py-4">
                  <p>No leaderboard entries yet. Be the first to complete this quiz!</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default LeaderboardScreen; 