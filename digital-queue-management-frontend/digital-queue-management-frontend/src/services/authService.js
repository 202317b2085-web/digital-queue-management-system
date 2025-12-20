import api from './api';
import { validateSignupForm, validateLoginForm } from '../utils/validators';

export const authService = {
  signup: async (userData) => {
    // Validate form data
    const validation = validateSignupForm(userData);
    if (!validation.valid) {
      const errorMsg = Object.values(validation.errors).join(', ');
      throw new Error(errorMsg);
    }

    try {
      const response = await api.post('/auth/signup', userData);
      if (response.data && response.data.token) {
        localStorage.setItem('token', response.data.token);
      }
      localStorage.setItem('user', JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Signup failed';
      throw new Error(errorMessage);
    }
  },

  login: async (username, password) => {
    // Validate form data
    const validation = validateLoginForm(username, password);
    if (!validation.valid) {
      const errorMsg = Object.values(validation.errors).join(', ');
      throw new Error(errorMsg);
    }

    try {
      const response = await api.post('/auth/login', { username, password });
      if (response.data && response.data.token) {
        localStorage.setItem('token', response.data.token);
      }
      localStorage.setItem('user', JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Invalid credentials';
      throw new Error(errorMessage);
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },

  updateUserProfile: async (userId, userData) => {
    try {
      const response = await api.put(`/auth/users/${userId}`, userData);
      localStorage.setItem('user', JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update profile';
      throw new Error(errorMessage);
    }
  },

  forgotPassword: async (email) => {
    if (!email || email.trim() === '') {
      throw new Error('Email is required');
    }
    try {
      const response = await api.post('/auth/forgot-password', { email });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to process forgot password request';
      throw new Error(errorMessage);
    }
  },

  resetPassword: async (resetToken, newPassword, confirmPassword) => {
    if (!resetToken || resetToken.trim() === '') {
      throw new Error('Reset token is required');
    }
    if (!newPassword || newPassword.trim() === '') {
      throw new Error('New password is required');
    }
    if (!confirmPassword || confirmPassword.trim() === '') {
      throw new Error('Password confirmation is required');
    }
    if (newPassword !== confirmPassword) {
      throw new Error('Passwords do not match');
    }
    if (newPassword.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }

    try {
      const response = await api.post('/auth/reset-password', {
        resetToken,
        newPassword,
        confirmPassword
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to reset password';
      throw new Error(errorMessage);
    }
  },
};