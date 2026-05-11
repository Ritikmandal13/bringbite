import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, FONTS } from '../../Constants/constants';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { useOnlineStatus } from '../../Contexts/OnlineStatusContext';
import { useToast } from '../../Contexts/ToastContext';
import { deliveryAPI } from '../../Api/api';
import { useAppSelector } from '../../store/hooks';
import Geolocation from 'react-native-geolocation-service';
import { useOrderModal } from '../../Contexts/OrderModalContext';
import OrderNotificationModal from '../Common/Modal/OrderNotificationModal';
import EmergencyModal from '../Common/Modal/EmergencyModal';
import { useNavigationWithLoading } from '../../Hooks';
import Sound from 'react-native-sound';

export interface UserData {
  id: number;
  name: string;
  email: string;
  role_id: number;
  delivery_boy_id: number;
  delivery_boy_name: string;
  delivery_boy_mobile: string;
  delivery_boy_dob: string;
  delivery_boy_father_name: string | null;
  delivery_boy_gender: string | null;
  delivery_boy_job_type: string | null;
  delivery_boy_vehicle_type: string | null;
  delivery_boy_shift: string | null;
  delivery_boy_driving_license_url: string;
  delivery_boy_national_identity_card_url: string;
  delivery_boy_selfie_url: string;
  delivery_boy_pan_card_url: string;
  delivery_boy_vehicle_rc_url: string;
  token: string;
  token_type: string;
}

interface HeaderProps {
  onNotificationPress?: () => void; // Optional, will use internal navigation if not provided
  onStatusToggle?: (isOnline: boolean) => void;
  stats: {
    totalEarnings: number;
    totalOrders: number;
    pendingOrders: number;
  };
  user?: UserData | null;
}

const Header: React.FC<HeaderProps> = ({
  onNotificationPress,
  onStatusToggle,
  stats,
  user,
}) => {
  const { top } = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const { isOnline, toggleOnlineStatus, setOnlineStatus, isLocationTrackingActive, isOrderPollingActive, latestOrders } = useOnlineStatus();
  const { user: currentUser, token } = useAppSelector((state) => state.auth) as { user: any; token: string | null };
  const { showToast } = useToast();
  const { isModalVisible, currentOrder, showOrderModal, hideOrderModal, onOrderAccepted, onOrderRejected } = useOrderModal();
  const navigation = useNavigationWithLoading();

  // Location tracking states
  const locationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const deliveryLocationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [isLocationTracking, setIsLocationTracking] = useState(false);
  const lastShownOrderId = useRef<number | null>(null);
  const isUpdatingLocationRef = useRef(false);
  const lastLocationUpdateRef = useRef<number>(0);
  const isSendingLocationRef = useRef(false);
  const lastSendLocationRef = useRef<number>(0);
  
  // Emergency modal state
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);

  // Notification polling refs
  const notificationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const notificationSoundRef = useRef<Sound | null>(null);
  const previousNotificationIdsRef = useRef<Set<string>>(new Set());

  // Request location permission
  const requestLocationPermission = useCallback(async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'This app needs access to location to track your position for delivery services.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true;
  }, []);

  // Get current location
  const getCurrentLocation = useCallback(() => {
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
          maximumAge: 10000,
        }
      );
    });
  }, []);

  // Send location to server
  const sendLocationToServer = useCallback(async (latitude: number, longitude: number) => {
    if (!token) {     
      return;
    }

    // Prevent duplicate calls - throttle to at least 30 seconds between calls
    const now = Date.now();
    const timeSinceLastSend = now - lastSendLocationRef.current;
    if (isSendingLocationRef.current || timeSinceLastSend < 30000) {
      return;
    }

    isSendingLocationRef.current = true;
    lastSendLocationRef.current = now;

    try {      
      const response = await deliveryAPI.updateLocation(token, latitude, longitude);      
    } catch (error: any) {
      // Suppress 429 errors - don't show toast for rate limiting
      if (!error?.message?.includes('429') && !error?.message?.includes('Too many requests')) {
      showToast('Error sending location', 'error');
      }
    } finally {
      isSendingLocationRef.current = false;
    }
  }, [token, showToast]);

  // Call delivery location endpoint every 40 seconds
  const callDeliveryLocationUpdate = useCallback(async () => {
    if (!token) {
      return;
    }

    // Prevent duplicate calls - throttle to at least 30 seconds between calls
    const now = Date.now();
    const timeSinceLastUpdate = now - lastLocationUpdateRef.current;
    if (isUpdatingLocationRef.current || timeSinceLastUpdate < 30000) {
      return;
    }

    isUpdatingLocationRef.current = true;
    lastLocationUpdateRef.current = now;

    try {
      const hasPermission = await requestLocationPermission();
      if (!hasPermission) {
        return;
      }

      const location = await getCurrentLocation() as { latitude: number; longitude: number };
      await deliveryAPI.updateLocation(token, location.latitude, location.longitude);
    } catch (error: any) {
      console.error('Error calling delivery location endpoint:', error);
      // Suppress 429 errors - don't log or show toast
      if (!error?.message?.includes('429') && !error?.message?.includes('Too many requests')) {
        // Only log non-rate-limiting errors
      }
    } finally {
      isUpdatingLocationRef.current = false;
    }
  }, [token, getCurrentLocation, requestLocationPermission]);

  // Start location tracking
  const startLocationTracking = useCallback(async () => {
    if (isLocationTracking) {
      return;
    }

    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {      
      return;
    }

    setIsLocationTracking(true);   

    // Send location and order request immediately
    try {
      const location = await getCurrentLocation() as { latitude: number; longitude: number };
      await sendLocationToServer(location.latitude, location.longitude);
    } catch (error) {
      showToast('Error getting initial location or sending order request', 'error');
    }

    // Set up interval for continuous tracking
    const interval = setInterval(async () => {
      try {
        const location = await getCurrentLocation() as { latitude: number; longitude: number };
        await sendLocationToServer(location.latitude, location.longitude);
      } catch (error) {
        showToast('Error in location tracking interval', 'error');
      }
    }, 60000); // Every 60 seconds (1 minute)

    locationIntervalRef.current = interval;
  }, [isLocationTracking, requestLocationPermission, getCurrentLocation, sendLocationToServer]);

  // Stop location tracking
  const stopLocationTracking = useCallback(() => {
    if (locationIntervalRef.current) {
      clearInterval(locationIntervalRef.current);
      locationIntervalRef.current = null;
    }
    setIsLocationTracking(false); 
  }, []);

  // Emergency modal handler
  const handleEmergencyPress = useCallback(() => {
    setShowEmergencyModal(true);
  }, []);

  // Notification press handler
  const handleNotificationPress = useCallback(() => {
    if (onNotificationPress) {
      // If custom handler is provided, use it
      onNotificationPress();
    } else {
      // Otherwise, navigate to Notification screen
      navigation.navigate('Notification');
    }
  }, [onNotificationPress, navigation]);

  // Fetch notifications and detect new ones
  const fetchNotifications = useCallback(async () => {
    if (!token) {
      return;
    }

    try {
      const response = await deliveryAPI.getNotifications(token, 50, 0);
      
      if (response.status === 1 && response.data) {
        const rawNotifications = response.data.notifications || [];
        const currentNotificationIds = new Set(rawNotifications.map((notif: any) => String(notif.id)));
        const previousIds = previousNotificationIdsRef.current;
        
        // Find new notifications (present in current but not in previous)
        const newNotificationIds = rawNotifications
          .filter((notif: any) => !previousIds.has(String(notif.id)))
          .map((notif: any) => String(notif.id));
        
        // Play sound if there are new notifications
        if (newNotificationIds.length > 0 && notificationSoundRef.current) {
          try {
            notificationSoundRef.current.play((success) => {
              if (!success) {
                console.log('Failed to play notification sound');
              }
            });
          } catch (error) {
            console.error('Error playing notification sound:', error);
          }
        }
        
        // Update previous notification IDs
        previousNotificationIdsRef.current = currentNotificationIds;
      }
    } catch (error) {
      // Silent fail - don't show error for background notification fetching
      console.error('Error fetching notifications:', error);
    }
  }, [token]);

  // Initialize notification sound
  useEffect(() => {
    // Enable playback in silence mode
    Sound.setCategory('Playback');
    
    // Initialize the sound
    // Note: The audio file must be placed in:
    // Android: android/app/src/main/res/raw/notification.mp3
    // iOS: ios/BringmartDeliveryPartner/Resources/notification.mp3
    notificationSoundRef.current = new Sound(
      'notification.mp3',
      Sound.MAIN_BUNDLE,
      (error) => {
        if (error) {
          // Silently handle error - file may not be in native bundle yet
          // This is expected if the file hasn't been copied to the native bundle
          notificationSoundRef.current = null;
        } else {
          if (notificationSoundRef.current) {
            notificationSoundRef.current.setVolume(0.8);
          }
        }
      }
    );

    // Cleanup on unmount
    return () => {
      if (notificationSoundRef.current) {
        notificationSoundRef.current.stop(() => {
          notificationSoundRef.current?.release();
          notificationSoundRef.current = null;
        });
      }
    };
  }, []);

  // Setup notification polling every 15 seconds
  useEffect(() => {
    if (!token) {
      return;
    }

    // Fetch immediately on mount
    fetchNotifications();

    // Set up interval to fetch every 15 seconds
    notificationIntervalRef.current = setInterval(() => {
      fetchNotifications();
    }, 15000); // 15 seconds

    // Cleanup on unmount
    return () => {
      if (notificationIntervalRef.current) {
        clearInterval(notificationIntervalRef.current);
        notificationIntervalRef.current = null;
      }
    };
  }, [token, fetchNotifications]);

  // Setup delivery location endpoint call every 40 seconds
  useEffect(() => {
    if (!token) {
      return;
    }

    // Request permission and call immediately on mount
    requestLocationPermission().then((hasPermission) => {
      if (hasPermission) {
        callDeliveryLocationUpdate();
      }
    });

    // Set up interval to call every 40 seconds
    deliveryLocationIntervalRef.current = setInterval(() => {
      callDeliveryLocationUpdate();
    }, 40000); // 40 seconds

    // Cleanup on unmount
    return () => {
      if (deliveryLocationIntervalRef.current) {
        clearInterval(deliveryLocationIntervalRef.current);
        deliveryLocationIntervalRef.current = null;
      }
    };
  }, [token, callDeliveryLocationUpdate, requestLocationPermission]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopLocationTracking();
      if (deliveryLocationIntervalRef.current) {
        clearInterval(deliveryLocationIntervalRef.current);
        deliveryLocationIntervalRef.current = null;
      }
      if (notificationIntervalRef.current) {
        clearInterval(notificationIntervalRef.current);
        notificationIntervalRef.current = null;
      }
    };
  }, [stopLocationTracking]);

  useEffect(() => {
    if (!latestOrders || latestOrders.length === 0) {
      lastShownOrderId.current = null;
      return;
    }

    const latestOrder = latestOrders[0];
    const primaryId = latestOrder?.id ?? latestOrder?.order_id ?? null;

    if (!primaryId) {
      return;
    }

    if (lastShownOrderId.current === primaryId) {
      return;
    }

    lastShownOrderId.current = primaryId;
    showOrderModal(latestOrder);
  }, [latestOrders, showOrderModal]);

  useEffect(() => {
    if (isOnline) {
      startLocationTracking();
    } else {
      stopLocationTracking();
    }
  }, [isOnline, startLocationTracking, stopLocationTracking]);

  // Helper function to check gig timing without updating state
  const checkGigTiming = async (): Promise<{ success: boolean; error?: string }> => {
    if (!token) {
      return { success: true }; // No token, skip check
    }

    try {
      // Fetch booked gigs
      const response = await deliveryAPI.getMyBookingsGigs(token);
      
      if (response.status === 1 && response.data && response.data.bookings) {
        const bookings = response.data.bookings;
        
        // Get current time in UTC milliseconds for accurate comparison
        const currentTime = new Date();
        const currentTimeMs = currentTime.getTime();
        
        // Find the earliest upcoming gig start time (closest future gig)
        let earliestGigStartTime: Date | null = null;
        
        bookings.forEach((booking: any) => {
          if (booking.start_time) {
            try {
              const startTime = new Date(booking.start_time);
              
              if (isNaN(startTime.getTime())) {
                return;
              }
              
              const startTimeMs = startTime.getTime();
              
              // Only consider gigs that haven't started yet
              if (startTimeMs > currentTimeMs) {
                if (!earliestGigStartTime || startTimeMs < (earliestGigStartTime as Date).getTime()) {
                  earliestGigStartTime = startTime;
                }
              }
            } catch (error) {
              console.warn('Error parsing start_time:', booking.start_time, error);
            }
          }
        });
        
        // Check if current time is before gig start time
        if (earliestGigStartTime) {
          const gigStartDate = earliestGigStartTime as Date;
          const earliestGigStartTimeMs = gigStartDate.getTime();
          
          if (currentTimeMs < earliestGigStartTimeMs) {
            const gigStartTime = gigStartDate.toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              hour12: true,
              timeZone: 'Asia/Kolkata'
            });
            
            const timeDiff = earliestGigStartTimeMs - currentTimeMs;
            const minutesRemaining = Math.floor(timeDiff / (1000 * 60));
            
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
      showToast('Error checking booked gigs', 'error');
      // If error checking gigs, allow going online (don't block)
    }
    
    return { success: true };
  };

  const handleToggleStatus = async () => {    
    try {
      if (!token) {
        showToast('Authentication required', 'error');
        return;
      }

      const newStatus = !isOnline;    

      // If trying to go online, first check gig timing (without updating state)
      if (newStatus) {
        const gigCheckResult = await checkGigTiming();
        
        // If gig timing check fails, show error and return
        if (!gigCheckResult.success && gigCheckResult.error) {
          showToast(gigCheckResult.error, 'error');
          return;
        }
      }

      // Call API to update server status
      const response = await deliveryAPI.toggleStatus(token, newStatus ? 1 : 0);      
     
      
      // Only update local state if API returns status === 1
      if (response.status === 1) {
        // Update the local state
        await setOnlineStatus(newStatus);
        
        // Show message from response if available, otherwise show default message
        const statusMessage = response.message || (newStatus ? 'Successfully marked as online!' : 'Successfully marked as offline!');
        const toastType = newStatus ? 'success' : 'warning';
        showToast(statusMessage, toastType);
        
        // Notify parent component about status change
        if (onStatusToggle) {
          onStatusToggle(newStatus);
        }
        
        // Get updated status after toggle
        try {
          const statusResponse = await deliveryAPI.getUserCurrentStatus(token);         
          
        } catch (statusError) {        
          showToast('Error fetching updated status', 'error');
        }
      } else {
        // If status is 0 or any other value, don't update local state
        // Show the message from response
        const message = typeof response.message === 'string' ? response.message : 'Failed to update status';
        showToast(message, 'error');
      }
    } catch (error) {     
      showToast('Failed to update status', 'error');
    }
  };

  return (
    <View style={[styles.header, { backgroundColor: theme.colors.primary }]}>
      <View style={styles.headerTop}>
        {/* Online Toggle - Left Side */}
        <TouchableOpacity style={styles.toggleButton} onPress={handleToggleStatus}>
          <View style={[styles.toggleTrack, { backgroundColor: isOnline ? COLORS.green : 'rgba(255, 255, 255, 0.3)' }]}>
            <Text style={[
              styles.toggleText, 
              { 
                color: isOnline ? COLORS.white : 'rgba(255, 255, 255, 0.7)',
                textAlign: isOnline ? 'right' : 'left',
                paddingRight: isOnline ? moderateScale(30) : 0,
                paddingLeft: isOnline ? 0 : moderateScale(30),
              }
            ]}>
              {isOnline ? 'Online' : 'Offline'}
            </Text>
            <View style={[styles.toggleThumb, {
              backgroundColor: COLORS.white,
              left: isOnline ? moderateScale(54) : moderateScale(2),
            }]} />
          </View>
        </TouchableOpacity>

        {/* Right Side Actions */}
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.emergencyButton} onPress={handleEmergencyPress}>
            <Ionicons
              name="warning"
              size={moderateScale(20)}
              color={COLORS.orange}
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.helpButton} onPress={() => navigation.navigate('HelpCenter')}>
            <Ionicons
              name="help-circle-outline"
              size={moderateScale(20)}
              color={COLORS.white}
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.profileButton} onPress={() => navigation.navigate('Profile')}>
            <View style={styles.profileImage}>
              {user?.delivery_boy_selfie_url ? (
                <Image
                  source={{ uri: user.delivery_boy_selfie_url }}
                  style={styles.profileImageStyle}
                />
              ) : (
                <Ionicons
                  name="person"
                  size={moderateScale(20)}
                  color={COLORS.white}
                />
              )}
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Order Notification Modal */}
      <OrderNotificationModal
        visible={isModalVisible}
        orderData={currentOrder}
        onAccept={onOrderAccepted}
        onReject={onOrderRejected}
        onClose={hideOrderModal}
      />

      {/* Emergency Modal */}
      <EmergencyModal
        visible={showEmergencyModal}
        onClose={() => setShowEmergencyModal(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: wp('4%'),
    paddingTop: verticalScale(SPACING.sm),
    paddingBottom: verticalScale(SPACING.xs),
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
  },
  toggleButton: {
    // Online toggle on the left
  },
  toggleTrack: {
    width: moderateScale(80),
    height: moderateScale(28),
    borderRadius: moderateScale(14),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: moderateScale(4),
    position: 'relative',
    overflow: 'hidden',
  },
  toggleThumb: {
    width: moderateScale(24),
    height: moderateScale(24),
    borderRadius: moderateScale(12),
    position: 'absolute',
    top: moderateScale(2),
    zIndex: 1,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  toggleText: {
    fontSize: moderateScale(10),
    fontWeight: '600',
    color: COLORS.white,
    position: 'absolute',
    width: '100%',
    height: '100%',
    textAlignVertical: 'center',
    zIndex: 2,
    lineHeight: moderateScale(28),
    includeFontPadding: false,
    pointerEvents: 'none',
  },
  emergencyButton: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  helpButton: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileButton: {
    // Profile button container
  },
  profileImage: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  profileImageStyle: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
  },
  promoBanner: {
    backgroundColor: COLORS.darkGray,
    borderRadius: moderateScale(8),
    paddingHorizontal: scale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  promoBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  promoIcon: {
    marginRight: scale(SPACING.sm),
  },
  promoText: {
    fontSize: moderateScale(12),
    color: COLORS.white,
    fontWeight: FONTS.weight.normal,
    flex: 1,
  },
  knowMoreButton: {
    paddingVertical: verticalScale(SPACING.xs),
    paddingHorizontal: scale(SPACING.sm),
  },
  knowMoreText: {
    fontSize: moderateScale(12),
    color: COLORS.white,
    fontWeight: FONTS.weight.semibold,
    textDecorationLine: 'underline',
  },
});

export default Header;