import React, { useState, useEffect, useRef } from 'react';
import { View, Text, AppState, Linking, StyleSheet, Platform, Pressable, TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
  withSequence,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import { Crosshair, Search, ChevronRight, Check } from 'lucide-react-native';
import * as Location from 'expo-location';
import { useSegments, useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { setLocation, setHasInitiatedLocationFlow, setLocationBannerMetrics, setIsCheckingLocationPermission } from '~/src/store/slices/locationSlice';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootState } from '~/src/store/store';
import triggerHaptic from '~/src/utils/haptics';

// Screens where the banner should NOT appear
const IRRELEVANT_SCREENS = ['profile', 'orders', 'settings', 'manual-search'];

export default function LocationPermissionBanner() {
  const dispatch = useDispatch();
  const router = useRouter();
  const segments = useSegments();
  const insets = useSafeAreaInsets();
  const locationState = useSelector((state: RootState) => state.location);

  const [shouldShow, setShouldShow] = useState(false);
  const [bannerState, setBannerState] = useState('default'); 
  const [measuredHeight, setMeasuredHeight] = useState(0);

  useEffect(() => {
    dispatch(setLocationBannerMetrics({ visible: shouldShow, height: shouldShow ? measuredHeight : 0 }));
  }, [shouldShow, measuredHeight, dispatch]);

  const appStateRef = useRef(AppState.currentState);
  const isRequesting = useRef(false);

  // --- Animations ---
  const translateY = useSharedValue(800); // start fully offscreen
  const overlayOpacity = useSharedValue(0);
  const pulseScale = useSharedValue(1);
  const buttonScale = useSharedValue(1);

  // --- Location Checking Logic ---
  const checkStatus = async () => {
    try {
      const permResult = await Location.getForegroundPermissionsAsync();
      const servicesEnabled = await Location.hasServicesEnabledAsync();

      if (permResult.status === 'granted' && servicesEnabled) {
        setShouldShow(false);
      } else if (permResult.status === 'granted' && !servicesEnabled) {
        setBannerState('gpsOff');
        setShouldShow(true);
      } else if (permResult.status === 'undetermined') {
        setBannerState('undetermined');
        setShouldShow(true);
      } else if (permResult.status === 'denied') {
        // Force fully Ask state on mount so clicking causes bridge query
        setBannerState('denied_canAsk_mount');
        setShouldShow(true);
      } else {
        setShouldShow(false);
      }
    } catch (e) {
      console.warn('[LocationBanner] check error:', e);
    } finally {
      dispatch(setIsCheckingLocationPermission(false));
    }
  };

  useEffect(() => {
    const timer = setTimeout(checkStatus, 300);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (appStateRef.current.match(/inactive|background/) && next === 'active') {
        checkStatus();
      }
      appStateRef.current = next;
    });
    return () => sub?.remove();
  }, []);

  const currentScreen = segments[segments.length - 1] || '';
  const isIrrelevantScreen = IRRELEVANT_SCREENS.some(
    (s) => currentScreen.toLowerCase() === s.toLowerCase()
  );

  useEffect(() => {
    if (shouldShow === false && (currentScreen as string) === 'index') {
      checkStatus();
    }
  }, [currentScreen]);

  const hasInitiatedLocationFlow = useSelector((state: RootState) => state.location?.hasInitiatedLocationFlow || false);

  const wantVisible = shouldShow && !isIrrelevantScreen && !hasInitiatedLocationFlow;

  // Drive slide and overlay animations
  useEffect(() => {
    if (wantVisible) {
      translateY.value = withTiming(0, { duration: 300, easing: Easing.out(Easing.cubic) });
      overlayOpacity.value = withTiming(1, { duration: 250, easing: Easing.out(Easing.ease) });
    } else {
      translateY.value = withTiming(800, { duration: 250, easing: Easing.in(Easing.ease) });
      overlayOpacity.value = withTiming(0, { duration: 250, easing: Easing.in(Easing.ease) });
    }
  }, [wantVisible]);

  // Pulse animation for GPS icon
  useEffect(() => {
    if (wantVisible && bannerState !== 'success') {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.06, { duration: 1000 }),
          withTiming(1.0, { duration: 1000 })
        ),
        -1, // infinite loop
        false
      );
    } else {
      cancelAnimation(pulseScale);
      pulseScale.value = 1;
    }
  }, [wantVisible, bannerState]);

  // Styles driven by reanimated
  const bannerAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const overlayAnimStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const iconPulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const buttonAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));



  const handleGrant = async () => {
    triggerHaptic('medium');

    try {
      if (bannerState === 'gpsOff') {
        try {
          await Location.enableNetworkProviderAsync();
          const servicesNow = await Location.hasServicesEnabledAsync();
          if (servicesNow) {
            triggerHaptic('success');
            onLocationSuccess();
            return;
          }
        } catch (e) {
          console.warn('[LocationBanner] enableNetworkProvider error:', e);
        }
      }

      const permResult = await Location.requestForegroundPermissionsAsync();
      const { status, canAskAgain } = permResult;
      console.log('[LocationBanner] requestForegroundPermissionsAsync RESULT:', permResult);
      
      if (status === 'granted') {
        triggerHaptic('success');
        onLocationSuccess();
      } else if (status === 'denied' && canAskAgain === false) {
        setBannerState('denied_noAsk');
        triggerHaptic('warning');
      } else {
        setBannerState('denied_canAsk_after');
        triggerHaptic('warning');
      }
    } catch (e) {
      console.warn('[LocationBanner] Request error:', e);
    }
  };

  const onLocationSuccess = async () => {
    setBannerState('success');

    try {
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const geo = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
      if (geo.length > 0) {
        const a = geo[0];
        const mainArea = a.subregion || a.city || a.district || 'Current Location';
        const detail = [a.name, a.street, a.region].filter(Boolean).join(', ');
        dispatch(setLocation({
          address: detail,
          lat: loc.coords.latitude,
          lng: loc.coords.longitude,
          title: mainArea,
          subtitle: detail,
        }));
      }
    } catch (locErr) {
      console.warn('[LocationBanner] Fetch location error:', locErr);
    }

    setTimeout(() => {
      setShouldShow(false);
      setTimeout(() => {
        setBannerState('default');
      }, 300);
    }, 1500);
  };

  const handleOpenSettings = () => {
    triggerHaptic('light');
    Linking.openSettings();
  };

  const handleManualSearch = () => {
    triggerHaptic('light');
    overlayOpacity.value = withTiming(0, { duration: 200 });
    translateY.value = withTiming(800, { duration: 250, easing: Easing.in(Easing.ease) });
    
    setTimeout(() => {
      dispatch(setHasInitiatedLocationFlow(true));
      router.push('/search/manual' as any);
    }, 250);
  };

  // --- Content setup ---
  let titleText = '';
  let subtitleText = '';
  let buttonText = 'TURN ON';
  let buttonAction: () => void | Promise<void> = handleGrant;
  let showButton = true;
  let IconComponent = Crosshair;
  let iconBgColor = '#FFF3EE';
  let iconColor = '#E8500A';
  let titleColor = '#1C1C2E';

  switch (bannerState) {
    case 'gpsOff':
    case 'undetermined':
    case 'denied_canAsk_mount':
      titleText = 'Device Location is Off';
      subtitleText = 'Turn on GPS to get accurate delivery address near you';
      buttonText = 'TURN ON';
      buttonAction = handleGrant;
      break;
    case 'denied_canAsk_after':
      titleText = 'Device Location is Off';
      subtitleText = 'Permission needed for accurate delivery';
      buttonText = 'TURN ON';
      buttonAction = handleGrant;
      break;
    case 'denied_noAsk':
      titleText = 'Location Permission is Off';
      subtitleText = 'Enable location from device Settings';
      buttonText = 'SETTINGS';
      buttonAction = handleOpenSettings;
      break;
    case 'success':
      titleText = 'Location Access Granted';
      subtitleText = null;
      showButton = false;
      IconComponent = Check;
      iconBgColor = '#E8F5E9';
      iconColor = '#FFFFFF';
      titleColor = '#2E7D32';
      break;
    default:
      titleText = 'Device Location is Off';
      subtitleText = 'Turn on GPS to get accurate delivery address near you';
      buttonText = 'TURN ON';
      buttonAction = handleGrant;
      break;
  }

  return (
    <>
      <Animated.View 
        style={[styles.overlay, overlayAnimStyle, { pointerEvents: wantVisible ? 'auto' : 'none' }]}
      />
      
      <Animated.View 
        onLayout={(e) => {
          const { height } = e.nativeEvent.layout;
          if (height > 0 && height !== measuredHeight) {
            setMeasuredHeight(height);
          }
        }}
        style={[
          styles.bannerContainer, 
          bannerAnimStyle, 
          { paddingBottom: Math.max(0, insets?.bottom || 0) }
        ]}
      >
        {/* ROW 1: Location Permission Notice */}
        <View style={styles.permissionRow}>
          <Animated.View style={[styles.iconContainer, { backgroundColor: iconBgColor }, iconPulseStyle]}>
            <IconComponent size={20} color={iconColor} strokeWidth={2} />
          </Animated.View>

          <View style={styles.textContainer}>
            <Text style={[styles.title, { color: titleColor }]}>{titleText}</Text>
            {typeof subtitleText === 'string' && subtitleText.length > 0 && (
              <Text style={styles.subtitle} numberOfLines={1}>{subtitleText}</Text>
            )}
          </View>

          {showButton && (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={buttonAction}
                style={styles.grantButton}
                hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
              >
                <Text style={styles.grantButtonText}>{buttonText}</Text>
              </TouchableOpacity>
          )}
        </View>

        {/* THIN DIVIDER */}
        <View style={styles.divider} />

        {/* ROW 2: Enter Location Manually */}
        <Pressable onPress={handleManualSearch}>
          {({ pressed }) => (
            <View style={[styles.manualRow, { backgroundColor: pressed ? '#F8F8F8' : 'transparent' }]}>
              <Search size={16} color="#AAAAAA" strokeWidth={2} />
              <Text style={styles.manualText}>Enter Location Manually</Text>
              <ChevronRight size={16} color="#CCCCCC" strokeWidth={2} />
            </View>
          )}
        </Pressable>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.25)',
    zIndex: 99,
  },
  bannerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.10,
    shadowRadius: 24,
    elevation: 10,
    zIndex: 100,
  },
  permissionRow: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
    marginHorizontal: 12,
    justifyContent: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
  },
  subtitle: {
    color: '#888888',
    fontSize: 12,
    fontWeight: '400',
    marginTop: 3,
  },
  grantButton: {
    backgroundColor: '#E8500A',
    borderRadius: 100,
    height: 36,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#E8500A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 12,
    elevation: 4,
  },
  grantButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  divider: {
    height: 1,
    backgroundColor: '#F5F5F5',
  },
  manualRow: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  manualText: {
    flex: 1,
    marginLeft: 12,
    color: '#666666',
    fontSize: 14,
    fontWeight: '500',
  },
});
