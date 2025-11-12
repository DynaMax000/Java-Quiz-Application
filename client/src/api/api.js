import axios from 'axios';
import { notify } from '../components/Notification';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration and errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Token expired or invalid
      const currentPath = window.location.pathname;
      
      // Only show notification and redirect if not already on login/register pages
      if (currentPath !== '/login' && currentPath !== '/register') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        notify.error('Your session has expired. Please login again.');
        
        // Redirect to login after a short delay
        setTimeout(() => {
          window.location.href = '/login';
        }, 1500);
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

// Quiz API
export const quizAPI = {
  getAll: (teacherId) => api.get('/quizzes', { params: { teacherId } }),
  getById: (id) => api.get(`/quizzes/${id}`),
  create: (data) => api.post('/quizzes', data),
  update: (id, data) => api.put(`/quizzes/${id}`, data),
  delete: (id) => api.delete(`/quizzes/${id}`),
  export: (id) => api.get(`/quizzes/${id}/export`, { responseType: 'blob' }),
};

// Attempt API
export const attemptAPI = {
  startQuiz: (quizId) => api.post(`/quizzes/${quizId}/start`),
  submitQuiz: (quizId, answers) => api.post(`/quizzes/${quizId}/submit`, { answers }),
  autosave: (quizId, answers) => api.post(`/quizzes/${quizId}/autosave`, answers),
  getMyAttempts: () => api.get('/attempts'),
  getAttemptById: (id) => api.get(`/attempts/${id}`),
  getQuizAttempts: (quizId) => api.get(`/quizzes/${quizId}/attempts`),
};

// Question Bank API
export const questionBankAPI = {
  list: (params) => api.get('/question-bank/items', { params }), // supports ?q=search&type=MULTIPLE_CHOICE
  getRandom: (params) => api.get('/question-bank/random', { params }), // ?count=5&type=SHORT_ANSWER
  create: (question) => api.post('/question-bank/items', question),
  update: (id, question) => api.put(`/question-bank/items/${id}`, question),
  delete: (id) => api.delete(`/question-bank/items/${id}`),
  importToQuiz: (quizId, itemIds) => api.post(`/quizzes/${quizId}/import-bank`, { itemIds }),
  importRandomToQuiz: (quizId, count, type) => api.post(`/quizzes/${quizId}/import-bank-random`, { count, type }),
};

export default api;
