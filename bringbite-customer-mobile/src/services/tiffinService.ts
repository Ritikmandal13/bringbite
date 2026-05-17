import { apiClient } from './apiClient';

export const tiffinService = {
    /**
     * Lists all tiffin providers
     */
    getTiffinProviders: async () => {
        return apiClient.get('/tiffin');
    },

    /**
     * Gets details of a specific tiffin provider
     */
    getTiffinProvider: async (id: string) => {
        return apiClient.get(`/tiffin/${id}`);
    },

    /**
     * Subscribes to a tiffin plan
     */
    subscribeToPlan: async (subscriptionData: any) => {
        return apiClient.post('/tiffin/subscribe', subscriptionData);
    },

    /**
     * Gets my active tiffin subscriptions
     */
    getMySubscriptions: async () => {
        return apiClient.get('/tiffin/my-subscriptions');
    },

    /**
     * Pauses a subscription
     */
    pauseSubscription: async (id: string) => {
        return apiClient.patch(`/tiffin/subscriptions/${id}/pause`);
    },

    /**
     * Resumes a subscription
     */
    resumeSubscription: async (id: string) => {
        return apiClient.patch(`/tiffin/subscriptions/${id}/resume`);
    },

    /**
     * Cancels a subscription
     */
    cancelSubscription: async (id: string) => {
        return apiClient.delete(`/tiffin/subscriptions/${id}`);
    }
};
