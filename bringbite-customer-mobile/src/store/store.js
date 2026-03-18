import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/userSlice';
import cartReducer from './slices/cartSlice';
import locationReducer from './slices/locationSlice';

export const store = configureStore({
    reducer: {
        user: userReducer,
        cart: cartReducer,
        location: locationReducer,
    },
});
