import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Production-ready API Client with Axios Interceptors
 */
const API_SERVER = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: `${API_SERVER}/api`,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request Interceptor: Attach Bearer Token
apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('restaurant_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle Global Errors (like 401)
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Handle Unauthorized - Clear session and redirect if needed
      await AsyncStorage.multiRemove(['restaurant_token', 'restaurant_data']);
      // Optional: Trigger a logout event or use a callback
    }
    return Promise.reject(error);
  }
);

export default apiClient;

