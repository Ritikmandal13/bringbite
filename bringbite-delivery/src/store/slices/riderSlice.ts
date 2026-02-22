import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface RiderStats {
  totalDeliveries: number;
  totalEarnings: number;
  rating: number;
  completionRate: number;
}

interface RiderState {
  isOnline: boolean;
  currentTask: any | null;
  stats: RiderStats;
  earnings: {
    today: number;
    week: number;
    month: number;
  };
}

const initialState: RiderState = {
  isOnline: false,
  currentTask: null,
  stats: {
    totalDeliveries: 0,
    totalEarnings: 0,
    rating: 0,
    completionRate: 0,
  },
  earnings: {
    today: 0,
    week: 0,
    month: 0,
  },
};

const riderSlice = createSlice({
  name: 'rider',
  initialState,
  reducers: {
    toggleOnlineStatus: (state) => {
      state.isOnline = !state.isOnline;
    },
    setOnlineStatus: (state, action: PayloadAction<boolean>) => {
      state.isOnline = action.payload;
    },
    setCurrentTask: (state, action: PayloadAction<any>) => {
      state.currentTask = action.payload;
    },
    clearCurrentTask: (state) => {
      state.currentTask = null;
    },
    updateStats: (state, action: PayloadAction<Partial<RiderStats>>) => {
      state.stats = { ...state.stats, ...action.payload };
    },
    updateEarnings: (state, action: PayloadAction<Partial<RiderState['earnings']>>) => {
      state.earnings = { ...state.earnings, ...action.payload };
    },
  },
});

export const {
  toggleOnlineStatus,
  setOnlineStatus,
  setCurrentTask,
  clearCurrentTask,
  updateStats,
  updateEarnings,
} = riderSlice.actions;

export default riderSlice.reducer;
