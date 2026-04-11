import { configureStore } from '@reduxjs/toolkit';
import userReducer, { userPersistenceMiddleware } from './slices/userSlice';
import cartReducer from './slices/cartSlice';
import locationReducer, { locationPersistenceMiddleware } from './slices/locationSlice';
import favoritesReducer from './slices/favoritesSlice';

export const store = configureStore({
    reducer: {
        user: userReducer,
        cart: cartReducer,
        location: locationReducer,
        favorites: favoritesReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(userPersistenceMiddleware, locationPersistenceMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
