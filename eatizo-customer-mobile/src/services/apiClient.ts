import axios from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_SERVER = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000';

const getBaseUrl = () => {
    // Android emulator runs on 10.0.2.2, iOS simulator on localhost
    // For physical devices, set EXPO_PUBLIC_API_URL in your .env
    if (Platform.OS === 'android' && !process.env.EXPO_PUBLIC_API_URL) {
        return 'http://10.0.2.2:5000/api/customer';
    }
    return `${API_SERVER}/api/customer`;
};

export const API_BASE_URL = getBaseUrl();

export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor (e.g., for adding tokens)
apiClient.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('userToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor (to unwrap data and handle errors globally)
apiClient.interceptors.response.use(
    (response) => response.data,
    (error) => {
        console.error('API Client Error:', error.response?.data || error.message);
        return Promise.reject(error.response?.data || error);
    }
);
