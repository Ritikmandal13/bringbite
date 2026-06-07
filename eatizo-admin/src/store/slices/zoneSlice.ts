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
export interface Zone {
  id: string;
  name: string;
  slug: string;
  description?: string;
  country: string;
  state?: string;
  city: string;
  boundaries?: any; // GeoJSON
  centerLat?: number;
  centerLng?: number;
  unit: string;
  radius?: number;
  deliveryCharge: number;
  minOrderAmount: number;
  estimatedDeliveryTime?: number;
  isActive: boolean;
  priority: number;
  createdAt: string;
  updatedAt: string;
  _count?: {
    restaurant_zones: number;
    delivery_partner_zones: number;
  };
}

export interface CreateZoneData {
  name: string;
  city: string;
  country?: string;
  state?: string;
  description?: string;
  boundaries?: any;
  centerLat?: number;
  centerLng?: number;
  unit?: string;
  radius?: number;
  deliveryCharge?: number;
  minOrderAmount?: number;
  estimatedDeliveryTime?: number;
  priority?: number;
}

interface ZoneState {
  zones: Zone[];
  selectedZone: Zone | null;
  loading: boolean;
  error: string | null;
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

const initialState: ZoneState = {
  zones: [],
  selectedZone: null,
  loading: false,
  error: null,
  pagination: {
    total: 0,
    limit: 50,
    offset: 0,
    hasMore: false,
  },
};

// Async Thunks
export const fetchZones = createAsyncThunk(
  'zones/fetchAll',
  async (params: { search?: string; city?: string; isActive?: boolean; limit?: number; offset?: number } = {}) => {
    const queryParams = new URLSearchParams();
    if (params.search) queryParams.append('search', params.search);
    if (params.city) queryParams.append('city', params.city);
    if (params.isActive !== undefined) queryParams.append('isActive', params.isActive.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.offset) queryParams.append('offset', params.offset.toString());
    
    const response = await apiRequest(`/api/admin/zones?${queryParams.toString()}`);
    return response.data;
  }
);

export const fetchZoneById = createAsyncThunk(
  'zones/fetchById',
  async (id: string) => {
    const response = await apiRequest(`/api/admin/zones/${id}`);
    return response.data;
  }
);

export const createZone = createAsyncThunk(
  'zones/create',
  async (data: CreateZoneData) => {
    const response = await apiRequest('/api/admin/zones', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  }
);

export const updateZone = createAsyncThunk(
  'zones/update',
  async ({ id, data }: { id: string; data: Partial<CreateZoneData> }) => {
    const response = await apiRequest(`/api/admin/zones/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  }
);

export const deleteZone = createAsyncThunk(
  'zones/delete',
  async (id: string) => {
    await apiRequest(`/api/admin/zones/${id}`, {
      method: 'DELETE',
    });
    return id;
  }
);

export const fetchZoneRestaurants = createAsyncThunk(
  'zones/fetchRestaurants',
  async ({ id, limit, offset }: { id: string; limit?: number; offset?: number }) => {
    const queryParams = new URLSearchParams();
    if (limit) queryParams.append('limit', limit.toString());
    if (offset) queryParams.append('offset', offset.toString());
    
    const response = await apiRequest(`/api/admin/zones/${id}/restaurants?${queryParams.toString()}`);
    return response.data;
  }
);

export const assignRestaurantToZone = createAsyncThunk(
  'zones/assignRestaurant',
  async ({ zoneId, restaurantId }: { zoneId: string; restaurantId: string }) => {
    const response = await apiRequest(`/api/admin/zones/${zoneId}/restaurants`, {
      method: 'POST',
      body: JSON.stringify({ restaurantId }),
    });
    return response.data;
  }
);

export const removeRestaurantFromZone = createAsyncThunk(
  'zones/removeRestaurant',
  async ({ zoneId, restaurantId }: { zoneId: string; restaurantId: string }) => {
    await apiRequest(`/api/admin/zones/${zoneId}/restaurants/${restaurantId}`, {
      method: 'DELETE',
    });
    return { zoneId, restaurantId };
  }
);

export const fetchZoneDeliveryPartners = createAsyncThunk(
  'zones/fetchDeliveryPartners',
  async ({ id, limit, offset }: { id: string; limit?: number; offset?: number }) => {
    const queryParams = new URLSearchParams();
    if (limit) queryParams.append('limit', limit.toString());
    if (offset) queryParams.append('offset', offset.toString());
    
    const response = await apiRequest(`/api/admin/zones/${id}/delivery-partners?${queryParams.toString()}`);
    return response.data;
  }
);

export const assignDeliveryPartnerToZone = createAsyncThunk(
  'zones/assignDeliveryPartner',
  async ({ zoneId, deliveryPartnerId }: { zoneId: string; deliveryPartnerId: string }) => {
    const response = await apiRequest(`/api/admin/zones/${zoneId}/delivery-partners`, {
      method: 'POST',
      body: JSON.stringify({ deliveryPartnerId }),
    });
    return response.data;
  }
);

export const removeDeliveryPartnerFromZone = createAsyncThunk(
  'zones/removeDeliveryPartner',
  async ({ zoneId, deliveryPartnerId }: { zoneId: string; deliveryPartnerId: string }) => {
    await apiRequest(`/api/admin/zones/${zoneId}/delivery-partners/${deliveryPartnerId}`, {
      method: 'DELETE',
    });
    return { zoneId, deliveryPartnerId };
  }
);

export const fetchCities = createAsyncThunk(
  'zones/fetchCities',
  async () => {
    const response = await apiRequest('/api/admin/zones/cities');
    return response.data;
  }
);

// Slice
const zoneSlice = createSlice({
  name: 'zones',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setSelectedZone: (state, action: PayloadAction<Zone | null>) => {
      state.selectedZone = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Fetch Zones
    builder.addCase(fetchZones.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchZones.fulfilled, (state, action) => {
      state.loading = false;
      state.zones = action.payload.zones;
      state.pagination = action.payload.pagination;
    });
    builder.addCase(fetchZones.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to fetch zones';
    });

    // Fetch Zone By ID
    builder.addCase(fetchZoneById.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchZoneById.fulfilled, (state, action) => {
      state.loading = false;
      state.selectedZone = action.payload;
    });
    builder.addCase(fetchZoneById.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to fetch zone';
    });

    // Create Zone
    builder.addCase(createZone.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(createZone.fulfilled, (state, action) => {
      state.loading = false;
      state.zones.unshift(action.payload);
      state.pagination.total += 1;
    });
    builder.addCase(createZone.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to create zone';
    });

    // Update Zone
    builder.addCase(updateZone.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateZone.fulfilled, (state, action) => {
      state.loading = false;
      const index = state.zones.findIndex(z => z.id === action.payload.id);
      if (index !== -1) {
        state.zones[index] = action.payload;
      }
      if (state.selectedZone?.id === action.payload.id) {
        state.selectedZone = action.payload;
      }
    });
    builder.addCase(updateZone.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to update zone';
    });

    // Delete Zone
    builder.addCase(deleteZone.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(deleteZone.fulfilled, (state, action) => {
      state.loading = false;
      state.zones = state.zones.filter(z => z.id !== action.payload);
      state.pagination.total -= 1;
      if (state.selectedZone?.id === action.payload) {
        state.selectedZone = null;
      }
    });
    builder.addCase(deleteZone.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to delete zone';
    });
  },
});

export const { clearError, setSelectedZone } = zoneSlice.actions;
export default zoneSlice.reducer;
