import { apiClient } from './apiClient';

export const authService = {
    login: async (credentials: any) => {
        return apiClient.post('/auth/login', credentials);
    },

    register: async (userData: any) => {
        return apiClient.post('/auth/register', userData);
    },

    getProfile: async () => {
        return apiClient.get('/auth/profile');
    },
    
    // Address management
    getAddresses: async () => {
        return apiClient.get('/addresses');
    },
    
    addAddress: async (addressData: any) => {
        return apiClient.post('/addresses', addressData);
    },
    
    deleteAddress: async (id: string) => {
        return apiClient.delete(`/addresses/${id}`);
    }
};
