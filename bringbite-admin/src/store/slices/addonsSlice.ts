import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// API Configuration - matches the pattern used by other slices (restaurantSlice, promotionsSlice)
const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';

// API Helper
const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;

    const token = localStorage.getItem('adminToken');
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
    };

    const response = await fetch(url, { ...options, headers });
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'API request failed');
    }

    return data;
};

export interface Addon {
    id: string;
    name: string;
    price: number;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    createdAt: string;
    menuItem: string;
    restaurantName: string;
    restaurantId: string;
}

interface AddonsState {
    addons: Addon[];
    loading: boolean;
    error: string | null;
}

const initialState: AddonsState = {
    addons: [],
    loading: false,
    error: null,
};

export const fetchAddons = createAsyncThunk(
    'addons/fetchAll',
    async (status?: string) => {
        const queryParams = new URLSearchParams();
        if (status) queryParams.append('status', status);
        const qs = queryParams.toString();
        const response = await apiRequest(`/api/admin/addons${qs ? `?${qs}` : ''}`);
        return response.data;
    }
);

export const updateAddonStatus = createAsyncThunk(
    'addons/updateStatus',
    async ({ id, status }: { id: string; status: 'APPROVED' | 'REJECTED' }) => {
        const response = await apiRequest(`/api/admin/addons/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status }),
        });
        return response.data;
    }
);

const addonsSlice = createSlice({
    name: 'addons',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAddons.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAddons.fulfilled, (state, action) => {
                state.loading = false;
                state.addons = action.payload;
            })
            .addCase(fetchAddons.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch addons';
            })
            .addCase(updateAddonStatus.fulfilled, (state, action) => {
                const index = state.addons.findIndex(a => a.id === action.payload.id);
                if (index !== -1) {
                    state.addons[index].status = action.payload.status;
                }
            });
    },
});

export const { clearError } = addonsSlice.actions;
export default addonsSlice.reducer;
