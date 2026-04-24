import { createSlice, createAsyncThunk, Middleware } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '~/src/services/authService';

export const sendOtpThunk = createAsyncThunk(
    'user/sendOtp',
    async (phone: string, { rejectWithValue }) => {
        try {
            const response: any = await authService.sendOtp(phone);
            if (response.success) {
                return response;
            }
            return rejectWithValue(response.message || 'Failed to send OTP');
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to send OTP');
        }
    }
);

export const verifyOtpThunk = createAsyncThunk(
    'user/verifyOtp',
    async ({ phone, otp }: { phone: string, otp: string }, { rejectWithValue }) => {
        try {
            const response: any = await authService.verifyOtp(phone, otp);
            if (response.success) {
                if (response.data?.token) {
                    await AsyncStorage.setItem('userToken', response.data.token);
                }
                return response.data; // { token, isNewUser, customer }
            }
            return rejectWithValue(response.message || 'Invalid OTP');
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to verify OTP');
        }
    }
);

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
        },
        login: (state, action) => {
            state.user = {
                ...defaultUser,
                ...action.payload
            };
        },
        addAddress: (state, action) => {
            if (state.user) {
                state.user.addresses.push({ ...action.payload, id: Date.now() });
            }
        },
        logout: (state) => {
            state.user = null;
            state.orders = [];
        },
    },
    extraReducers: (builder) => {
        builder.addCase(verifyOtpThunk.fulfilled, (state, action) => {
            if (action.payload && !action.payload.isNewUser && action.payload.customer) {
                state.user = {
                    ...defaultUser,
                    ...action.payload.customer
                };
            }
        });
    }
});

// Persistence middleware — handles AsyncStorage OUTSIDE of reducers
export const userPersistenceMiddleware: Middleware = (store) => (next) => (action: any) => {
    const result = next(action);

    if (
        action.type === 'user/setUser' ||
        action.type === 'user/login' ||
        action.type === 'user/verifyOtp/fulfilled' ||
        action.type === 'user/addAddress'
    ) {
        const { user } = store.getState().user;
        if (user) {
            AsyncStorage.setItem('bringbite_user', JSON.stringify(user)).catch((e) =>
                console.warn('[UserSlice] Failed to persist user:', e)
            );
        }
    }

    if (action.type === 'user/logout') {
        AsyncStorage.removeItem('bringbite_user').catch((e) =>
            console.warn('[UserSlice] Failed to remove user:', e)
        );
        AsyncStorage.removeItem('bringbite_orders').catch((e) =>
            console.warn('[UserSlice] Failed to remove orders:', e)
        );
    }

    return result;
};

export const { setUser, login, addAddress, logout } = userSlice.actions;
export default userSlice.reducer;
