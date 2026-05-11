import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';
import { PermissionsAndroid, Platform, Alert } from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import api from '../Api/api';
import { useAppSelector } from '../store/hooks';
import { useToast } from './ToastContext';

interface LiveTrackingContextType {
    isTracking: boolean;
    currentLocation: {
        latitude: number;
        longitude: number;
    } | null;
    startTracking: (orderId: number, orderStatus: string, storeLat?: number, storeLng?: number) => void;
    stopTracking: () => void;
    updateOrderStatus: (newStatus: string) => void;
}

const LiveTrackingContext = createContext<LiveTrackingContextType | undefined>(undefined);

export const useLiveTracking = () => {
    const context = useContext(LiveTrackingContext);
    if (!context) {
        throw new Error('useLiveTracking must be used within a LiveTrackingProvider');
    }
    return context;
};

interface LiveTrackingProviderProps {
    children: React.ReactNode;
}

export const LiveTrackingProvider: React.FC<LiveTrackingProviderProps> = ({ children }) => {
    const { token } = useAppSelector((state) => state.auth);
    const { showToast } = useToast();

    const [isTracking, setIsTracking] = useState(false);
    const [currentLocation, setCurrentLocation] = useState<{
        latitude: number;
        longitude: number;
    } | null>(null);

    const [currentOrderId, setCurrentOrderId] = useState<number | null>(null);
    const [currentOrderStatus, setCurrentOrderStatus] = useState<string>('');
    const [storeLocation, setStoreLocation] = useState<{
        latitude: number;
        longitude: number;
    } | null>(null);
    const [hasReachedStore, setHasReachedStore] = useState<boolean>(false);

    const trackingInterval = useRef<ReturnType<typeof setInterval> | null>(null);
    const watchId = useRef<number | null>(null);

    // Request location permission
    const requestLocationPermission = async (): Promise<boolean> => {
        if (Platform.OS === 'android') {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
                    {
                        title: 'Location Permission',
                        message: 'This app needs access to location to track your delivery.',
                        buttonNeutral: 'Ask Me Later',
                        buttonNegative: 'Cancel',
                        buttonPositive: 'OK',
                    },
                );
                return granted === PermissionsAndroid.RESULTS.GRANTED;
            } catch (err) {
                console.warn(err);
                return false;
            }
        }
        return true;
    };

    // Calculate distance between two points using Haversine formula
    const calculateDistance = useCallback((
        lat1: number, 
        lon1: number, 
        lat2: number, 
        lon2: number
    ): number => {
        const R = 6371; // Earth's radius in kilometers
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c; // Distance in kilometers
        return distance * 1000; // Convert to meters
    }, []);

    // Check if delivery boy is within 500m of store and call reachDestination API
    const checkProximityAndCallAPI = useCallback(async (
        currentLoc: { latitude: number; longitude: number },
        orderId: number
    ) => {
        if (!storeLocation || hasReachedStore || !token) {
            return;
        }

        const distance = calculateDistance(
            currentLoc.latitude,
            currentLoc.longitude,
            storeLocation.latitude,
            storeLocation.longitude
        );

  

        // If within 500 meters and haven't called API yet
        if (distance <= 500 && !hasReachedStore) {
            try {
                
                
                const response = await api.deliveryAPI.reachDestination(token, orderId);
                
                if (response.status === 1 || response.status === true) {
                    setHasReachedStore(true);
                    showToast('Reached store location!', 'success');
                
                } else {
                    showToast('Failed to call reachDestination API', 'error');
                }
            } catch (error) {
                showToast('Error calling reachDestination API', 'error');
            }
        }
    }, [storeLocation, hasReachedStore, token, calculateDistance, showToast]);

    // Get current location
    const getCurrentLocation = (): Promise<{ latitude: number; longitude: number }> => {
        return new Promise((resolve, reject) => {
            Geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                    });
                },
                (error) => {
                    showToast('Error getting location', 'error');
                    reject(error);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 15000,
                    maximumAge: 10000,
                },
            );
        });
    };

    // Send live tracking data with parameters
    const sendLiveTrackingDataWithParams = useCallback(async (
        location: { latitude: number; longitude: number },
        orderId: number,
        orderStatus: string
    ) => {
        if (!token || !orderId || !orderStatus) {
            console.warn('Missing required data for live tracking:', {
                hasToken: !!token,
                orderId,
                orderStatus,
            });
            return;
        }

        // Only send if status is still "5" (Out For Delivery)
        if (orderStatus !== '5') {
            // Don't call stopTracking here to avoid dependency issues
            // The updateOrderStatus function will handle stopping
            return;
        }

        try {
            const response = await api.deliveryAPI.getLiveTracking(
                token,
                orderId,
                orderStatus,
                location.latitude,
                location.longitude,
            );

            // Note: reachDestination API is NOT called automatically
            // It should only be called when delivery boy manually slides the "Reached" button on StoreDetailsScreen
            // Removed automatic call: await checkProximityAndCallAPI(location, orderId);

        } catch (error) {
            showToast('Error sending live tracking data', 'error');
        }
    }, [token]);

    // Send live tracking data (uses current state)
    const sendLiveTrackingData = useCallback(async (location: { latitude: number; longitude: number }) => {
        if (!token || !currentOrderId || !currentOrderStatus) {
            console.warn('Missing required data for live tracking:', {
                hasToken: !!token,
                currentOrderId,
                currentOrderStatus,
            });
            return;
        }

        await sendLiveTrackingDataWithParams(location, currentOrderId, currentOrderStatus);
    }, [token, currentOrderId, currentOrderStatus, sendLiveTrackingDataWithParams]);

    // Start location watching
    const startLocationWatching = useCallback(() => {
        if (watchId.current !== null) {
            Geolocation.clearWatch(watchId.current);
        }

        watchId.current = Geolocation.watchPosition(
            (position) => {
                const location = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                };
                setCurrentLocation(location);
            },
            (error) => {
                showToast('Error watching location', 'error');
            },
            {
                enableHighAccuracy: true,
                distanceFilter: 10, // Update every 10 meters
                interval: 5000, // Update every 5 seconds
                fastestInterval: 2000,
            },
        );
    }, []);

    // Stop location watching
    const stopLocationWatching = useCallback(() => {
        if (watchId.current !== null) {
            Geolocation.clearWatch(watchId.current);
            watchId.current = null;
        }
    }, []);

    // Start tracking
    const startTracking = useCallback(async (orderId: number, orderStatus: string, storeLat?: number, storeLng?: number) => {

        // If already tracking the same order with status 5, don't restart
        if (isTracking && currentOrderId === orderId && orderStatus === '5') {
            return;
        }

        // If tracking a different order, stop current tracking first
        if (isTracking && (currentOrderId !== orderId || currentOrderStatus !== orderStatus)) {
            stopTracking();
        }

        if (!token) {
            showToast('No authentication token available for live tracking', 'error');
            showToast('Authentication required for live tracking', 'error');
            return;
        }

        // Check if order status is "Out For Delivery" (status 5)
        if (orderStatus !== '5') {            
            return;
        }

        const hasPermission = await requestLocationPermission();
        if (!hasPermission) {
            Alert.alert(
                'Permission Required',
                'Location permission is required for live tracking.',
                [{ text: 'OK' }]
            );
            return;
        }

        try {
            // Get initial location
            const location = await getCurrentLocation();
            setCurrentLocation(location);
            setCurrentOrderId(orderId);
            setCurrentOrderStatus(orderStatus);
            setIsTracking(true);
            
            // Set store location if provided
            if (storeLat && storeLng) {
                setStoreLocation({ latitude: storeLat, longitude: storeLng });
                setHasReachedStore(false); // Reset reached store flag for new order
            }

            // Start watching location
            startLocationWatching();

            // Send initial location
            await sendLiveTrackingDataWithParams(location, orderId, orderStatus);

            // Set up interval to send location every 60 seconds
            trackingInterval.current = setInterval(async () => {
                try {
                    const currentLocation = await getCurrentLocation();
                    await sendLiveTrackingDataWithParams(currentLocation, orderId, orderStatus);
                } catch (error) {
                    showToast('Error sending periodic tracking data', 'error');
                }
            }, 60000); // 60 seconds (1 minute)
                   
        } catch (error) {
            showToast('Error starting live tracking', 'error');
            showToast('Failed to start live tracking', 'error');
        }
    }, [isTracking, currentOrderId, currentOrderStatus, token, sendLiveTrackingDataWithParams, startLocationWatching, showToast, checkProximityAndCallAPI]);

    // Stop tracking
    const stopTracking = useCallback(() => {
        if (!isTracking) return;

        // Clear interval
        if (trackingInterval.current) {
            clearInterval(trackingInterval.current);
            trackingInterval.current = null;
        }

        // Stop location watching
        stopLocationWatching();

        // Reset state
        setIsTracking(false);
        setCurrentLocation(null);
        setCurrentOrderId(null);
        setCurrentOrderStatus('');
        setStoreLocation(null);
        setHasReachedStore(false);
    }, [isTracking, stopLocationWatching, showToast]);

    // Update order status
    const updateOrderStatus = useCallback((newStatus: string) => {
        if (isTracking && newStatus !== '5') {          
            stopTracking();
        } else if (isTracking) {
            setCurrentOrderStatus(newStatus);
        }
    }, [isTracking, stopTracking]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (trackingInterval.current) {
                clearInterval(trackingInterval.current);
            }
            stopLocationWatching();
        };
    }, [stopLocationWatching]);

    const value: LiveTrackingContextType = {
        isTracking,
        currentLocation,
        startTracking,
        stopTracking,
        updateOrderStatus,
    };

    return (
        <LiveTrackingContext.Provider value={value}>
            {children}
        </LiveTrackingContext.Provider>
    );
};

export default LiveTrackingProvider;
