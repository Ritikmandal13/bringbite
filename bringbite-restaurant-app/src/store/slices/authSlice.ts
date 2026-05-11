import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '@/services/apiClient';

interface AuthState {
  token: string | null;
  restaurant: any | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  token: null,
  restaurant: null,
  loading: false,
  error: null,
};

export const loginRestaurant = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      // Demo credentials - bypass API
      if (credentials.email === 'demo@bringbite.com' && credentials.password === 'demo123') {
        const demoRestaurant = {
          id: 'demo-001',
          businessName: 'Demo Restaurant',
          email: 'demo@bringbite.com',
          phone: '9876543210',
          address: 'Sector 18, Noida',
          city: 'Noida',
          isActive: true,
          status: 'APPROVED',
          type: 'RESTAURANT',
        };
        const demoToken = 'demo-token-12345';
        await AsyncStorage.setItem('restaurant_token', demoToken);
        await AsyncStorage.setItem('restaurant_data', JSON.stringify(demoRestaurant));
        return { token: demoToken, restaurant: demoRestaurant };
      }

      const res = await apiClient.post('/restaurant/auth/login', credentials);
      const { token, restaurant } = res.data.data;
      await AsyncStorage.setItem('restaurant_token', token);
      await AsyncStorage.setItem('restaurant_data', JSON.stringify(restaurant));
      return { token, restaurant };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Login failed');
    }
  }
);

export const restoreSession = createAsyncThunk(
  'auth/restoreSession',
  async (_, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('restaurant_token');
      const restaurantStr = await AsyncStorage.getItem('restaurant_data');
      if (!token || !restaurantStr) return rejectWithValue('No session');
      return { token, restaurant: JSON.parse(restaurantStr) };
    } catch {
      return rejectWithValue('Failed to restore session');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.token = null;
      state.restaurant = null;
      AsyncStorage.multiRemove(['restaurant_token', 'restaurant_data']);
    },
    setAuth: (state, action: PayloadAction<{ token: string; restaurant: any }>) => {
      state.token = action.payload.token;
      state.restaurant = action.payload.restaurant;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginRestaurant.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(loginRestaurant.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.restaurant = action.payload.restaurant;
      })
      .addCase(loginRestaurant.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.restaurant = action.payload.restaurant;
      });
  },
});

export const { logout, setAuth } = authSlice.actions;
export default authSlice.reducer;
