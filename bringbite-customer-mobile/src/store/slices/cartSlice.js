import { createSlice } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const initialState = {
    cart: [],
    currentRestaurantId: null,
    isCartOpen: false,
    errorModalOpen: false,
};

const saveState = async (state) => {
    try {
        await AsyncStorage.setItem('bringbite_cart', JSON.stringify(state.cart));
        await AsyncStorage.setItem('bringbite_restaurant_id', state.currentRestaurantId || '');
    } catch (e) {
        console.error('Error saving cart state:', e);
    }
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addToCart: (state, action) => {
            const { item, restaurantId } = action.payload;
            const rid = String(restaurantId || item.restaurantId || '');

            if (state.cart.length > 0 && state.currentRestaurantId && rid && state.currentRestaurantId !== rid) {
                state.errorModalOpen = true;
                return;
            }

            const existingIndex = state.cart.findIndex(i => i.id === item.id);
            if (existingIndex >= 0) {
                state.cart[existingIndex].qty += (item.qty || 1);
            } else {
                if (!state.currentRestaurantId && rid) {
                    state.currentRestaurantId = rid;
                }
                state.cart.push({ ...item, qty: item.qty || 1, note: '' });
            }
            saveState(state);
        },
        updateQty: (state, action) => {
            const { itemId, delta } = action.payload;
            const existingIndex = state.cart.findIndex(i => i.id === itemId);
            if (existingIndex >= 0) {
                const newQty = Math.max(0, state.cart[existingIndex].qty + delta);
                if (newQty > 0) {
                    state.cart[existingIndex].qty = newQty;
                } else {
                    state.cart.splice(existingIndex, 1);
                }
            }

            if (state.cart.length === 0) {
                state.currentRestaurantId = null;
            }

            saveState(state);
        },
        clearCart: (state) => {
            state.cart = [];
            state.currentRestaurantId = null;
            saveState(state);
        },
        setIsCartOpen: (state, action) => {
            state.isCartOpen = action.payload;
        },
        closeErrorModal: (state) => {
            state.errorModalOpen = false;
        }
    }
});

export const { addToCart, updateQty, clearCart, setIsCartOpen, closeErrorModal } = cartSlice.actions;
export default cartSlice.reducer;
