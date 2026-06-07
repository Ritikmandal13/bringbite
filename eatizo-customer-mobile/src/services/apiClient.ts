import axios from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const getBaseUrl = () => {
    // Android emulator runs on 10.0.2.2, iOS simulator on localhost
    // For physical devices, you will need to replace this with your machine's local IP address
    if (Platform.OS === 'android') {
        return 'http://192.168.1.6:5000/api/customer';
    }
    return 'http://localhost:5000/api/customer';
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
