import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
    isAuthenticated: boolean;
    user: any | null;
    token: string | null;
}

const initialState: AuthState = {
    isAuthenticated: localStorage.getItem('admin_authenticated') === 'true',
    user: null,
    token: localStorage.getItem('admin_token') || null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        login: (state, action: PayloadAction<{ user: any, token: string }>) => {
            state.isAuthenticated = true;
            state.user = action.payload.user;
            state.token = action.payload.token;
            localStorage.setItem('admin_authenticated', 'true');
            localStorage.setItem('admin_token', action.payload.token);
        },
        logout: (state) => {
            state.isAuthenticated = false;
            state.user = null;
            state.token = null;
            localStorage.removeItem('admin_authenticated');
            localStorage.removeItem('admin_token');
        },
    },
});

export const { login, logout } = authSlice.actions;

export default authSlice.reducer;
