import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Request interceptor to add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    try {
      const status = error.response?.status;
      const url = error.config?.url;
      if (status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      } else if (status === 403) {
        console.error('Access forbidden. Insufficient permissions.');
      } else if (status >= 500) {
        // Log full response and request to help debugging
        const debugInfo = {
          status: error.response?.status,
          statusText: error.response?.statusText,
          url,
          responseData: error.response?.data,
          request: {
            method: error.config?.method,
            headers: error.config?.headers,
            data: error.config?.data,
          },
        };
        console.error('Server error occurred', debugInfo);
        // Expose last API error for quick inspection in the browser console
        try {
          window.apiLastError = debugInfo;
          window.dispatchEvent(new CustomEvent('api.error', { detail: debugInfo }));
        } catch (e) {
          // ignore if running in non-browser environment
        }
      }
    } catch (loggingErr) {
      // If our logging throws, still fall back to default
      console.error('Error while logging axios error', loggingErr);
    }
    return Promise.reject(error);
  }
);

export default api;