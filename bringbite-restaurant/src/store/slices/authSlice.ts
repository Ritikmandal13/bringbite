import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface RestaurantUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  restaurantName: string;
  restaurantId: string;
}

interface AuthState {
  user: RestaurantUser | null;
  isAuthenticated: boolean;
  loading: boolean;
}

const initialState: AuthState = {
  user: (() => {
    const savedUser = localStorage.getItem('bringbite_restaurant_user');
    if (savedUser) {
      return JSON.parse(savedUser);
    }
    // Default demo user
    return {
      id: '1',
      name: 'Arjun Malhotra',
      email: 'arjun@example.com',
      phone: '+91 9876543210',
      restaurantName: 'Spice Garden',
      restaurantId: 'rest_001'
    };
  })(),
  isAuthenticated: true,
  loading: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action: PayloadAction<RestaurantUser>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.loading = false;
      localStorage.setItem('bringbite_restaurant_user', JSON.stringify(action.payload));
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      localStorage.removeItem('bringbite_restaurant_user');
    },
    updateProfile: (state, action: PayloadAction<Partial<RestaurantUser>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        localStorage.setItem('bringbite_restaurant_user', JSON.stringify(state.user));
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
  },
});

export const { loginSuccess, logout, updateProfile, setLoading } = authSlice.actions;
export default authSlice.reducer;
