import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to add auth token to requests
api.interceptors.request.use(
  (config) => {
    const userInfo = localStorage.getItem('userInfo')
      ? JSON.parse(localStorage.getItem('userInfo'))
      : null;

    if (userInfo && userInfo.token) {
      config.headers.Authorization = `Bearer ${userInfo.token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// User API calls
export const login = async (email, password) => {
  const { data } = await api.post('/users/login', { email, password });
  return data;
};

export const register = async (name, email, password) => {
  const { data } = await api.post('/users', { name, email, password });
  return data;
};

export const getUserProfile = async () => {
  const { data } = await api.get('/users/profile');
  return data;
};

export const updateUserProfile = async (userData) => {
  const { data } = await api.put('/users/profile', userData);
  return data;
};

// Quiz API calls
export const getQuizzes = async (keyword = '', category = '', difficulty = '', pageNumber = '') => {
  const { data } = await api.get(
    `/quizzes?keyword=${keyword}&category=${category}&difficulty=${difficulty}&pageNumber=${pageNumber}`
  );
  return data;
};

export const getQuizById = async (id, mode = '') => {
  const { data } = await api.get(`/quizzes/${id}${mode ? `?mode=${mode}` : ''}`);
  return data;
};

export const createQuiz = async (quizData) => {
  const { data } = await api.post('/quizzes', quizData);
  return data;
};

export const updateQuiz = async (id, quizData) => {
  const { data } = await api.put(`/quizzes/${id}`, quizData);
  return data;
};

export const deleteQuiz = async (id) => {
  const { data } = await api.delete(`/quizzes/${id}`);
  return data;
};

export const submitQuiz = async (id, answers) => {
  const { data } = await api.post(`/quizzes/${id}/submit`, { answers });
  return data;
};

export const getMyQuizzes = async () => {
  const { data } = await api.get('/quizzes/user/my-quizzes');
  return data;
};

export default api; 