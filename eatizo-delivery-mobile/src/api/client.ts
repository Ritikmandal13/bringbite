import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_SERVER = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_SERVER}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    let message = 'Something went wrong';
    if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
      message = error.response.data.errors[0].msg || 'Validation error';
    } else if (error.response?.data?.message) {
      message = error.response.data.message;
    }
    return Promise.reject(message);
  }
);

export default api;
