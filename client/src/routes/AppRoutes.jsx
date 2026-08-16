import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Import Pages
import LandingPage from '../pages/LandingPage';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import UploadDataset from '../pages/UploadDataset';
import DataPreview from '../pages/DataPreview';
import AIInsights from '../pages/AIInsights';
import ChatWithData from '../pages/ChatWithData';
import Reports from '../pages/Reports';

// Import Protected Route Wrapper
import ProtectedRoute from '../components/common/ProtectedRoute';
import ErrorBoundary from '../components/common/ErrorBoundary';

const AppRoutes = () => {
  return (
    <ErrorBoundary>
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Internal Console Pages */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/upload" element={<ProtectedRoute><UploadDataset /></ProtectedRoute>} />
        <Route path="/preview/:datasetId" element={<ProtectedRoute><DataPreview /></ProtectedRoute>} />
        <Route path="/preview" element={<ProtectedRoute><DataPreview /></ProtectedRoute>} />
        <Route path="/insights/:datasetId" element={<ProtectedRoute><AIInsights /></ProtectedRoute>} />
        <Route path="/insights" element={<ProtectedRoute><AIInsights /></ProtectedRoute>} />
        <Route path="/chat/:datasetId" element={<ProtectedRoute><ChatWithData /></ProtectedRoute>} />
        <Route path="/chat" element={<ProtectedRoute><ChatWithData /></ProtectedRoute>} />
        <Route path="/reports/:datasetId" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ErrorBoundary>
  );
};

export default AppRoutes;
