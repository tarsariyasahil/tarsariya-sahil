import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';

const Footer = () => {
  return (
    <footer>
      <Container>
        <Row>
          <Col className="text-center">
            <div className="footer-content">
              <p className="footer-brand">Quiz Master &copy; {new Date().getFullYear()}</p>
              <p className="footer-tagline">Test your knowledge with our interactive quizzes</p>
            </div>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer; 