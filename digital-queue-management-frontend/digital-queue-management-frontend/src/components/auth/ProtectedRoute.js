import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export const ProtectedRoute = ({ children, requiredRole = null }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  // Compare roles case-insensitively to avoid mismatches like 'admin' vs 'ADMIN'
  if (requiredRole) {
    const userRole = (user.role || '').toString().toUpperCase();
    const required = requiredRole.toString().toUpperCase();
    if (userRole !== required) {
      return <Navigate to="/unauthorized" />;
    }
  }

  return children;
};