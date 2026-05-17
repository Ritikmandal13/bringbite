import { apiClient } from './apiClient';

export const restaurantService = {
    /**
     * Get all approved restaurants
     * @param category Optional category slug to filter
     * @param veg Optional 'true' to filter pure veg
     */
    getAllRestaurants: async (category?: string, veg?: boolean) => {
        let queryParams = new URLSearchParams();
        if (category) queryParams.append('category', category);
        if (veg !== undefined) queryParams.append('veg', String(veg));
        
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
        return apiClient.get(`/restaurants${queryString}`);
    },
    
    /**
     * Get a specific restaurant by ID with its menu
     */
    getRestaurantById: async (id: string) => {
        return apiClient.get(`/restaurants/${id}`);
    },
    
    /**
     * Get menu for a specific restaurant, optionally filtered by category
     */
    getRestaurantMenu: async (id: string, categorySlug?: string) => {
        let queryParams = new URLSearchParams();
        if (categorySlug) queryParams.append('categorySlug', categorySlug);
        
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
        return apiClient.get(`/restaurants/${id}/menu${queryString}`);
    },
    
    /**
     * Get all categories
     */
    getCategories: async () => {
        return apiClient.get('/categories');
    }
};
