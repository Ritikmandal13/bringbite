import { apiClient } from './apiClient';

export const authService = {
    /**
     * Sends an OTP to the given phone number
     */
    sendOtp: async (phone: string) => {
        return apiClient.post('/auth/send-otp', { phone });
    },
    
    /**
     * Verifies the OTP for the given phone number
     */
    verifyOtp: async (phone: string, otp: string) => {
        return apiClient.post('/auth/verify-otp', { phone, otp });
    },

    /**
     * Sets up the user profile (name and email)
     */
    setupProfile: async (name: string, email: string) => {
        return apiClient.post('/auth/setup-profile', { name, email });
    },

    /**
     * Fetches the current user profile
     */
    getProfile: async () => {
        return apiClient.get('/auth/profile');
    }
};
