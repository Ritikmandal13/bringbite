import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

// API Configuration
const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';

// API Helper
const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const token = localStorage.getItem('adminToken');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(url, { ...options, headers });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'API request failed');
  }

  return data;
};

// Types
export interface Restaurant {
  id: string;
  email: string;
  businessName: string;
  ownerName: string;
  phone: string;
  type: 'RESTAURANT' | 'TIFFIN';
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  isActive: boolean;
  address: string;
  city: string;
  createdAt: string;
  _count?: {
    menu_items: number;
    orders: number;
  };
}

export interface CreateRestaurantData {
  email: string;
  password: string;
  businessName: string;
  ownerName: string;
  phone: string;
  type?: 'RESTAURANT' | 'TIFFIN';
  address: string;
  city: string;
  state?: string;
  pincode: string;
  shopNo?: string;
  floor?: string;
  landmark?: string;
  profileImage?: string;
  panNumber?: string;
  panName?: string;
  gstNumber?: string;
  fssaiNumber?: string;
  fssaiExpiry?: string;
  accountHolderName?: string;
  accountNumber?: string;
  ifscCode?: string;
  accountType?: string;
  bankName?: string;
  latitude?: number;
  longitude?: number;
}

interface RestaurantState {
  restaurants: Restaurant[];
  currentRestaurant: Restaurant | null;
  loading: boolean;
  error: string | null;
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

const initialState: RestaurantState = {
  restaurants: [],
  currentRestaurant: null,
  loading: false,
  error: null,
  pagination: {
    total: 0,
    limit: 20,
    offset: 0,
    hasMore: false,
  },
};

// Async Thunks
export const fetchRestaurants = createAsyncThunk(
  'restaurant/fetchAll',
  async (params: { search?: string; status?: string; type?: string; limit?: number; offset?: number }) => {
    const queryParams = new URLSearchParams();
    if (params.search) queryParams.append('search', params.search);
    if (params.status) queryParams.append('status', params.status);
    if (params.type) queryParams.append('type', params.type);
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.offset) queryParams.append('offset', params.offset.toString());
    
    const response = await apiRequest(`/api/admin/restaurants?${queryParams.toString()}`);
    return response.data;
  }
);

export const createRestaurant = createAsyncThunk(
  'restaurant/create',
  async (data: CreateRestaurantData) => {
    const response = await apiRequest('/api/admin/restaurants', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  }
);

export const updateRestaurantStatus = createAsyncThunk(
  'restaurant/updateStatus',
  async ({ id, status }: { id: string; status: string }) => {
    const response = await apiRequest(`/api/admin/restaurants/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return response.data;
  }
);

export const deleteRestaurant = createAsyncThunk(
  'restaurant/delete',
  async (id: string) => {
    await apiRequest(`/api/admin/restaurants/${id}`, {
      method: 'DELETE',
    });
    return id;
  }
);

// Slice
const restaurantSlice = createSlice({
  name: 'restaurant',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentRestaurant: (state) => {
      state.currentRestaurant = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch Restaurants
    builder.addCase(fetchRestaurants.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchRestaurants.fulfilled, (state, action: PayloadAction<{ restaurants: Restaurant[]; pagination: any }>) => {
      state.loading = false;
      state.restaurants = action.payload.restaurants;
      state.pagination = action.payload.pagination;
    });
    builder.addCase(fetchRestaurants.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to fetch restaurants';
    });

    // Create Restaurant
    builder.addCase(createRestaurant.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(createRestaurant.fulfilled, (state, action: PayloadAction<Restaurant>) => {
      state.loading = false;
      state.restaurants.unshift(action.payload);
      state.pagination.total += 1;
    });
    builder.addCase(createRestaurant.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to create restaurant';
    });

    // Update Status
    builder.addCase(updateRestaurantStatus.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateRestaurantStatus.fulfilled, (state, action: PayloadAction<Restaurant>) => {
      state.loading = false;
      const index = state.restaurants.findIndex(r => r.id === action.payload.id);
      if (index !== -1) {
        state.restaurants[index] = action.payload;
      }
    });
    builder.addCase(updateRestaurantStatus.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to update status';
    });

    // Delete Restaurant
    builder.addCase(deleteRestaurant.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(deleteRestaurant.fulfilled, (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.restaurants = state.restaurants.filter(r => r.id !== action.payload);
      state.pagination.total -= 1;
    });
    builder.addCase(deleteRestaurant.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to delete restaurant';
    });
  },
});

export const { clearError, clearCurrentRestaurant } = restaurantSlice.actions;
export default restaurantSlice.reducer;
