import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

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
  payouts: {
    availableBalance: number;
    totalEarned: number;
    totalWithdrawn: number;
    history: any[];
    isLoading: boolean;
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
  payouts: {
    availableBalance: 0,
    totalEarned: 0,
    totalWithdrawn: 0,
    history: [],
    isLoading: false,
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
  async (_, { rejectWithValue }) => {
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
  async (_, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/delivery/orders/history?limit=20');
      return extractData(response);
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

// ─── Payout Actions ────────────────────────────────────────────────────────

export const fetchPayoutBalance = createAsyncThunk(
  'rider/fetchPayoutBalance',
  async (_, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/delivery/payouts/balance');
      return extractData(response);
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const requestPayout = createAsyncThunk(
  'rider/requestPayout',
  async (amount: number, { rejectWithValue }) => {
    try {
      const response: any = await api.post('/delivery/payouts/request', { amount });
      return extractData(response);
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const fetchPayoutHistory = createAsyncThunk(
  'rider/fetchPayoutHistory',
  async (_, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/delivery/payouts/history');
      return extractData(response);
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const cancelPayout = createAsyncThunk(
  'rider/cancelPayout',
  async (payoutId: string, { rejectWithValue }) => {
    try {
      const response: any = await api.delete(`/delivery/payouts/${payoutId}`);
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
  async (_, { rejectWithValue }) => {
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
      })

      // ─── Payout Actions ────────────────────────────────────────────────

      // Fetch Payout Balance
      .addCase(fetchPayoutBalance.pending, (state) => {
        state.payouts.isLoading = true;
      })
      .addCase(fetchPayoutBalance.fulfilled, (state, action) => {
        state.payouts.isLoading = false;
        state.payouts.availableBalance = action.payload?.availableBalance || 0;
        state.payouts.totalEarned = action.payload?.totalEarned || 0;
        state.payouts.totalWithdrawn = action.payload?.totalWithdrawn || 0;
      })
      .addCase(fetchPayoutBalance.rejected, (state) => {
        state.payouts.isLoading = false;
      })

      // Request Payout
      .addCase(requestPayout.pending, (state) => {
        state.payouts.isLoading = true;
        state.error = null;
      })
      .addCase(requestPayout.fulfilled, (state) => {
        state.payouts.isLoading = false;
      })
      .addCase(requestPayout.rejected, (state, action) => {
        state.payouts.isLoading = false;
        state.error = action.payload as string;
      })

      // Fetch Payout History
      .addCase(fetchPayoutHistory.pending, (state) => {
        state.payouts.isLoading = true;
      })
      .addCase(fetchPayoutHistory.fulfilled, (state, action) => {
        state.payouts.isLoading = false;
        state.payouts.history = action.payload?.payouts || [];
      })
      .addCase(fetchPayoutHistory.rejected, (state) => {
        state.payouts.isLoading = false;
      })

      // Cancel Payout
      .addCase(cancelPayout.fulfilled, (state, action) => {
        // Remove cancelled payout from history
        state.payouts.history = state.payouts.history.filter(
          (p: any) => p.id !== action.meta.arg
        );
      });
  },
});

export const { clearRiderError } = riderSlice.actions;
export default riderSlice.reducer;
