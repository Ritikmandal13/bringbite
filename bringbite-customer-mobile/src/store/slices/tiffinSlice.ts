import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { tiffinService } from '~/src/services/tiffinService';

export const fetchActiveSubscriptionsThunk = createAsyncThunk(
    'tiffin/fetchActiveSubscriptions',
    async (_, { rejectWithValue }) => {
        try {
            const response: any = await tiffinService.getMySubscriptions();
            if (response.success) {
                return response.data;
            }
            return rejectWithValue(response.message || 'Failed to fetch subscriptions');
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch subscriptions');
        }
    }
);

const initialState: {
    subscriptions: any[];
    loading: boolean;
    error: string | null;
} = {
    subscriptions: [],
    loading: false,
    error: null,
};

const tiffinSlice = createSlice({
    name: 'tiffin',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(fetchActiveSubscriptionsThunk.pending, (state) => {
            state.loading = true;
        });
        builder.addCase(fetchActiveSubscriptionsThunk.fulfilled, (state, action) => {
            state.loading = false;
            state.subscriptions = action.payload;
        });
        builder.addCase(fetchActiveSubscriptionsThunk.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
        });
    }
});

export default tiffinSlice.reducer;
