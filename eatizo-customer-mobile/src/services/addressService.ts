import { apiClient } from './apiClient';

export const addressService = {
    /**
     * Fetches all saved addresses for the current user
     */
    getAddresses: async () => {
        return apiClient.get('/addresses');
    },

    /**
     * Saves a new address
     */
    createAddress: async (addressData: {
        type: string;
        address: string;
        deliveryInstructions?: string;
        lat: number;
        lng: number;
        isDefault?: boolean;
    }) => {
        return apiClient.post('/addresses', addressData);
    },

    /**
     * Deletes a saved address
     */
    deleteAddress: async (id: string) => {
        return apiClient.delete(`/addresses/${id}`);
    }
};
