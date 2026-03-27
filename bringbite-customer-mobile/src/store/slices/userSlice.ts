import { createSlice } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const defaultUser = {
    name: 'Ritik',
    email: 'ritik@example.com',
    phone: '+91 9876543210',
    addresses: [
        { id: 1, type: 'Home', address: 'Sector 45, Residency Heights, Building 4B, Room 302', isDefault: true },
        { id: 2, type: 'Work', address: 'Tech Park, Block C, 5th Floor, Studio 501', isDefault: false }
    ]
};

const initialState = {
    user: null,
    orders: [],
    showAuthModal: false,
};

const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        setUser: (state, action) => {
            state.user = action.payload;
            AsyncStorage.setItem('bringbite_user', JSON.stringify(state.user));
        },
        login: (state, action) => {
            state.user = {
                ...defaultUser,
                ...action.payload
            };
            AsyncStorage.setItem('bringbite_user', JSON.stringify(state.user));
        },
        addAddress: (state, action) => {
            if (state.user) {
                state.user.addresses.push({ ...action.payload, id: Date.now() });
                AsyncStorage.setItem('bringbite_user', JSON.stringify(state.user));
            }
        },
        logout: (state) => {
            state.user = null;
            state.orders = [];
            AsyncStorage.removeItem('bringbite_user');
            AsyncStorage.removeItem('bringbite_orders');
        },
    }
});

export const { setUser, login, addAddress, logout } = userSlice.actions;
export default userSlice.reducer;
