import React from 'react';
import { Card, Row, Col, ProgressBar } from 'react-bootstrap';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const QuizStats = ({ quiz }) => {
  const stats = quiz.stats || {};

  const chartData = {
    labels: ['Attempts', 'Average Score'],
    datasets: [
      {
        label: 'Quiz Performance',
        data: [stats.attempts || 0, stats.avgScore || 0],
        backgroundColor: ['rgba(54, 162, 235, 0.5)', 'rgba(75, 192, 192, 0.5)'],
        borderColor: ['rgba(54, 162, 235, 1)', 'rgba(75, 192, 192, 1)'],
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Quiz Performance Overview',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  return (
    <Card className="my-3">
      <Card.Header>
        <h4 className="mb-0">Quiz Statistics</h4>
      </Card.Header>
      <Card.Body>
        <Row>
          <Col md={6}>
            <div className="mb-4">
              <h5>Performance Overview</h5>
              <Line data={chartData} options={chartOptions} />
            </div>
          </Col>
          <Col md={6}>
            <div className="mb-4">
              <h5>Key Metrics</h5>
              <div className="d-flex justify-content-between mb-2">
                <span>Total Attempts</span>
                <span>{stats.attempts || 0}</span>
              </div>
              <ProgressBar
                variant="info"
                now={(stats.attempts || 0) * 10}
                max={100}
                className="mb-3"
              />
              <div className="d-flex justify-content-between mb-2">
                <span>Average Score</span>
                <span>{stats.avgScore ? stats.avgScore.toFixed(2) + '%' : 'N/A'}</span>
              </div>
              <ProgressBar
                variant="success"
                now={stats.avgScore || 0}
                max={100}
                className="mb-3"
              />
            </div>
            <div>
              <h5>Quiz Details</h5>
              <p>Created: {new Date(quiz.createdAt).toLocaleDateString()}</p>
              <p>Last Updated: {new Date(quiz.updatedAt).toLocaleDateString()}</p>
              <p>Status: {quiz.isPublished ? 'Published' : 'Draft'}</p>
              <p>Questions: {quiz.questions.length}</p>
              <p>Time Limit: {quiz.timeLimit} minutes</p>
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
};

export default QuizStats; 