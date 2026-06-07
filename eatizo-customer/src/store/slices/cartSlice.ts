import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CartItem {
    id: string | number;
    name: string;
    price: number;
    qty: number;
    note?: string;
    restaurantId?: string | number;
    [key: string]: any;
}

interface CartState {
    cart: CartItem[];
    currentRestaurantId: string | null;
    isCartOpen: boolean;
    errorModalOpen: boolean; // instead of returning false directly, better track state if requested
}

const loadCart = (): CartItem[] => {
    const savedCart = localStorage.getItem('bringbite_cart');
    return savedCart ? JSON.parse(savedCart) : [];
};

const loadRestaurantId = (): string | null => {
    return localStorage.getItem('bringbite_restaurant_id') || null;
};

const initialState: CartState = {
    cart: loadCart(),
    currentRestaurantId: loadRestaurantId(),
    isCartOpen: false,
    errorModalOpen: false,
};

const saveState = (state: CartState) => {
    localStorage.setItem('bringbite_cart', JSON.stringify(state.cart));
    localStorage.setItem('bringbite_restaurant_id', state.currentRestaurantId || '');
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addToCart: (state, action: PayloadAction<{ item: CartItem, restaurantId?: string | number }>) => {
            const { item, restaurantId } = action.payload;
            const rid = String(restaurantId || item.restaurantId || '');

            if (state.cart.length > 0 && state.currentRestaurantId && rid && state.currentRestaurantId !== rid) {
                state.errorModalOpen = true; // Signals UI to show the locked modal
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
        closeErrorModal: (state) => {
            state.errorModalOpen = false;
        },
        updateQty: (state, action: PayloadAction<{ itemId: string | number, delta: number }>) => {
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
        removeItem: (state, action: PayloadAction<string | number>) => {
            state.cart = state.cart.filter(i => i.id !== action.payload);
            if (state.cart.length === 0) {
                state.currentRestaurantId = null;
            }
            saveState(state);
        },
        updateNote: (state, action: PayloadAction<{ itemId: string | number, note: string }>) => {
            const { itemId, note } = action.payload;
            const existing = state.cart.find(i => i.id === itemId);
            if (existing) {
                existing.note = note;
                saveState(state);
            }
        },
        clearCart: (state) => {
            state.cart = [];
            state.currentRestaurantId = null;
            saveState(state);
        },
        setIsCartOpen: (state, action: PayloadAction<boolean>) => {
            state.isCartOpen = action.payload;
        }
    }
});

export const { addToCart, closeErrorModal, updateQty, removeItem, updateNote, clearCart, setIsCartOpen } = cartSlice.actions;
export default cartSlice.reducer;
