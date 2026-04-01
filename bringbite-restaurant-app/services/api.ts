import axios from 'axios';
import { store } from '../store/store';

const API_BASE_URL = 'http://10.0.2.2:5000/api'; // Android emulator → localhost
// For physical device, use your machine's local IP: 'http://192.168.x.x:5000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = store.getState().auth.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      store.dispatch({ type: 'auth/logout' });
    }
    return Promise.reject(err);
  }
);

export default api;
