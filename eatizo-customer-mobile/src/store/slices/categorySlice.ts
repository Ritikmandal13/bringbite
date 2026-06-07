import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { restaurantService } from '~/src/services/restaurantService';

export const fetchCategories = createAsyncThunk(
    'category/fetchCategories',
    async (_, { rejectWithValue }) => {
        try {
            console.log('Fetching categories...');
            const response = await restaurantService.getCategories();
            console.log('Fetched categories response:', response);
            if (response.success) {
                return response.data;
            }
            return rejectWithValue(response.message || 'Failed to fetch categories');
        } catch (error: any) {
            console.error('Error fetching categories:', error);
            return rejectWithValue(error.message || 'An error occurred');
        }
    }
);

interface CategoryState {
    categories: any[];
    loading: boolean;
    error: string | null;
}

const initialState: CategoryState = {
    categories: [],
    loading: false,
    error: null,
};

const categorySlice = createSlice({
    name: 'category',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchCategories.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchCategories.fulfilled, (state, action) => {
                state.loading = false;
                state.categories = action.payload;
            })
            .addCase(fetchCategories.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });
    },
});

export default categorySlice.reducer;
