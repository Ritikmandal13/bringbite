import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/client';

interface RiderStats {
  totalDeliveries: number;
  totalEarnings: number;
  rating: number;
}

interface RiderState {
  isOnline: boolean;
  currentTask: any | null;
  availableTasks: any[];
  orderHistory: any[];
  earningsHistory: any[];
  performanceStats: any | null;
  stats: RiderStats;
  earnings: {
    today: number;
    todayDeliveries: number;
    week: number;
    weekDeliveries: number;
    month: number;
    monthDeliveries: number;
  };
  isLoading: boolean;
  earningsLoading: boolean;
  statsLoading: boolean;
  error: string | null;
}

const initialState: RiderState = {
  isOnline: false,
  currentTask: null,
  availableTasks: [],
  orderHistory: [],
  earningsHistory: [],
  performanceStats: null,
  stats: {
    totalDeliveries: 0,
    totalEarnings: 0,
    rating: 0,
  },
  earnings: {
    today: 0,
    todayDeliveries: 0,
    week: 0,
    weekDeliveries: 0,
    month: 0,
    monthDeliveries: 0,
  },
  isLoading: false,
  earningsLoading: false,
  statsLoading: false,
  error: null,
};

// Helper for consistency
const extractData = (response: any) => {
    if (response && response.data) return response.data;
    return response;
};

// ─── Async Thunks ─────────────────────────────────────────────────────────────

export const toggleAvailability = createAsyncThunk(
  'rider/toggleAvailability',
  async (_, { rejectWithValue }) => {
    try {
      const response: any = await api.patch('/delivery/profile/availability');
      return extractData(response);
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const fetchAvailableTasks = createAsyncThunk(
  'rider/fetchAvailableTasks',
  async (_, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/delivery/orders/available');
      return extractData(response);
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const fetchActiveTask = createAsyncThunk(
  'rider/fetchActiveTask',
  async (_, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/delivery/orders/active');
      return extractData(response);
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const acceptTask = createAsyncThunk(
  'rider/acceptTask',
  async (orderId: string, { rejectWithValue }) => {
    try {
      const response: any = await api.post(`/delivery/orders/${orderId}/accept`);
      return extractData(response);
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const confirmStartup = createAsyncThunk(
  'rider/confirmPickup',
  async (orderId: string, { rejectWithValue }) => {
    try {
      const response: any = await api.post(`/delivery/orders/${orderId}/pickup`);
      return extractData(response);
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const confirmDelivery = createAsyncThunk(
  'rider/confirmDelivery',
  async (orderId: string, { rejectWithValue }) => {
    try {
      const response: any = await api.post(`/delivery/orders/${orderId}/deliver`);
      return extractData(response);
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const fetchSummary = createAsyncThunk(
  'rider/fetchSummary',
  async (_, { getState, rejectWithValue }) => {
    const state = getState() as any;
    if (state.auth.token === 'dummy-token-123') {
      return {
        summary: { totalDeliveries: 154, totalEarnings: 24500, rating: 4.8 },
        today: { amount: 1250, deliveries: 8 },
        thisWeek: { amount: 8400, deliveries: 42 },
        thisMonth: { amount: 24500, deliveries: 154 }
      };
    }
    try {
      const response: any = await api.get('/delivery/earnings/summary');
      return extractData(response);
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const fetchOrderHistory = createAsyncThunk(
  'rider/fetchOrderHistory',
  async (_, { getState, rejectWithValue }) => {
    const state = getState() as any;
    if (state.auth.token === 'dummy-token-123') {
      return {
        orders: [
          { id: 'ORD001', restaurant: { businessName: 'Pizza Hut' }, customerName: 'John Doe', deliveryEarningAmount: 45, deliveryStatus: 'DELIVERED', deliveredAt: new Date().toISOString() },
          { id: 'ORD002', restaurant: { businessName: 'Burger King' }, customerName: 'Jane Smith', deliveryEarningAmount: 35, deliveryStatus: 'DELIVERED', deliveredAt: new Date().toISOString() },
          { id: 'ORD003', restaurant: { businessName: 'KFC' }, customerName: 'Mike Johnson', deliveryEarningAmount: 50, deliveryStatus: 'DELIVERED', deliveredAt: new Date().toISOString() }
        ]
      };
    }
    try {
      const response: any = await api.get('/delivery/orders/history?limit=20');
      return extractData(response);
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const fetchEarningsHistory = createAsyncThunk(
  'rider/fetchEarningsHistory',
  async (_, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/delivery/earnings/history?limit=30');
      return extractData(response);
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const fetchStats = createAsyncThunk(
  'rider/fetchStats',
  async (_, { getState, rejectWithValue }) => {
    const state = getState() as any;
    if (state.auth.token === 'dummy-token-123') {
      return {
        acceptanceRate: 98,
        cancellationRate: 2,
        onTimeDelivery: 95,
        averageRating: 4.8
      };
    }
    try {
      const response: any = await api.get('/delivery/profile/stats');
      return extractData(response);
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const riderSlice = createSlice({
  name: 'rider',
  initialState,
  reducers: {
    clearRiderError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Toggle Availability
      .addCase(toggleAvailability.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(toggleAvailability.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isOnline = action.payload?.isAvailable || false;
      })
      .addCase(toggleAvailability.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Fetch Available Tasks
      .addCase(fetchAvailableTasks.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchAvailableTasks.fulfilled, (state, action) => {
        state.isLoading = false;
        state.availableTasks = action.payload?.orders || [];
      })
      .addCase(fetchAvailableTasks.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Fetch Active Task
      .addCase(fetchActiveTask.fulfilled, (state, action) => {
        state.currentTask = action.payload?.order || null;
      })

      // Accept Task
      .addCase(acceptTask.fulfilled, (state, action) => {
        state.currentTask = action.payload?.order || null;
        if (action.payload?.order?.id) {
          state.availableTasks = state.availableTasks.filter(t => t.id !== action.payload.order.id);
        }
      })

      // Confirm Pickup
      .addCase(confirmStartup.fulfilled, (state, action) => {
        state.currentTask = action.payload?.order || null;
      })

      // Confirm Delivery
      .addCase(confirmDelivery.fulfilled, (state, action) => {
        state.currentTask = null;
        if (action.payload?.stats) {
          state.stats = {
            ...state.stats,
            totalDeliveries: action.payload.stats.totalDeliveries,
            totalEarnings: action.payload.stats.totalEarnings
          };
        }
      })

      // Fetch Summary
      .addCase(fetchSummary.fulfilled, (state, action) => {
        if (action.payload?.summary) {
          state.stats = {
            totalDeliveries: action.payload.summary.totalDeliveries,
            totalEarnings: action.payload.summary.totalEarnings,
            rating: action.payload.summary.rating,
          };
        }
        state.earnings = {
          today: action.payload?.today?.amount || 0,
          todayDeliveries: action.payload?.today?.deliveries || 0,
          week: action.payload?.thisWeek?.amount || 0,
          weekDeliveries: action.payload?.thisWeek?.deliveries || 0,
          month: action.payload?.thisMonth?.amount || 0,
          monthDeliveries: action.payload?.thisMonth?.deliveries || 0,
        };
      })

      // Fetch Order History
      .addCase(fetchOrderHistory.fulfilled, (state, action) => {
        state.orderHistory = action.payload?.orders || [];
      })

      // Fetch Earnings History
      .addCase(fetchEarningsHistory.pending, (state) => {
        state.earningsLoading = true;
      })
      .addCase(fetchEarningsHistory.fulfilled, (state, action) => {
        state.earningsLoading = false;
        state.earningsHistory = action.payload?.earnings || [];
      })
      .addCase(fetchEarningsHistory.rejected, (state) => {
        state.earningsLoading = false;
      })

      // Fetch Performance Stats
      .addCase(fetchStats.pending, (state) => {
        state.statsLoading = true;
      })
      .addCase(fetchStats.fulfilled, (state, action) => {
        state.statsLoading = false;
        state.performanceStats = action.payload || null;
      })
      .addCase(fetchStats.rejected, (state) => {
        state.statsLoading = false;
      });
  },
});

export const { clearRiderError } = riderSlice.actions;
export default riderSlice.reducer;
