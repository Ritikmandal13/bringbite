import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useMemo, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PermissionsAndroid, Platform, Alert, AppState } from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import api from '../Api/api';
import { useAppSelector } from '../store/hooks';
import GigStatusService from '../Services/GigStatusService';
import backgroundOrderService from '../Services/BackgroundOrderService';
import { getKolkataTime, convertToKolkataTime, hasStartTimePassed } from '../Utils/TimeZoneUtils';
import { ToastService } from '../Utils/ToastService';

interface OnlineStatusContextType {
  isOnline: boolean;
  toggleOnlineStatus: () => Promise<{ success: boolean; error?: string }>;
  setOnlineStatus: (status: boolean) => Promise<void>;
  isLocationTrackingActive: boolean;
  isOrderPollingActive: boolean;
  isAutoStatusEnabled: boolean;
  setAutoStatusEnabled: (enabled: boolean) => Promise<void>;
  nextGigInfo: { gig: any | null; timeUntilStart: number };
  latestOrders: any[];
  latestReturnRequests: any[];
  setLatestReturnRequests: (returnRequests: any[]) => void;
}

export const OnlineStatusContext = createContext<OnlineStatusContextType | undefined>(undefined);

const ONLINE_STATUS_STORAGE_KEY = '@app_online_status';

interface OnlineStatusProviderProps {
  children: ReactNode;
}

export const OnlineStatusProvider: React.FC<OnlineStatusProviderProps> = ({ children }) => {
  const [isOnline, setIsOnline] = useState(false);
  const [isLocationTrackingActive, setIsLocationTrackingActive] = useState(false);
  const [isOrderPollingActive, setIsOrderPollingActive] = useState(false);
  const [isAutoStatusEnabled, setIsAutoStatusEnabled] = useState(false);
  const [nextGigInfo, setNextGigInfo] = useState<{ gig: any | null; timeUntilStart: number }>({ gig: null, timeUntilStart: 0 });
  const [latestOrders, setLatestOrders] = useState<any[]>([]);
  const [latestReturnRequests, setLatestReturnRequests] = useState<any[]>([]);

  const { token } = useAppSelector((state) => state.auth) as { token: string | null };
  const gigStatusService = useRef(GigStatusService.getInstance());

  // Tracking intervals
  const locationTrackingInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const orderPollingInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const locationWatchId = useRef<number | null>(null);
  const isTrackingActive = useRef(false);
  const isUpdatingLocationRef = useRef(false);
  const lastLocationUpdateRef = useRef<number>(0);

  // Load online status and auto status settings on mount
  useEffect(() => {
    loadOnlineStatus();
    loadAutoStatusSettings();
  }, []);

  // Check booked gigs on app startup and auto-offline if no gigs
  const checkBookedGigsOnStartup = useCallback(async () => {
    if (!token) return;

    try {
      // Use GigStatusService to check if user should be online based on gigs
      const shouldBeOnline = await gigStatusService.current.checkStartupGigStatus(token, isOnline);

      // If user is currently online but has no active gigs, set offline
      if (isOnline && !shouldBeOnline) {
        await setOnlineStatus(false);

        // Update server status as well
        try {
          await api.deliveryAPI.toggleStatus(token, 0);
        } catch (error) {
          ToastService.showError('Error updating server status');
        }
      }
    } catch (error) {
      ToastService.showError('Error updating status');
    }
  }, [token, isOnline]);

  useEffect(() => {
    if (token && isOnline) {
      // Add a small delay to ensure app is fully loaded
      const timer = setTimeout(() => {
        checkBookedGigsOnStartup();
      }, 2000); // 2 second delay

      return () => clearTimeout(timer);
    }
  }, [token, isOnline, checkBookedGigsOnStartup]);

  // Handle online status changes
  useEffect(() => {
    if (isOnline && token) {
      startAutomaticTracking();

      // Start gig status monitoring if auto status is enabled
      if (isAutoStatusEnabled) {
        startGigStatusMonitoring();
      }

      // Update background service with user status
      updateBackgroundService();
    } else {
      stopAutomaticTracking();

      // Stop gig status monitoring when offline
      stopGigStatusMonitoring();

      // Update background service
      updateBackgroundService();
    }
  }, [isOnline, token, isAutoStatusEnabled]);

  // Handle auto status changes
  useEffect(() => {
    if (isAutoStatusEnabled && isOnline && token) {
      startGigStatusMonitoring();
    } else {
      stopGigStatusMonitoring();
    }
  }, [isAutoStatusEnabled, isOnline, token]);

  const loadOnlineStatus = useCallback(async () => {
    try {
      const savedStatus = await AsyncStorage.getItem(ONLINE_STATUS_STORAGE_KEY);
      if (savedStatus !== null) {
        const status = JSON.parse(savedStatus);
        setIsOnline(status);
      }
    } catch (error) {
      ToastService.showError('Error loading online status');
    }
  }, []);

  const loadAutoStatusSettings = useCallback(async () => {
    try {
      const autoEnabled = await gigStatusService.current.isAutoStatusEnabled();
      setIsAutoStatusEnabled(autoEnabled);
    } catch (error) {
      ToastService.showError('Error loading auto status settings');
    }
  }, []);

  // Request location permission
  const requestLocationPermission = async (): Promise<boolean> => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'This app needs access to location for automatic tracking.',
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
          ToastService.showError('Error getting location');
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

  // Send location update
  const sendLocationUpdate = async (location: { latitude: number; longitude: number }) => {
    if (!token) return;

    // Prevent duplicate calls - throttle to at least 30 seconds between calls
    const now = Date.now();
    const timeSinceLastUpdate = now - lastLocationUpdateRef.current;
    if (isUpdatingLocationRef.current || timeSinceLastUpdate < 30000) {
      return;
    }

    isUpdatingLocationRef.current = true;
    lastLocationUpdateRef.current = now;

    try {
      const response = await api.deliveryAPI.updateLocation(
        token,
        location.latitude,
        location.longitude
      );
    } catch (error: any) {
      // Suppress 429 errors - don't show toast for rate limiting
      if (!error?.message?.includes('429') && !error?.message?.includes('Too many requests')) {
        ToastService.showError('Error updating status');
      }
    } finally {
      isUpdatingLocationRef.current = false;
    }
  };

  const POLLING_BACKOFF_MS = 60000; // 1 minute
  const POLLING_INTERVAL_MS = 45000; // 45 seconds
  const orderPollingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPollingBackedOff = useRef(false);

  const scheduleNextPoll = useCallback(
    (delay: number, pollFn: () => Promise<void>) => {
      if (orderPollingTimeout.current) {
        clearTimeout(orderPollingTimeout.current);
      }

      orderPollingTimeout.current = setTimeout(() => {
        pollFn();
      }, delay);
    },
    [],
  );

  // Poll for order requests
  const pollOrderRequests = useCallback(async () => {
    if (!token) return;

    try {
      const response = await api.deliveryAPI.orderRequest(token);

      const orders =
        (Array.isArray(response?.data) && response.data) ||
        (Array.isArray(response?.message) && response.message) ||
        [];

      setLatestOrders(orders);

      // Update background service with latest order ID
      if (orders.length > 0) {
        const latestOrder = orders[0];
        backgroundOrderService.updateLastOrderId(latestOrder.id);
      }

      isPollingBackedOff.current = false;
      scheduleNextPoll(POLLING_INTERVAL_MS, pollOrderRequests);
    } catch (error: any) {
      if (error instanceof Error && error.message.includes('status: 429')) {
        console.warn('⚠️ Order request rate limited (429). Applying backoff.');
        isPollingBackedOff.current = true;
        scheduleNextPoll(POLLING_BACKOFF_MS, pollOrderRequests);
      } else {
        ToastService.showError('Error requesting orders');
        scheduleNextPoll(POLLING_INTERVAL_MS, pollOrderRequests);
      }
    }
  }, [token, scheduleNextPoll]);

  // Start automatic tracking
  const startAutomaticTracking = async () => {
    if (isTrackingActive.current) {
      return;
    }
    isTrackingActive.current = true;

    // Request location permission
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      isTrackingActive.current = false;
      return;
    }

    // Start location tracking
    setIsLocationTrackingActive(true);

    // Get initial location and start watching
    try {
      const initialLocation = await getCurrentLocation();
      await sendLocationUpdate(initialLocation);

      // Start location watching
      locationWatchId.current = Geolocation.watchPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          sendLocationUpdate(location);
        },
        (error) => {
          ToastService.showError('Error watching location');
        },
        {
          enableHighAccuracy: true,
          distanceFilter: 100, // Update every 100 meters
          interval: 40000, // Update every 40 seconds
          fastestInterval: 30000,
        },
      );

      // Set up periodic location updates (every 10 minutes)
      locationTrackingInterval.current = setInterval(async () => {
        try {
          const location = await getCurrentLocation();
          await sendLocationUpdate(location);
        } catch (error) {
          ToastService.showError('Error in periodic location update');
        }
      }, 600000); // 10 minutes
    } catch (error) {
      ToastService.showError('Failed to start location tracking');
      setIsLocationTrackingActive(false);
      isTrackingActive.current = false;
      return;
    }

    // Start order request polling
    setIsOrderPollingActive(true);

    // Initial poll
    await pollOrderRequests();
  };

  // Stop automatic tracking
  const stopAutomaticTracking = () => {
    isTrackingActive.current = false;

    // Stop location tracking
    if (locationTrackingInterval.current) {
      clearInterval(locationTrackingInterval.current);
      locationTrackingInterval.current = null;
    }

    if (locationWatchId.current !== null) {
      Geolocation.clearWatch(locationWatchId.current);
      locationWatchId.current = null;
    }

    setIsLocationTrackingActive(false);

    // Stop order polling
    if (orderPollingInterval.current) {
      clearInterval(orderPollingInterval.current);
      orderPollingInterval.current = null;
    }
    if (orderPollingTimeout.current) {
      clearTimeout(orderPollingTimeout.current);
      orderPollingTimeout.current = null;
    }

    setIsOrderPollingActive(false);
    setLatestOrders([]);
  };

  const setOnlineStatus = useCallback(async (status: boolean) => {
    try {
      setIsOnline(status);
      await AsyncStorage.setItem(ONLINE_STATUS_STORAGE_KEY, JSON.stringify(status));
    } catch (error) {
      ToastService.showError('Error saving online status');
    }
  }, []);

  const setAutoStatusEnabled = useCallback(async (enabled: boolean) => {
    try {
      setIsAutoStatusEnabled(enabled);
      await gigStatusService.current.setAutoStatusEnabled(enabled);
    } catch (error) {
      ToastService.showError('Error setting auto status');
    }
  }, []);

  const toggleOnlineStatus = useCallback(async (): Promise<{ success: boolean; error?: string }> => {
    const newStatus = !isOnline;

    // If trying to go online, check booked gigs
    if (newStatus && token) {
      try {
        // Fetch booked gigs
        const response = await api.deliveryAPI.getMyBookingsGigs(token);

        if (response.status === 1 && response.data && response.data.bookings) {
          const bookings = response.data.bookings;

          // Get current time in UTC milliseconds for accurate comparison
          const currentTime = new Date();
          const currentTimeMs = currentTime.getTime();

          // Find the earliest upcoming gig start time (closest future gig)
          let earliestGigStartTime: Date | null = null as Date | null;

          bookings.forEach((booking: any) => {
            if (booking.start_time) {
              try {
                // Parse the start time from API (handles UTC, ISO, and timezone formats)
                const startTime = new Date(booking.start_time);

                // Validate the date
                if (isNaN(startTime.getTime())) {
                  console.warn('Invalid start_time in booking:', booking.start_time);
                  return;
                }

                // Get start time in UTC milliseconds for comparison
                const startTimeMs = startTime.getTime();

                // Only consider gigs that haven't started yet (startTime is in the future)
                // Check: startTime > currentTime (gig hasn't started)
                if (startTimeMs > currentTimeMs) {
                  // Find the earliest (closest) upcoming gig
                  if (!earliestGigStartTime || startTimeMs < earliestGigStartTime.getTime()) {
                    earliestGigStartTime = startTime;
                  }
                }
              } catch (error) {
                console.warn('Error parsing start_time:', booking.start_time, error);
                return;
              }
            }
          });

          // If there's an upcoming gig, check if current time is before its start time
          if (earliestGigStartTime) {
            const earliestGigStartTimeMs = earliestGigStartTime.getTime();

            // Debug logging
            const currentTimeFormatted = currentTime.toLocaleString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              second: '2-digit',
              hour12: true,
              timeZone: 'Asia/Kolkata'
            });
            const gigStartTimeFormatted = earliestGigStartTime.toLocaleString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              second: '2-digit',
              hour12: true,
              timeZone: 'Asia/Kolkata'
            });
            

            // CRITICAL VALIDATION: Block if current time is BEFORE gig start time
            // Example: Gig starts at 5:13 PM, current time is 5:00 PM → Block (5:00 < 5:13)
            // Example: Gig starts at 5:13 PM, current time is 5:13 PM → Allow (5:13 >= 5:13)
            // Example: Gig starts at 5:13 PM, current time is 5:15 PM → Allow (5:15 >= 5:13)
            if (currentTimeMs < earliestGigStartTimeMs) {
              // Format the gig start time for display in Kolkata timezone
              const gigStartTime = earliestGigStartTime.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true,
                timeZone: 'Asia/Kolkata'
              });

              // Calculate time remaining in milliseconds
              const timeDiff = earliestGigStartTimeMs - currentTimeMs;
              const minutesRemaining = Math.floor(timeDiff / (1000 * 60));

              // Only block if there's time remaining (more than 0 minutes)
              if (minutesRemaining > 0) {
                const hoursRemaining = Math.floor(minutesRemaining / 60);
                const minsRemaining = minutesRemaining % 60;

                let timeRemainingText = '';
                if (hoursRemaining > 0) {
                  timeRemainingText = `${hoursRemaining} hour${hoursRemaining > 1 ? 's' : ''}${minsRemaining > 0 ? ` and ${minsRemaining} minute${minsRemaining > 1 ? 's' : ''}` : ''}`;
                } else {
                  timeRemainingText = `${minsRemaining} minute${minsRemaining > 1 ? 's' : ''}`;
                }

                const errorMessage = `You can only go online from ${gigStartTime} onwards. Your booked gig starts in ${timeRemainingText}. Please wait until then to go online.`;
                return { success: false, error: errorMessage };
              }
            }
          }
        }
      } catch (error) {
        ToastService.showError('Error checking booked gigs');
        // If error checking gigs, allow going online (don't block)
      }
    }

    // If checks pass or going offline, proceed with status change
    await setOnlineStatus(newStatus);
    return { success: true };
  }, [isOnline, setOnlineStatus, token]);

  // Start gig status monitoring
  const startGigStatusMonitoring = useCallback(async () => {
    if (!token) return;

    try {
      await gigStatusService.current.startMonitoring(token);


      // Update next gig info
      updateNextGigInfo();
    } catch (error) {
      ToastService.showError('Error starting gig status monitoring');
    }
  }, [token]);

  // Stop gig status monitoring
  const stopGigStatusMonitoring = useCallback(() => {
    gigStatusService.current.stopMonitoring();

  }, []);

  // Update next gig information
  const updateNextGigInfo = useCallback(async () => {
    try {
      const nextGig = await gigStatusService.current.getNextGigInfo();
      setNextGigInfo(nextGig);
    } catch (error) {
      ToastService.showError('Error updating next gig info');
    }
  }, []);

  // Update next gig info periodically
  useEffect(() => {
    const interval = setInterval(() => {
      updateNextGigInfo();
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []); // Remove updateNextGigInfo from dependencies

  // Update background service with current status
  const updateBackgroundService = useCallback(async () => {
    try {
      // Check if user has booked gigs
      let hasBookedGigs = false;
      if (token) {
        const nextGig = await gigStatusService.current.getNextGigInfo();
        hasBookedGigs = !!nextGig.gig;
      }

      // Update background service
      backgroundOrderService.setUserStatus(token, isOnline, hasBookedGigs);
    } catch (error) {
      ToastService.showError('Error updating background service');
    }
  }, [token, isOnline]);

  // Handle app state changes
  useEffect(() => {
    const handleAppStateChange = async (nextAppState: string) => {
      if (nextAppState === 'active' && isAutoStatusEnabled && isOnline && token) {
        // App came to foreground, refresh gig status
        try {
          await gigStatusService.current.forceRefresh(token);
          updateNextGigInfo();
        } catch (error) {
          ToastService.showError('Error refreshing gig status on app resume');
        }
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription?.remove();
  }, [isAutoStatusEnabled, isOnline, token, updateNextGigInfo]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAutomaticTracking();
      stopGigStatusMonitoring();
      backgroundOrderService.destroy();
    };
  }, [stopGigStatusMonitoring]);

  // Memoize context value to prevent unnecessary re-renders
  const value: OnlineStatusContextType = useMemo(() => ({
    isOnline,
    toggleOnlineStatus,
    setOnlineStatus,
    isLocationTrackingActive,
    isOrderPollingActive,
    isAutoStatusEnabled,
    setAutoStatusEnabled,
    nextGigInfo,
    latestOrders,
    latestReturnRequests,
    setLatestReturnRequests,
  }), [isOnline, toggleOnlineStatus, setOnlineStatus, isLocationTrackingActive, isOrderPollingActive, isAutoStatusEnabled, setAutoStatusEnabled, nextGigInfo, latestOrders, latestReturnRequests, setLatestReturnRequests]);

  return (
    <OnlineStatusContext.Provider value={value}>
      {children}
    </OnlineStatusContext.Provider>
  );
};

export const useOnlineStatus = (): OnlineStatusContextType => {
  const context = useContext(OnlineStatusContext);
  if (context === undefined) {
    throw new Error('useOnlineStatus must be used within an OnlineStatusProvider');
  }
  return context;
};
