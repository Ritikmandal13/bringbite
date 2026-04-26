import api from './api';

export interface Deal {
  id: string;
  name: string;
  description: string;
  image: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  veg: boolean;
  popular: boolean;
  restaurantId: string;
  restaurant: {
    id: string;
    businessName: string;
    profileImage?: string;
  };
  categories: {
    id: string;
    name: string;
    slug: string;
  };
}

export const dealsService = {
  getDeals: async (params?: { category?: string; veg?: boolean }) => {
    const response = await api.get('/customer/restaurants/deals', { params });
    return response.data.data as Deal[];
  }
};
