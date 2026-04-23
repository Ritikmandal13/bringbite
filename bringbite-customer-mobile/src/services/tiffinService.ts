import { apiClient } from './apiClient';

export const tiffinService = {
    getTiffinProviders: async () => {
        return apiClient.get('/tiffin/providers');
    },

    getTiffinPlans: async (providerId: string) => {
        return apiClient.get(`/tiffin/providers/${providerId}/plans`);
    },

    subscribeToPlan: async (subscriptionData: any) => {
        return apiClient.post('/tiffin/subscribe', subscriptionData);
    },

    getActiveSubscriptions: async () => {
        return apiClient.get('/tiffin/subscriptions/active');
    }
};
