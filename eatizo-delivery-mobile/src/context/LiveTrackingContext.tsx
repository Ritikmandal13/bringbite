// ─── LiveTrackingContext ───────────────────────────────────────────────────────
// Manages real-time GPS tracking during active deliveries.
// Calculates distance using the Haversine formula and accumulates total trip distance.
//
// Swap guide: Uncomment the API call in sendLocationUpdate to start
// sending real location updates to the server.
// ────────────────────────────────────────────────────────────────────────────────

import React, { createContext, useContext, useState, useCallback, useRef, ReactNode } from 'react';
import * as Location from 'expo-location';

// ─── Types ────────────────────────────────────────────────────────────────────

interface LocationCoords {
  latitude: number;
  longitude: number;
}

interface LiveTrackingContextType {
  /** Current GPS coordinates (null when not tracking) */
  partnerLocation: LocationCoords | null;

  /** Total distance traveled during current delivery (km) */
  totalDistance: number;

  /** Whether tracking is active */
  isTracking: boolean;

  /** Start tracking — call when order is accepted */
  startTracking: () => Promise<void>;

  /** Stop tracking — call when order is completed/cancelled */
  stopTracking: () => void;
}

// ─── Haversine Formula ────────────────────────────────────────────────────────
// Calculates the distance between two GPS coordinates in kilometers.

function haversineDistance(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

// ─── Constants ────────────────────────────────────────────────────────────────

/** Minimum distance change (meters) to trigger a location update */
const DISTANCE_FILTER = 20;

/** How often to check for location changes (ms) */
const TIME_INTERVAL = 5000;

/** Minimum distance between updates to count as movement (km) */
const MIN_MOVEMENT_KM = 0.005; // 5 meters

/** Interval for sending location to server (ms) */
const SERVER_UPDATE_INTERVAL = 30000; // 30 seconds

// ─── Context ──────────────────────────────────────────────────────────────────

const LiveTrackingContext = createContext<LiveTrackingContextType | undefined>(undefined);

export const useLiveTracking = (): LiveTrackingContextType => {
  const context = useContext(LiveTrackingContext);
  if (!context) {
    throw new Error('useLiveTracking must be used within a LiveTrackingProvider');
  }
  return context;
};

// ─── Provider ─────────────────────────────────────────────────────────────────

interface Props {
  children: ReactNode;
}

export const LiveTrackingProvider: React.FC<Props> = ({ children }) => {
  const [partnerLocation, setPartnerLocation] = useState<LocationCoords | null>(null);
  const [totalDistance, setTotalDistance] = useState(0);
  const [isTracking, setIsTracking] = useState(false);

  // Refs for mutable state that doesn't need re-renders
  const locationSubscription = useRef<Location.LocationSubscription | null>(null);
  const lastLocation = useRef<LocationCoords | null>(null);
  const distanceAccumulator = useRef(0);
  const lastServerUpdate = useRef(0);

  // ── Start Tracking ─────────────────────────────────────────────────────

  const startTracking = useCallback(async () => {
    if (isTracking) {
      console.log('[LiveTracking] Already tracking');
      return;
    }

    try {
      // Ensure permission
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status !== 'granted') {
        const { status: newStatus } = await Location.requestForegroundPermissionsAsync();
        if (newStatus !== 'granted') {
          console.warn('[LiveTracking] Location permission denied');
          return;
        }
      }

      // Reset distance
      distanceAccumulator.current = 0;
      lastLocation.current = null;
      lastServerUpdate.current = Date.now();
      setTotalDistance(0);
      setIsTracking(true);

      console.log('[LiveTracking] 📍 Starting GPS tracking');

      // Get initial position
      const initial = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const initialCoords: LocationCoords = {
        latitude: initial.coords.latitude,
        longitude: initial.coords.longitude,
      };

      setPartnerLocation(initialCoords);
      lastLocation.current = initialCoords;

      // Start watching position changes
      locationSubscription.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          distanceInterval: DISTANCE_FILTER,
          timeInterval: TIME_INTERVAL,
        },
        (location) => {
          handleLocationUpdate({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          });
        }
      );
    } catch (error) {
      console.warn('[LiveTracking] Failed to start tracking:', error);
      setIsTracking(false);
    }
  }, [isTracking]);

  // ── Stop Tracking ──────────────────────────────────────────────────────

  const stopTracking = useCallback(() => {
    console.log(`[LiveTracking] 🛑 Stopping — total distance: ${distanceAccumulator.current.toFixed(2)}km`);

    if (locationSubscription.current) {
      locationSubscription.current.remove();
      locationSubscription.current = null;
    }

    setIsTracking(false);
    // Don't reset partnerLocation or totalDistance — components may still need them
  }, []);

  // ── Handle Location Update ─────────────────────────────────────────────

  const handleLocationUpdate = (newCoords: LocationCoords) => {
    setPartnerLocation(newCoords);

    // Calculate distance from last known position
    if (lastLocation.current) {
      const dist = haversineDistance(
        lastLocation.current.latitude,
        lastLocation.current.longitude,
        newCoords.latitude,
        newCoords.longitude
      );

      // Only count if movement is above minimum threshold (filters GPS jitter)
      if (dist >= MIN_MOVEMENT_KM) {
        distanceAccumulator.current += dist;
        setTotalDistance(parseFloat(distanceAccumulator.current.toFixed(2)));
      }
    }

    lastLocation.current = newCoords;

    // Send to server periodically
    const now = Date.now();
    if (now - lastServerUpdate.current >= SERVER_UPDATE_INTERVAL) {
      lastServerUpdate.current = now;
      sendLocationUpdate(newCoords);
    }
  };

  // ── Send Location to Server ────────────────────────────────────────────

  const sendLocationUpdate = (coords: LocationCoords) => {
    // TODO: Replace with real API call
    // await api.post(API_ENDPOINTS.LOCATION.UPDATE, {
    //   latitude: coords.latitude,
    //   longitude: coords.longitude,
    //   distance: distanceAccumulator.current,
    // });
    console.log(
      `[LiveTracking] 📡 Server update — lat: ${coords.latitude.toFixed(6)}, ` +
      `lng: ${coords.longitude.toFixed(6)}, distance: ${distanceAccumulator.current.toFixed(2)}km`
    );
  };

  // ── Context Value ──────────────────────────────────────────────────────

  const value: LiveTrackingContextType = {
    partnerLocation,
    totalDistance,
    isTracking,
    startTracking,
    stopTracking,
  };

  return (
    <LiveTrackingContext.Provider value={value}>
      {children}
    </LiveTrackingContext.Provider>
  );
};

export default LiveTrackingContext;
