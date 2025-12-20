import axios from 'axios';

// Edit baseURL if your frontend proxies API requests elsewhere
const api = axios.create({
  baseURL: '/api/employee',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach JWT if present in localStorage (adjust to your auth flow)
api.interceptors.request.use(config => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
