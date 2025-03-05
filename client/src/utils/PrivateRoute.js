import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const PrivateRoute = ({ children }) => {
  const location = useLocation();
  
  // Check if user is logged in
  const token = localStorage.getItem('token');
  const userInfo = localStorage.getItem('userInfo')
    ? JSON.parse(localStorage.getItem('userInfo'))
    : null;

  console.log('PrivateRoute check:', {
    hasToken: !!token,
    hasUserInfo: !!userInfo,
    location: location.pathname
  });

  if (!token || !userInfo) {
    // Redirect to login but save the attempted url
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default PrivateRoute; 