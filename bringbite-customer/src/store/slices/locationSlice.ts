import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface LocationState {
    address: string | null;
    deliveryInstructions: string | null;
    lat: number | null;
    lng: number | null;
    isLocationModalOpen: boolean;
    modalDismissed: boolean;
}

const loadLocation = (): Partial<LocationState> => {
    const saved = localStorage.getItem('bringbite_location');
    if (saved) {
        try {
            return JSON.parse(saved);
        } catch (e) {
            console.error('Error parsing saved location:', e);
        }
    }
    return {};
};

const initialState: LocationState = {
    address: null,
    deliveryInstructions: null,
    lat: null,
    lng: null,
    isLocationModalOpen: false,
    modalDismissed: localStorage.getItem('bringbite_location_dismissed') === 'true',
    ...loadLocation()
};

const locationSlice = createSlice({
    name: 'location',
    initialState,
    reducers: {
        setLocation: (state, action: PayloadAction<{ address: string; lat: number; lng: number, deliveryInstructions?: string | null }>) => {
            state.address = action.payload.address;
            state.lat = action.payload.lat;
            state.lng = action.payload.lng;
            state.deliveryInstructions = action.payload.deliveryInstructions || null;
            localStorage.setItem('bringbite_location', JSON.stringify({
                address: state.address,
                lat: state.lat,
                lng: state.lng,
                deliveryInstructions: state.deliveryInstructions
            }));
        },
        openLocationModal: (state) => {
            state.isLocationModalOpen = true;
        },
        closeLocationModal: (state) => {
            state.isLocationModalOpen = false;
            // When explicitly closed without setting location, remember the dismissal
            if (!state.address) {
                state.modalDismissed = true;
                localStorage.setItem('bringbite_location_dismissed', 'true');
            }
        }
    }
});

export const { setLocation, openLocationModal, closeLocationModal } = locationSlice.actions;
export default locationSlice.reducer;
