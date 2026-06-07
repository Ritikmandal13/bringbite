import { createSlice, createAsyncThunk, Middleware } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addressService } from '~/src/services/addressService';

export const fetchAddressesThunk = createAsyncThunk(
    'location/fetchAddresses',
    async (_, { rejectWithValue }) => {
        try {
            const response: any = await addressService.getAddresses();
            if (response.success) {
                return response.data;
            }
            return rejectWithValue(response.message || 'Failed to fetch addresses');
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch addresses');
        }
    }
);

export const deleteAddressThunk = createAsyncThunk(
    'location/deleteAddress',
    async (id: string, { rejectWithValue }) => {
        try {
            const response: any = await addressService.deleteAddress(id);
            if (response.success) {
                return id;
            }
            return rejectWithValue(response.message || 'Failed to delete address');
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to delete address');
        }
    }
);

export const createAddressThunk = createAsyncThunk(
    'location/createAddress',
    async (addressData: any, { rejectWithValue }) => {
        try {
            const response: any = await addressService.createAddress(addressData);
            if (response.success) {
                return response.data;
            }
            return rejectWithValue(response.message || 'Failed to save address');
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to save address');
        }
    }
);

const initialState: {
    address: string | null;
    lat: number | null;
    lng: number | null;
    title: string | null;
    subtitle: string | null;
    savedAddresses: any[];
    isLocationModalOpen: boolean;
    modalDismissed: boolean;
    hasInitiatedLocationFlow: boolean;
    locationBannerVisible: boolean;
    locationBannerHeight: number;
    isCheckingLocationPermission: boolean;
    isSplashAnimationComplete: boolean;
    loading: boolean;
    error: string | null;
} = {
    address: null,
    lat: null,
    lng: null,
    title: null,
    subtitle: null,
    savedAddresses: [],
    isLocationModalOpen: false,
    modalDismissed: false,
    hasInitiatedLocationFlow: false,
    locationBannerVisible: false,
    locationBannerHeight: 0,
    isCheckingLocationPermission: true,
    isSplashAnimationComplete: false,
    loading: false,
    error: null,
};

const locationSlice = createSlice({
    name: 'location',
    initialState,
    reducers: {
        setLocation: (state, action) => {
            state.address = action.payload.address;
            state.lat = action.payload.lat;
            state.lng = action.payload.lng;
            state.title = action.payload.title || "Selected Location";
            state.subtitle = action.payload.subtitle || action.payload.address;
            state.isLocationModalOpen = false;
        },
        loadSavedAddresses: (state, action) => {
            state.savedAddresses = action.payload || [];
        },
        removeSavedAddress: (state, action) => {
            state.savedAddresses = state.savedAddresses.filter(a => a.id !== action.payload);
        },
        openLocationModal: (state) => {
            state.isLocationModalOpen = true;
        },
        closeLocationModal: (state) => {
            state.isLocationModalOpen = false;
            if (!state.address) {
                state.modalDismissed = true;
            }
        },
        setHasInitiatedLocationFlow: (state, action) => {
            state.hasInitiatedLocationFlow = action.payload;
        },
        setLocationBannerMetrics: (state, action) => {
            state.locationBannerVisible = action.payload.visible;
            state.locationBannerHeight = action.payload.height;
        },
        setIsCheckingLocationPermission: (state, action) => {
            state.isCheckingLocationPermission = action.payload;
        },
        setSplashAnimationCompleteState: (state, action) => {
            state.isSplashAnimationComplete = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder.addCase(fetchAddressesThunk.pending, (state) => {
            state.loading = true;
        });
        builder.addCase(fetchAddressesThunk.fulfilled, (state, action) => {
            state.loading = false;
            state.savedAddresses = action.payload.map((addr: any) => ({
                ...addr,
                title: addr.type,
                subtitle: addr.address
            }));
        });
        builder.addCase(fetchAddressesThunk.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
        });
        builder.addCase(deleteAddressThunk.fulfilled, (state, action) => {
            state.savedAddresses = state.savedAddresses.filter(a => a.id !== action.payload);
        });
        builder.addCase(createAddressThunk.fulfilled, (state, action) => {
            const newAddr = {
                ...action.payload,
                title: action.payload.type,
                subtitle: action.payload.address
            };
            state.savedAddresses = [newAddr, ...state.savedAddresses];
        });
    }
});

export const locationPersistenceMiddleware: Middleware = (store) => (next) => (action: any) => {
    const result = next(action);

    if (
        action.type === 'location/setLocation' ||
        action.type === 'location/removeSavedAddress' ||
        action.type === 'location/loadSavedAddresses' ||
        action.type === 'location/fetchAddresses/fulfilled'
    ) {
        const state = store.getState().location;
        
        if (state.lat && state.lng) {
            AsyncStorage.setItem('bringbite_location', JSON.stringify({
                address: state.address,
                lat: state.lat,
                lng: state.lng,
                title: state.title,
                subtitle: state.subtitle,
            })).catch((e) => console.warn('[LocationSlice] Failed to persist location:', e));
        }

        AsyncStorage.setItem('bringbite_saved_addresses', JSON.stringify(state.savedAddresses))
            .catch((e) => console.warn('[LocationSlice] Failed to persist saved addresses:', e));
    }

    return result;
};

export const { setLocation, loadSavedAddresses, removeSavedAddress, openLocationModal, closeLocationModal, setHasInitiatedLocationFlow, setLocationBannerMetrics, setIsCheckingLocationPermission, setSplashAnimationCompleteState } = locationSlice.actions;
export default locationSlice.reducer;
