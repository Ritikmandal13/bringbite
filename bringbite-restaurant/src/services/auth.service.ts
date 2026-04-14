import api from './api';

export interface RegisterData {
  email: string;
  password: string;
  businessName: string;
  ownerName: string;
  phone: string;
  type: 'RESTAURANT' | 'TIFFIN';
  address: string;
  city: string;
  state: string;
  pincode: string;
  gstNumber?: string;
  fssaiNumber?: string;
  panNumber?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface Restaurant {
  id: string;
  email: string;
  businessName: string;
  ownerName: string;
  phone: string;
  type: 'RESTAURANT' | 'TIFFIN';
  address: string;
  city: string;
  state: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  gstNumber?: string;
  fssaiNumber?: string;
  panNumber?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  isEmailVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  status: string;
  message: string;
  data: {
    restaurant: Restaurant;
    token: string;
  };
}

class AuthService {
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/restaurant/auth/register', data);
    return response.data;
  }

  async registerWithFormData(formData: FormData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/restaurant/auth/register', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }

  async login(data: LoginData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/restaurant/auth/login', data);
    
    // Store token and user data
    if (response.data.data.token) {
      localStorage.setItem('restaurant_token', response.data.data.token);
      localStorage.setItem('restaurant_data', JSON.stringify(response.data.data.restaurant));
    }
    
    return response.data;
  }

  async getProfile(): Promise<{ status: string; data: { restaurant: Restaurant } }> {
    const response = await api.get('/restaurant/auth/profile');
    
    // Update stored user data
    if (response.data.data.restaurant) {
      localStorage.setItem('restaurant_data', JSON.stringify(response.data.data.restaurant));
    }
    
    return response.data;
  }

  logout(): void {
    localStorage.removeItem('restaurant_token');
    localStorage.removeItem('restaurant_data');
  }

  getStoredRestaurant(): Restaurant | null {
    const data = localStorage.getItem('restaurant_data');
    return data ? JSON.parse(data) : null;
  }

  getToken(): string | null {
    return localStorage.getItem('restaurant_token');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

export default new AuthService();
