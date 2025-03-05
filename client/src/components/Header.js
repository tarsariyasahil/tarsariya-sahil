import React from 'react';
import { Navbar, Nav, Container, NavDropdown } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaTrophy, FaMedal, FaSignOutAlt } from 'react-icons/fa';

const Header = () => {
  // For now, let's use a simple state to track if user is logged in (will replace with Redux later)
  const userInfo = JSON.parse(localStorage.getItem('userInfo')) || null;
  const navigate = useNavigate();

  const logoutHandler = () => {
    localStorage.removeItem('userInfo');
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <header className="header-main">
      <Navbar bg="transparent" variant="dark" expand="lg" collapseOnSelect className="custom-navbar">
        <Container>
          <LinkContainer to="/">
            <Navbar.Brand className="brand-logo">
              <i className="fas fa-brain brand-icon"></i>
              <span className="brand-text">Quiz Master</span>
              <span className="brand-dot">.</span>
            </Navbar.Brand>
          </LinkContainer>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto nav-links">
              <LinkContainer to="/">
                <Nav.Link className="nav-link-custom">
                  <i className="fas fa-home nav-icon"></i> Home
                </Nav.Link>
              </LinkContainer>

              {userInfo ? (
                <>
                  <LinkContainer to="/create-quiz">
                    <Nav.Link className="nav-link-custom">
                      <i className="fas fa-plus-circle nav-icon"></i> Create Quiz
                    </Nav.Link>
                  </LinkContainer>
                  <LinkContainer to="/achievements">
                    <Nav.Link className="nav-link-custom">
                      <FaTrophy className="me-1" />
                      Achievements
                    </Nav.Link>
                  </LinkContainer>
                  <NavDropdown 
                    title={
                      <span>
                        <FaUser className="me-1" />
                        {userInfo.name}
                      </span>
                    } 
                    id="username" 
                    className="custom-dropdown"
                  >
                    <LinkContainer to="/user-profile">
                      <NavDropdown.Item className="dropdown-item-custom">
                        <FaMedal className="me-1" />
                        My Progress
                      </NavDropdown.Item>
                    </LinkContainer>
                    <LinkContainer to="/profile">
                      <NavDropdown.Item className="dropdown-item-custom">
                        <FaUser className="me-1" />
                        Settings
                      </NavDropdown.Item>
                    </LinkContainer>
                    <NavDropdown.Divider />
                    <NavDropdown.Item onClick={logoutHandler} className="dropdown-item-custom">
                      <FaSignOutAlt className="me-1" />
                      Logout
                    </NavDropdown.Item>
                  </NavDropdown>
                </>
              ) : (
                <>
                  <LinkContainer to="/login">
                    <Nav.Link className="nav-link-custom login-btn">
                      <i className="fas fa-sign-in-alt nav-icon"></i> Sign In
                    </Nav.Link>
                  </LinkContainer>
                  <LinkContainer to="/register">
                    <Nav.Link className="nav-link-custom">
                      Register
                    </Nav.Link>
                  </LinkContainer>
                </>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </header>
  );
};

export default Header; 