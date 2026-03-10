import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setLocation as _setLocation, openLocationModal as _openLocationModal, closeLocationModal as _closeLocationModal } from '../store/slices/locationSlice';

export const useLocationStore = () => {
    const dispatch = useAppDispatch();
    const locationState = useAppSelector(state => state.location);

    return {
        ...locationState,
        setLocation: (address: string, lat: number, lng: number) => 
            dispatch(_setLocation({ address, lat, lng })),
        openLocationModal: () => dispatch(_openLocationModal()),
        closeLocationModal: () => dispatch(_closeLocationModal())
    };
};
