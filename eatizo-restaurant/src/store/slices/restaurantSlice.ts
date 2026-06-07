import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface RestaurantInfo {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  cuisine: string[];
  rating: number;
  totalOrders: number;
  isOpen: boolean;
  openingTime: string;
  closingTime: string;
}

interface RestaurantState {
  info: RestaurantInfo | null;
  stats: {
    todayOrders: number;
    todayRevenue: number;
    activeOrders: number;
    avgRating: number;
  };
}

const initialState: RestaurantState = {
  info: {
    id: 'rest_001',
    name: 'Spice Garden',
    address: 'Sector 45, Gurgaon',
    phone: '+91 9876543210',
    email: 'contact@spicegarden.com',
    cuisine: ['North Indian', 'Chinese', 'Continental'],
    rating: 4.5,
    totalOrders: 1250,
    isOpen: true,
    openingTime: '10:00 AM',
    closingTime: '11:00 PM',
  },
  stats: {
    todayOrders: 45,
    todayRevenue: 25000,
    activeOrders: 8,
    avgRating: 4.5,
  },
};

const restaurantSlice = createSlice({
  name: 'restaurant',
  initialState,
  reducers: {
    updateRestaurantInfo: (state, action: PayloadAction<Partial<RestaurantInfo>>) => {
      if (state.info) {
        state.info = { ...state.info, ...action.payload };
      }
    },
    toggleRestaurantStatus: (state) => {
      if (state.info) {
        state.info.isOpen = !state.info.isOpen;
      }
    },
    updateStats: (state, action: PayloadAction<Partial<RestaurantState['stats']>>) => {
      state.stats = { ...state.stats, ...action.payload };
    },
  },
});

export const { updateRestaurantInfo, toggleRestaurantStatus, updateStats } = restaurantSlice.actions;
export default restaurantSlice.reducer;
