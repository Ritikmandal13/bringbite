import { createSlice, Middleware } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const initialState = {
    // Current active location
    address: null,
    lat: null,
    lng: null,
    title: null,
    subtitle: null,
    // All saved addresses
    savedAddresses: [],
    isLocationModalOpen: false,
    modalDismissed: false,
    hasInitiatedLocationFlow: false,
    locationBannerVisible: false,
    locationBannerHeight: 0,
    isCheckingLocationPermission: true,
    isSplashAnimationComplete: false,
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
            
            // Also add to saved addresses if not already there
            const exists = state.savedAddresses.find(
                a => a.lat === action.payload.lat && a.lng === action.payload.lng
            );
            if (!exists) {
                state.savedAddresses.push({
                    id: Date.now().toString(),
                    address: state.address,
                    lat: state.lat,
                    lng: state.lng,
                    title: state.title,
                    subtitle: state.subtitle,
                });
            }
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
    }
});

export const locationPersistenceMiddleware: Middleware = (store) => (next) => (action: any) => {
    const result = next(action);

    if (
        action.type === 'location/setLocation' ||
        action.type === 'location/removeSavedAddress' ||
        action.type === 'location/loadSavedAddresses'
    ) {
        const state = store.getState().location;
        
        // Only persist if we have a valid location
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
