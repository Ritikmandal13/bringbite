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

// ==================== Types ====================

export interface Coupon {
  id: string;
  code: string;
  discountType: 'Percentage' | 'Fixed';
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number | null;
  expiryDate: string | null;
  usageCount: number;
  status: 'active' | 'expired';
  createdAt: string;
  updatedAt: string;
}

export interface CreateCouponData {
  code: string;
  discountType: 'Percentage' | 'Fixed';
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number | null;
  expiryDate?: string | null;
  status?: string;
}

export interface Campaign {
  id: string;
  title: string;
  banner: string;
  activeZones: string;
  duration: string;
  status: 'active' | 'paused' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface CreateCampaignData {
  title: string;
  banner: string;
  activeZones: string;
  duration: string;
  status?: string;
}

interface PromotionsState {
  coupons: Coupon[];
  campaigns: Campaign[];
  loading: boolean;
  error: string | null;
  couponsPagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
  campaignsPagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

const initialState: PromotionsState = {
  coupons: [],
  campaigns: [],
  loading: false,
  error: null,
  couponsPagination: {
    total: 0,
    limit: 50,
    offset: 0,
    hasMore: false,
  },
  campaignsPagination: {
    total: 0,
    limit: 50,
    offset: 0,
    hasMore: false,
  },
};

// ==================== Coupon Thunks ====================

export const fetchCoupons = createAsyncThunk(
  'promotions/fetchCoupons',
  async (params: { search?: string; status?: string; limit?: number; offset?: number } = {}) => {
    const queryParams = new URLSearchParams();
    if (params.search) queryParams.append('search', params.search);
    if (params.status) queryParams.append('status', params.status);
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.offset) queryParams.append('offset', params.offset.toString());

    const response = await apiRequest(`/api/admin/promotions/coupons?${queryParams.toString()}`);
    return response.data;
  }
);

export const createCoupon = createAsyncThunk(
  'promotions/createCoupon',
  async (data: CreateCouponData) => {
    const response = await apiRequest('/api/admin/promotions/coupons', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  }
);

export const updateCoupon = createAsyncThunk(
  'promotions/updateCoupon',
  async ({ id, data }: { id: string; data: Partial<CreateCouponData> }) => {
    const response = await apiRequest(`/api/admin/promotions/coupons/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  }
);

export const deleteCoupon = createAsyncThunk(
  'promotions/deleteCoupon',
  async (id: string) => {
    await apiRequest(`/api/admin/promotions/coupons/${id}`, {
      method: 'DELETE',
    });
    return id;
  }
);

export const toggleCouponStatus = createAsyncThunk(
  'promotions/toggleCouponStatus',
  async (id: string) => {
    const response = await apiRequest(`/api/admin/promotions/coupons/${id}/toggle`, {
      method: 'PATCH',
    });
    return response.data;
  }
);

// ==================== Campaign Thunks ====================

export const fetchCampaigns = createAsyncThunk(
  'promotions/fetchCampaigns',
  async (params: { search?: string; status?: string; limit?: number; offset?: number } = {}) => {
    const queryParams = new URLSearchParams();
    if (params.search) queryParams.append('search', params.search);
    if (params.status) queryParams.append('status', params.status);
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.offset) queryParams.append('offset', params.offset.toString());

    const response = await apiRequest(`/api/admin/promotions/campaigns?${queryParams.toString()}`);
    return response.data;
  }
);

export const createCampaign = createAsyncThunk(
  'promotions/createCampaign',
  async (data: CreateCampaignData) => {
    const response = await apiRequest('/api/admin/promotions/campaigns', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  }
);

export const updateCampaign = createAsyncThunk(
  'promotions/updateCampaign',
  async ({ id, data }: { id: string; data: Partial<CreateCampaignData> }) => {
    const response = await apiRequest(`/api/admin/promotions/campaigns/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  }
);

export const deleteCampaign = createAsyncThunk(
  'promotions/deleteCampaign',
  async (id: string) => {
    await apiRequest(`/api/admin/promotions/campaigns/${id}`, {
      method: 'DELETE',
    });
    return id;
  }
);

export const toggleCampaignStatus = createAsyncThunk(
  'promotions/toggleCampaignStatus',
  async (id: string) => {
    const response = await apiRequest(`/api/admin/promotions/campaigns/${id}/toggle`, {
      method: 'PATCH',
    });
    return response.data;
  }
);

// ==================== Slice ====================

const promotionsSlice = createSlice({
  name: 'promotions',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // ---- Fetch Coupons ----
    builder.addCase(fetchCoupons.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchCoupons.fulfilled, (state, action) => {
      state.loading = false;
      state.coupons = action.payload.coupons;
      state.couponsPagination = action.payload.pagination;
    });
    builder.addCase(fetchCoupons.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to fetch coupons';
    });

    // ---- Create Coupon ----
    builder.addCase(createCoupon.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(createCoupon.fulfilled, (state, action) => {
      state.loading = false;
      state.coupons.unshift(action.payload);
      state.couponsPagination.total += 1;
    });
    builder.addCase(createCoupon.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to create coupon';
    });

    // ---- Update Coupon ----
    builder.addCase(updateCoupon.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateCoupon.fulfilled, (state, action) => {
      state.loading = false;
      const index = state.coupons.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.coupons[index] = action.payload;
      }
    });
    builder.addCase(updateCoupon.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to update coupon';
    });

    // ---- Delete Coupon ----
    builder.addCase(deleteCoupon.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(deleteCoupon.fulfilled, (state, action) => {
      state.loading = false;
      state.coupons = state.coupons.filter(c => c.id !== action.payload);
      state.couponsPagination.total -= 1;
    });
    builder.addCase(deleteCoupon.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to delete coupon';
    });

    // ---- Toggle Coupon Status ----
    builder.addCase(toggleCouponStatus.fulfilled, (state, action) => {
      const index = state.coupons.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.coupons[index] = action.payload;
      }
    });

    // ---- Fetch Campaigns ----
    builder.addCase(fetchCampaigns.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchCampaigns.fulfilled, (state, action) => {
      state.loading = false;
      state.campaigns = action.payload.campaigns;
      state.campaignsPagination = action.payload.pagination;
    });
    builder.addCase(fetchCampaigns.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to fetch campaigns';
    });

    // ---- Create Campaign ----
    builder.addCase(createCampaign.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(createCampaign.fulfilled, (state, action) => {
      state.loading = false;
      state.campaigns.unshift(action.payload);
      state.campaignsPagination.total += 1;
    });
    builder.addCase(createCampaign.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to create campaign';
    });

    // ---- Update Campaign ----
    builder.addCase(updateCampaign.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateCampaign.fulfilled, (state, action) => {
      state.loading = false;
      const index = state.campaigns.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.campaigns[index] = action.payload;
      }
    });
    builder.addCase(updateCampaign.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to update campaign';
    });

    // ---- Delete Campaign ----
    builder.addCase(deleteCampaign.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(deleteCampaign.fulfilled, (state, action) => {
      state.loading = false;
      state.campaigns = state.campaigns.filter(c => c.id !== action.payload);
      state.campaignsPagination.total -= 1;
    });
    builder.addCase(deleteCampaign.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to delete campaign';
    });

    // ---- Toggle Campaign Status ----
    builder.addCase(toggleCampaignStatus.fulfilled, (state, action) => {
      const index = state.campaigns.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.campaigns[index] = action.payload;
      }
    });
  },
});

export const { clearError } = promotionsSlice.actions;
export default promotionsSlice.reducer;
