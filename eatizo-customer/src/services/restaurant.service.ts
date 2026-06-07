import api from './api';

export interface Restaurant {
  id: string;
  businessName: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  latitude: number | null;
  longitude: number | null;
  type: string;
  phone?: string;
  profileImage?: string;
  bannerImage?: string;
  rating: number;
  reviewsCount: number;
  minDeliveryTime: number;
  maxDeliveryTime: number;
  averagePrice: number;
  cuisines?: string;
  minOrderAmount: number;
  menuItems?: MenuItem[];
  menu_items?: MenuItem[]; // backend returns snake_case
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  image: string;
  price: number;
  available: boolean;
  veg: boolean;
  popular: boolean;
  isTiffin: boolean;
  category: Category;       // camelCase (old)
  categories?: Category;    // snake_case (backend actual)
  customizations?: MenuCustomization[];
  menu_customizations?: MenuCustomization[]; // backend actual
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  sortOrder: number;
}

export interface MenuCustomization {
  id: string;
  name: string;
  price: number;
}

class RestaurantService {
  // Get all restaurants
  async getAllRestaurants(params?: {
    category?: string;
    search?: string;
    veg?: boolean;
  }) {
    const response = await api.get<{ success: boolean; data: Restaurant[] }>(
      '/customer/restaurants',
      { params }
    );
    return response.data.data;
  }

  // Get single restaurant with full menu
  async getRestaurantById(id: string) {
    const response = await api.get<{ success: boolean; data: Restaurant }>(
      `/customer/restaurants/${id}`
    );
    return response.data.data;
  }

  // Get menu items by category
  async getMenuByCategory(restaurantId: string, categorySlug?: string) {
    const response = await api.get<{ success: boolean; data: MenuItem[] }>(
      `/customer/restaurants/${restaurantId}/menu`,
      { params: { categorySlug } }
    );
    return response.data.data;
  }

  // Get all categories
  async getAllCategories() {
    const response = await api.get<{ success: boolean; data: Category[] }>(
      '/customer/categories'
    );
    return response.data.data;
  }

  // Get category with items
  async getCategoryBySlug(slug: string) {
    const response = await api.get<{ success: boolean; data: any }>(
      `/customer/categories/${slug}`
    );
    return response.data.data;
  }
}

export default new RestaurantService();
