import React, { useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { COLORS, TYPOGRAPHY, SPACING, FONTS } from '../../Constants/constants';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { deliveryAPI } from '../../Api/api';
import { useAppSelector } from '../../store/hooks';
import Geolocation from 'react-native-geolocation-service';
import Sound from 'react-native-sound';

interface CommonHeaderProps {
  title: string;
  subtitle?: string;
  onBackPress?: () => void;
  showBackButton?: boolean;
  rightComponent?: React.ReactNode;
  leftComponent?: React.ReactNode;
  backgroundColor?: string;
  titleColor?: string;
  subtitleColor?: string;
  iconColor?: string;
}

const CommonHeader: React.FC<CommonHeaderProps> = ({
  title,
  subtitle,
  onBackPress,
  showBackButton = true,
  rightComponent,
  leftComponent,
  backgroundColor,
  titleColor,
  subtitleColor,
  iconColor,
}) => {
  const { theme } = useTheme();
  const isDark = theme.dark;
  const { token } = useAppSelector((state) => state.auth) as { token: string | null };
  const deliveryLocationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isUpdatingLocationRef = useRef(false);
  const lastLocationUpdateRef = useRef<number>(0);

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
          console.error('Error getting location:', error);
          reject(error);
        },
        {
          enableHighAccuracy: true,
          maximumAge: 10000,
        }
      );
    });
  }, []);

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
  }, [token, requestLocationPermission, getCurrentLocation]);

  // Fetch notifications and detect new ones
  const fetchNotifications = useCallback(async () => {
    if (!token) {
      return;
    }

    try {
      const response = await deliveryAPI.getNotifications(token, 50, 0);
      
      if (response.status === 1 && response.data) {
        const rawNotifications = response.data.notifications || [];
        const currentNotificationIds = new Set<string>(rawNotifications.map((notif: any) => String(notif.id)));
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
      if (notificationIntervalRef.current) {
        clearInterval(notificationIntervalRef.current);
        notificationIntervalRef.current = null;
      }
    };
  }, [token, callDeliveryLocationUpdate, requestLocationPermission]);

  return (
    <View style={[styles.header, { backgroundColor: isDark ? COLORS.black : COLORS.white }]}>
      {/* Left Section */}
      <View style={styles.leftSection}>
        {showBackButton && onBackPress ? (
          <TouchableOpacity style={styles.backButton} onPress={onBackPress}>
            <Ionicons name="arrow-back" size={moderateScale(24)} color={isDark ? COLORS.white : COLORS.black} />
          </TouchableOpacity>
        ) : null}
        {leftComponent ? (
          leftComponent
        ) : (
          <Text style={[styles.headerTitle, { color: isDark ? COLORS.white : COLORS.black }]} numberOfLines={1}>
            {title}
          </Text>
        )}
      </View>

      {/* Center Section */}
      <View style={styles.centerSection}>
        {subtitle && (
          <Text style={[styles.headerSubtitle, { color: isDark ? COLORS.white : COLORS.black }]} numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>

      {/* Right Section */}
      <View style={styles.rightSection}>
        {rightComponent || <View style={styles.placeholder} />}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp('4%'),
    paddingVertical: verticalScale(SPACING.md),
  },
  leftSection: {   
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: scale(SPACING.sm),
  },
  centerSection: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: scale(SPACING.sm),
  },
  rightSection: {    
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  backButton: {    
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholder: {
    width: moderateScale(40),
  },
  headerTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
    textAlign: 'left',
  },
  headerSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    opacity: 0.9,
    marginTop: verticalScale(2),
    textAlign: 'right',
  },
});

export default CommonHeader;

