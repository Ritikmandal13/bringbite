import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../api/client';
import { RootState } from '../store';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatar?: string;
  status: string;
  isAvailable: boolean;
  isVerified: boolean;
  vehicleType?: string;
  vehicleNumber?: string;
  city?: string;
  state?: string;
  aadharNumber?: string;
  panNumber?: string;
  zone?: string;
  walletBalance?: number;
  rating?: number;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

// Helper to handle API responses consistently
const extractData = (response: any) => {
    if (response && response.data) return response.data;
    return response;
};

export const requestOtp = createAsyncThunk(
  'auth/requestOtp',
  async (phone: string, { rejectWithValue }) => {
    try {
      const response: any = await api.post('/delivery/auth/send-otp', { phone });
      return extractData(response);
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const verifyOtp = createAsyncThunk(
  'auth/verifyOtp',
  async (payload: { phone: string; otp: string }, { rejectWithValue }) => {
    try {
      const response: any = await api.post('/delivery/auth/verify-otp', payload);
      const data = extractData(response);
      if (data.token) await AsyncStorage.setItem('token', data.token);
      return data;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async (credentials: any, { rejectWithValue }) => {
    // Dummy login for testing
    if (
      (credentials.email === 'test@test.com' && credentials.password === 'password') ||
      (credentials.email === '1234567890' && credentials.password === '123456')
    ) {
      console.log('Using dummy login credentials');
      return {
        token: 'dummy-token-123',
        partner: {
          id: 'rider-123',
          fullName: 'Test Rider',
          email: 'test@test.com',
          phone: '1234567890',
          status: 'active',
          isAvailable: true,
          isVerified: true,
          vehicleType: 'Bike',
          vehicleNumber: 'TEST-001'
        }
      };
    }

    // Dummy login for testing/demo
    if (credentials.isTest) {
      console.log('Using dummy test login credentials');
      return {
        token: credentials.token || 'dummy-token-456',
        partner: {
          id: credentials.id || 'DEL0000456',
          fullName: credentials.fullName || 'New Partner',
          email: credentials.email || '',
          phone: credentials.phone || '0000000000',
          status: 'pending',
          isAvailable: false,
          isVerified: false,
          vehicleType: credentials.vehicleType || 'Bike',
          vehicleNumber: credentials.vehicleNumber || '',
          city: credentials.city || '',
          state: credentials.state || '',
          aadharNumber: credentials.aadharNumber || '',
          panNumber: credentials.panNumber || '',
          zone: credentials.zone || 'Not assigned',
          avatar: credentials.avatar || null,
          walletBalance: 0,
          rating: 0
        }
      };
    }

    try {
      const response: any = await api.post('/delivery/auth/login', credentials);
      const data = extractData(response);
      if (data.token) await AsyncStorage.setItem('token', data.token);
      return data;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const register = createAsyncThunk(
  'auth/register',
  async (userData: any, { rejectWithValue }) => {
    try {
      const response: any = await api.post('/delivery/auth/register', userData);
      const data = extractData(response);
      if (data.token) await AsyncStorage.setItem('token', data.token);
      return data;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const getMe = createAsyncThunk(
  'auth/getMe',
  async (_, { getState, rejectWithValue }) => {
    const state = getState() as RootState;
    if (state.auth.token === 'dummy-token-123') {
      return {
        partner: {
          id: 'rider-123',
          fullName: 'Test Rider',
          email: 'test@test.com',
          phone: '1234567890',
          status: 'active',
          isAvailable: true,
          isVerified: true
        }
      };
    }

    if (state.auth.token === 'dummy-token-456') {
      return {
        partner: {
          id: 'rider-456',
          fullName: 'New Partner',
          email: 'new@test.com',
          phone: '0000000000',
          status: 'pending',
          isAvailable: false,
          isVerified: false
        }
      };
    }

    try {
      const response: any = await api.get('/delivery/auth/me');
      return extractData(response);
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      AsyncStorage.removeItem('token');
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload?.partner || null;
        state.token = action.payload?.token || null;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Request OTP
      .addCase(requestOtp.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(requestOtp.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(requestOtp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Verify OTP
      .addCase(verifyOtp.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyOtp.fulfilled, (state, action) => {
        state.isLoading = false;
        if (!action.payload.isNewUser && action.payload.token) {
          state.isAuthenticated = true;
          state.user = action.payload.partner || null;
          state.token = action.payload.token || null;
        }
      })
      .addCase(verifyOtp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Register
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload?.partner || null;
        state.token = action.payload?.token || null;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Get Me
      .addCase(getMe.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getMe.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload?.partner || null;
      })
      .addCase(getMe.rejected, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
        AsyncStorage.removeItem('token');
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
