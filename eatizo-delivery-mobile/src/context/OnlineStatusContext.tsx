// ─── OnlineStatusContext ───────────────────────────────────────────────────────
// Globally manages whether the partner is online and receiving orders.
// Connects to BackgroundOrderService for order polling lifecycle.
//
// Swap guide: Replace the console.log in toggleOnline with a real API call
// to API_ENDPOINTS.STATUS.TOGGLE_ONLINE. Everything else stays the same.
// ────────────────────────────────────────────────────────────────────────────────

import React, { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { useAlert } from './AlertContext';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BackgroundOrderService from '../services/BackgroundOrderService';
import SoundService from '../services/SoundService';
import GigStatusService from '../services/GigStatusService';
import { useAppSelector } from '../store/hooks';

// ─── Types ────────────────────────────────────────────────────────────────────

interface LocationCoords {
  latitude: number;
  longitude: number;
}

interface OnlineStatusContextType {
  isOnline: boolean;
  isTogglingStatus: boolean;
  currentLocation: LocationCoords | null;
  locationName: string;
  toggleOnline: () => Promise<void>;
  refreshLocation: () => Promise<void>;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = '@eatizo_delivery_isOnline';
const BACKGROUND_LOCATION_TASK = 'eatizo_delivery_bg_location_task';

TaskManager.defineTask(BACKGROUND_LOCATION_TASK, async ({ data, error }) => {
  if (error) {
    console.warn('[BackgroundTask] Error:', error);
    return;
  }
  if (data) {
    console.log('[BackgroundTask] Location update received in background');
    const bgService = BackgroundOrderService.getInstance();
    if (bgService.running) {
      bgService.pollForOrders();
    }
  }
});

// ─── Context ──────────────────────────────────────────────────────────────────

const OnlineStatusContext = createContext<OnlineStatusContextType | undefined>(undefined);

export const useOnlineStatus = (): OnlineStatusContextType => {
  const context = useContext(OnlineStatusContext);
  if (!context) {
    throw new Error('useOnlineStatus must be used within an OnlineStatusProvider');
  }
  return context;
};

// ─── Provider ─────────────────────────────────────────────────────────────────

interface Props {
  children: ReactNode;
}

export const OnlineStatusProvider: React.FC<Props> = ({ children }) => {
  const [isOnline, setIsOnline] = useState(false);
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<LocationCoords | null>(null);
  const [locationName, setLocationName] = useState('');
  const { showAlert } = useAlert();

  // Ref to avoid stale closure in effects
  const isOnlineRef = useRef(false);

  // Read auth state
  const { isAuthenticated } = useAppSelector(state => state.auth);


  // ── Location Helpers ─────────────────────────────────────────────────────

  const requestPermission = async (): Promise<boolean> => {
    try {
      const { status: existing } = await Location.getForegroundPermissionsAsync();
      if (existing === 'granted') return true;

      // Show branded pre-permission alert before triggering the native dialog
      const userAgreed = await new Promise<boolean>((resolve) => {
        showAlert({
          title: 'Enable Location Access',
          message: 'Eatizo needs your location to show nearby delivery orders and track your deliveries in real time.',
          type: 'confirm',
          buttons: [
            { text: 'Not Now', style: 'cancel', onPress: () => resolve(false) },
            { text: 'Allow', onPress: () => resolve(true) },
          ],
        });
      });

      if (!userAgreed) return false;

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        showAlert({
          title: 'Location Required',
          message: 'Location permission is required to receive delivery orders. Please enable it in your device settings.',
          type: 'warning',
        });
        return false;
      }
      return true;
    } catch {
      return false;
    }
  };

  const fetchLocation = async (): Promise<LocationCoords | null> => {
    try {
      const enabled = await Location.hasServicesEnabledAsync();
      if (!enabled) return null;

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const coords: LocationCoords = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };
      setCurrentLocation(coords);

      // Reverse geocode for display name
      try {
        const [geo] = await Location.reverseGeocodeAsync(coords);
        if (geo) {
          const parts: string[] = [];
          if (geo.city) parts.push(geo.city);
          if (geo.subregion) parts.push(geo.subregion);
          else if (geo.district) parts.push(geo.district);
          else if (geo.region) parts.push(geo.region);
          setLocationName(parts.join(', ') || 'Location found');
        }
      } catch {
        setLocationName('Location found');
      }

      return coords;
    } catch (error) {
      console.warn('[OnlineStatusContext] Location fetch error:', error);
      return null;
    }
  };

  const refreshLocation = useCallback(async () => {
    await fetchLocation();
  }, []);

  // ── Go Online ────────────────────────────────────────────────────────────

  const goOnline = async (silent = false): Promise<boolean> => {
    // Request permission
    const granted = await requestPermission();
    if (!granted) return false;

    // Check GPS enabled
    const enabled = await Location.hasServicesEnabledAsync();
    if (!enabled) {
      if (!silent) {
        showAlert({
          title: 'Location Services Disabled',
          message: 'Please enable GPS on your device to go online.',
          type: 'warning',
        });
      }
      return false;
    }

    // Update state immediately for responsive UI
    setIsOnline(true);
    isOnlineRef.current = true;
    AsyncStorage.setItem(STORAGE_KEY, 'true').catch(console.warn);

    // Fetch location in background so it doesn't block the toggle
    fetchLocation().catch(console.warn);

    // TODO: Replace with real API call
    // await api.post(API_ENDPOINTS.STATUS.TOGGLE_ONLINE, { status: 'online' });
    console.log('[OnlineStatusContext] 🟢 Going ONLINE — would call POST /delivery/status/toggle-online');

    // Pre-load order alert sound
    await SoundService.getInstance().loadOrderAlertSound();

    // Start background order polling
    BackgroundOrderService.getInstance().start();

    // Start background location updates to keep the JS engine alive
    try {
      const hasBackgroundPermission = await Location.requestBackgroundPermissionsAsync();
      if (hasBackgroundPermission.status === 'granted') {
        await Location.startLocationUpdatesAsync(BACKGROUND_LOCATION_TASK, {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 15000,
          distanceInterval: 10,
          showsBackgroundLocationIndicator: true,
          foregroundService: {
            notificationTitle: 'Eatizo Delivery',
            notificationBody: 'You are online and receiving orders',
            notificationColor: '#E8500A',
          },
        });
        console.log('[OnlineStatusContext] Started background location tracking');
      }
    } catch (e) {
      console.warn('[OnlineStatusContext] Failed to start background tracking:', e);
    }

    return true;
  };

  // ── Go Offline ───────────────────────────────────────────────────────────

  const goOffline = async (): Promise<void> => {
    setIsOnline(false);
    isOnlineRef.current = false;
    setCurrentLocation(null);
    setLocationName('');
    await AsyncStorage.setItem(STORAGE_KEY, 'false');

    // TODO: Replace with real API call
    // await api.post(API_ENDPOINTS.STATUS.TOGGLE_ONLINE, { status: 'offline' });
    console.log('[OnlineStatusContext] 🔴 Going OFFLINE — would call POST /delivery/status/toggle-online');

    // Stop services
    BackgroundOrderService.getInstance().stop();
    await SoundService.getInstance().stopOrderAlert();

    try {
      await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
      console.log('[OnlineStatusContext] Stopped background location tracking');
    } catch (e) {
      // Ignore if it wasn't running
    }
  };

  // ── Toggle ───────────────────────────────────────────────────────────────

  const toggleOnline = useCallback(async () => {
    if (isTogglingStatus) return;

    setIsTogglingStatus(true);
    try {
      if (isOnlineRef.current) {
        await goOffline();
      } else {
        await goOnline();
      }
    } finally {
      setIsTogglingStatus(false);
    }
  }, [isTogglingStatus]);

  // ── Initialization and Cleanup ───────────────────────────────────────────

  useEffect(() => {
    // Stop everything if logged out
    if (!isAuthenticated) {
      if (isOnlineRef.current) {
        goOffline();
      }
      GigStatusService.getInstance().stopMonitoring();
      return;
    }

    // We start offline by default. Ensure we clear any stale persisted state.
    AsyncStorage.setItem(STORAGE_KEY, 'false').catch(() => {});

    // Hook up GigStatusService
    GigStatusService.getInstance().startMonitoring(async (shouldBeOnline, reason) => {
      // Disabled auto-toggling as per user request to always start offline manually.
      /*
      if (shouldBeOnline && !isOnlineRef.current) {
        console.log(`[OnlineStatusContext] Auto-toggling ONLINE. Reason: ${reason}`);
        await goOnline(true); 
      }
      */
    });

    // Cleanup on unmount
    return () => {
      BackgroundOrderService.getInstance().stop();
      GigStatusService.getInstance().stopMonitoring();
    };
  }, [isAuthenticated]);

  // ── Context Value ────────────────────────────────────────────────────────

  const value: OnlineStatusContextType = {
    isOnline,
    isTogglingStatus,
    currentLocation,
    locationName,
    toggleOnline,
    refreshLocation,
  };

  return (
    <OnlineStatusContext.Provider value={value}>
      {children}
    </OnlineStatusContext.Provider>
  );
};

export default OnlineStatusContext;
