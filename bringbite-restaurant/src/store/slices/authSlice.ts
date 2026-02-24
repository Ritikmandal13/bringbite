import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Restaurant } from '../../services/auth.service';

interface AuthState {
  isAuthenticated: boolean;
  restaurant: Restaurant | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  isAuthenticated: !!localStorage.getItem('restaurant_token'),
  restaurant: (() => {
    const data = localStorage.getItem('restaurant_data');
    return data ? JSON.parse(data) : null;
  })(),
  token: localStorage.getItem('restaurant_token'),
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (state, action: PayloadAction<{ restaurant: Restaurant; token: string }>) => {
      state.isAuthenticated = true;
      state.restaurant = action.payload.restaurant;
      state.token = action.payload.token;
      state.loading = false;
      state.error = null;
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.isAuthenticated = false;
      state.loading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.restaurant = null;
      state.token = null;
      state.loading = false;
      state.error = null;
    },
    updateRestaurant: (state, action: PayloadAction<Restaurant>) => {
      state.restaurant = action.payload;
    },
  },
});

export const { loginStart, loginSuccess, loginFailure, logout, updateRestaurant } = authSlice.actions;
export default authSlice.reducer;
