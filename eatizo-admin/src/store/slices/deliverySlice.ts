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
export interface DeliveryPartner {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  avatar?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  zone?: string;
  aadharNumber?: string;
  panNumber?: string;
  drivingLicenseNumber?: string;
  vehicleType: string;
  vehicleNumber?: string;
  vehicleBrand?: string;
  vehicleModel?: string;
  jobType?: string;
  signupMethod?: string;
  phoneVerified: boolean;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  isAvailable: boolean;
  isVerified: boolean;
  isActive: boolean;
  totalDeliveries: number;
  totalEarnings: number;
  rating: number;
  totalRatings: number;
  createdAt: string;
  updatedAt: string;
}

interface DeliveryState {
  pendingPartners: DeliveryPartner[];
  approvedPartners: DeliveryPartner[];
  deniedPartners: DeliveryPartner[];
  selectedPartner: DeliveryPartner | null;
  filterOptions: {
    zones: string[];
    jobTypes: string[];
    vehicleTypes: string[];
  };
  loading: boolean;
  error: string | null;
}

const initialState: DeliveryState = {
  pendingPartners: [],
  approvedPartners: [],
  deniedPartners: [],
  selectedPartner: null,
  filterOptions: {
    zones: [],
    jobTypes: [],
    vehicleTypes: []
  },
  loading: false,
  error: null,
};

// Async Thunks
export const fetchFilterOptions = createAsyncThunk(
  'delivery/fetchFilterOptions',
  async (status: string = 'PENDING', { rejectWithValue }) => {
    try {
      const response = await apiRequest(`/api/admin/delivery/filter-options?status=${status}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchPendingPartners = createAsyncThunk(
  'delivery/fetchPending',
  async (filters: { zone?: string; jobType?: string; vehicleType?: string } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (filters?.zone && filters.zone !== 'all') params.append('zone', filters.zone);
      if (filters?.jobType && filters.jobType !== 'all') params.append('jobType', filters.jobType);
      if (filters?.vehicleType && filters.vehicleType !== 'all') params.append('vehicleType', filters.vehicleType);
      
      const queryString = params.toString();
      const endpoint = `/api/admin/delivery/pending${queryString ? `?${queryString}` : ''}`;
      
      const response = await apiRequest(endpoint);
      return response.data.requests || response.data.partners || [];
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchApprovedPartners = createAsyncThunk(
  'delivery/fetchApproved',
  async (filters: { zone?: string; jobType?: string; vehicleType?: string } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (filters?.zone && filters.zone !== 'all') params.append('zone', filters.zone);
      if (filters?.jobType && filters.jobType !== 'all') params.append('jobType', filters.jobType);
      if (filters?.vehicleType && filters.vehicleType !== 'all') params.append('vehicleType', filters.vehicleType);
      
      const queryString = params.toString();
      const endpoint = `/api/admin/delivery/approved${queryString ? `?${queryString}` : ''}`;
      
      const response = await apiRequest(endpoint);
      return response.data.partners || [];
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchDeniedPartners = createAsyncThunk(
  'delivery/fetchDenied',
  async (filters: { zone?: string; jobType?: string; vehicleType?: string } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (filters?.zone && filters.zone !== 'all') params.append('zone', filters.zone);
      if (filters?.jobType && filters.jobType !== 'all') params.append('jobType', filters.jobType);
      if (filters?.vehicleType && filters.vehicleType !== 'all') params.append('vehicleType', filters.vehicleType);
      
      const queryString = params.toString();
      const endpoint = `/api/admin/delivery/denied${queryString ? `?${queryString}` : ''}`;
      
      const response = await apiRequest(endpoint);
      return response.data.partners || [];
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchPartnerById = createAsyncThunk(
  'delivery/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiRequest(`/api/admin/delivery/${id}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const approvePartner = createAsyncThunk(
  'delivery/approve',
  async (id: string, { rejectWithValue, dispatch }) => {
    try {
      const response = await apiRequest(`/api/admin/delivery/${id}/approve`, {
        method: 'POST',
      });
      // Refresh both pending and approved lists
      dispatch(fetchPendingPartners());
      dispatch(fetchApprovedPartners());
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const rejectPartner = createAsyncThunk(
  'delivery/reject',
  async ({ id, reason }: { id: string; reason?: string }, { rejectWithValue, dispatch }) => {
    try {
      const response = await apiRequest(`/api/admin/delivery/${id}/reject`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      });
      // Refresh pending and denied lists
      dispatch(fetchPendingPartners());
      dispatch(fetchDeniedPartners());
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const suspendPartner = createAsyncThunk(
  'delivery/suspend',
  async ({ id, reason }: { id: string; reason?: string }, { rejectWithValue, dispatch }) => {
    try {
      const response = await apiRequest(`/api/admin/delivery/${id}/suspend`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      });
      dispatch(fetchApprovedPartners());
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const deletePartner = createAsyncThunk(
  'delivery/delete',
  async (id: string, { rejectWithValue, dispatch }) => {
    try {
      await apiRequest(`/api/admin/delivery/${id}`, {
        method: 'DELETE',
      });
      dispatch(fetchPendingPartners());
      dispatch(fetchApprovedPartners());
      dispatch(fetchDeniedPartners());
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// Slice
const deliverySlice = createSlice({
  name: 'delivery',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setSelectedPartner: (state, action: PayloadAction<DeliveryPartner | null>) => {
      state.selectedPartner = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Fetch Filter Options
    builder
      .addCase(fetchFilterOptions.fulfilled, (state, action) => {
        state.filterOptions = action.payload;
      });

    // Fetch Pending
    builder
      .addCase(fetchPendingPartners.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPendingPartners.fulfilled, (state, action) => {
        state.loading = false;
        state.pendingPartners = action.payload;
      })
      .addCase(fetchPendingPartners.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch Approved
    builder
      .addCase(fetchApprovedPartners.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchApprovedPartners.fulfilled, (state, action) => {
        state.loading = false;
        state.approvedPartners = action.payload;
      })
      .addCase(fetchApprovedPartners.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch Denied
    builder
      .addCase(fetchDeniedPartners.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDeniedPartners.fulfilled, (state, action) => {
        state.loading = false;
        state.deniedPartners = action.payload;
      })
      .addCase(fetchDeniedPartners.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch By ID
    builder
      .addCase(fetchPartnerById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPartnerById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedPartner = action.payload;
      })
      .addCase(fetchPartnerById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Approve
    builder
      .addCase(approvePartner.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(approvePartner.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(approvePartner.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Reject
    builder
      .addCase(rejectPartner.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(rejectPartner.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(rejectPartner.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Suspend
    builder
      .addCase(suspendPartner.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(suspendPartner.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(suspendPartner.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete
    builder
      .addCase(deletePartner.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deletePartner.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(deletePartner.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setSelectedPartner } = deliverySlice.actions;
export default deliverySlice.reducer;
