import { createSlice } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const initialState = {
    cart: [],
    currentRestaurantId: null,
    currentRestaurantName: null,
    isCartOpen: false,
    errorModalOpen: false,
    pendingItem: null, // item waiting for conflict resolution
    coupon: null, // { code, discount }
    deliveryInstructions: '',
    isScrollingDown: false,
};

const saveState = async (state) => {
    try {
        await AsyncStorage.setItem('bringbite_cart', JSON.stringify({
            cart: state.cart,
            currentRestaurantId: state.currentRestaurantId,
            currentRestaurantName: state.currentRestaurantName,
            coupon: state.coupon,
            deliveryInstructions: state.deliveryInstructions,
        }));
    } catch (e) {
        console.error('Error saving cart state:', e);
    }
};

export const restoreCart = () => async (dispatch) => {
    try {
        const raw = await AsyncStorage.getItem('bringbite_cart');
        if (raw) {
            const data = JSON.parse(raw);
            dispatch(setCartState(data));
        }
    } catch (e) {
        console.error('Error restoring cart:', e);
    }
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        setCartState: (state, action) => {
            const { cart, currentRestaurantId, currentRestaurantName, coupon, deliveryInstructions } = action.payload;
            state.cart = cart || [];
            state.currentRestaurantId = currentRestaurantId || null;
            state.currentRestaurantName = currentRestaurantName || null;
            state.coupon = coupon || null;
            state.deliveryInstructions = deliveryInstructions || '';
        },
        addToCart: (state, action) => {
            const { item, restaurantId, restaurantName } = action.payload;
            const rid = String(restaurantId || item.restaurantId || '');

            if (state.cart.length > 0 && state.currentRestaurantId && rid && state.currentRestaurantId !== rid) {
                state.errorModalOpen = true;
                state.pendingItem = action.payload;
                return;
            }

            const existingIndex = state.cart.findIndex(i => i.id === item.id);
            if (existingIndex >= 0) {
                state.cart[existingIndex].qty += (item.qty || 1);
            } else {
                if (!state.currentRestaurantId && rid) {
                    state.currentRestaurantId = rid;
                    state.currentRestaurantName = restaurantName || item.restaurantName || null;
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
                state.currentRestaurantName = null;
                state.coupon = null;
            }
            saveState(state);
        },
        clearCart: (state) => {
            state.cart = [];
            state.currentRestaurantId = null;
            state.currentRestaurantName = null;
            state.coupon = null;
            state.deliveryInstructions = '';
            saveState(state);
        },
        replaceCart: (state) => {
            // Clears cart and adds the pending item from a different restaurant
            if (state.pendingItem) {
                const { item, restaurantId, restaurantName } = state.pendingItem;
                const rid = String(restaurantId || item.restaurantId || '');
                state.cart = [{ ...item, qty: item.qty || 1, note: '' }];
                state.currentRestaurantId = rid;
                state.currentRestaurantName = restaurantName || item.restaurantName || null;
                state.coupon = null;
                state.deliveryInstructions = '';
                state.pendingItem = null;
                state.errorModalOpen = false;
                saveState(state);
            }
        },
        setIsCartOpen: (state, action) => {
            state.isCartOpen = action.payload;
        },
        setIsScrollingDown: (state, action) => {
            state.isScrollingDown = action.payload;
        },
        closeErrorModal: (state) => {
            state.errorModalOpen = false;
            state.pendingItem = null;
        },
        applyCoupon: (state, action) => {
            state.coupon = action.payload; // { code, discount }
            saveState(state);
        },
        removeCoupon: (state) => {
            state.coupon = null;
            saveState(state);
        },
        setDeliveryInstructions: (state, action) => {
            state.deliveryInstructions = action.payload;
            saveState(state);
        },
    }
});

export const {
    setCartState,
    addToCart,
    updateQty,
    clearCart,
    replaceCart,
    setIsCartOpen,
    setIsScrollingDown,
    closeErrorModal,
    applyCoupon,
    removeCoupon,
    setDeliveryInstructions,
} = cartSlice.actions;
export default cartSlice.reducer;
