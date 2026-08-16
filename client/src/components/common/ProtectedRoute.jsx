import React from 'react';
import { Navigate } from 'react-router-dom';
import authService from '../../services/authService';

const ProtectedRoute = ({ children }) => {
  const isAuth = authService.isAuthenticated();

  if (!isAuth) {
    // Redirect to login page if no auth token is found
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
