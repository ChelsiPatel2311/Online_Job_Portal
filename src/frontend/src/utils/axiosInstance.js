import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor — attach token ───────────────────────────────────────
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor — handle 401 ───────────────────────────────────────
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // A failed login must stay on the form so the server message is shown —
      // redirecting here would reload the page and wipe that message.
      if (/\/auth\/login\b/.test(error.config?.url || '')) {
        return Promise.reject(error);
      }

      const userStr = localStorage.getItem('user');
      try {
        const user = userStr ? JSON.parse(userStr) : null;
        const staffRoles = ['admin', 'recruiter', 'coordinator'];
        if (user && staffRoles.includes(user.role)) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/staff-login';
          return Promise.reject(error);
        }
      } catch { /* ignore */ }
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
