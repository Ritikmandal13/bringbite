import { apiClient } from './apiClient';

export const orderService = {
    createOrder: async (orderData: any) => {
        return apiClient.post('/orders', orderData);
    },

    getOrders: async () => {
        return apiClient.get('/orders');
    },

    getOrderById: async (id: string) => {
        return apiClient.get(`/orders/${id}`);
    }
};
