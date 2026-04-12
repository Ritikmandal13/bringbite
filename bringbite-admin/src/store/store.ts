import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import deliveryReducer from './slices/deliverySlice';
import restaurantReducer from './slices/restaurantSlice';
import zoneReducer from './slices/zoneSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        delivery: deliveryReducer,
        restaurant: restaurantReducer,
        zones: zoneReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
