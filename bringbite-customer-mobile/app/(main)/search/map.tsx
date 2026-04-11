import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Animated, StyleSheet, Dimensions, Easing, Platform } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import MapView from 'react-native-maps';
import { MapPin, ArrowLeft, Navigation, Search } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import triggerHaptic from '~/src/utils/haptics';
import { useDispatch, useSelector } from 'react-redux';
import { setLocation } from '~/src/store/slices/locationSlice';
import { RootState } from '~/src/store/store';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const STREET_ZOOM = { latitudeDelta: 0.002, longitudeDelta: 0.002 };
const THEME = { orange: '#FF6B00', navy: '#1C1C2E', gray: '#888888', border: '#EEEEEE' };

// Muted Minimal Map Style
const customMapStyle = [
  { "featureType": "poi", "elementType": "labels", "stylers": [{ "visibility": "off" }] },
  { "featureType": "transit", "stylers": [{ "visibility": "off" }] },
  { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#ffffff" }] },
  { "featureType": "landscape", "stylers": [{ "color": "#f6f6f6" }] },
  { "featureType": "water", "stylers": [{ "color": "#e9ebed" }] }
];

export default function MapLocationScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const mapRef = useRef(null);
  const useGPS = params.useGPS === 'true';
  const user = useSelector((state: RootState) => state.user.user);

  const initialLat = parseFloat(params.lat as string) || 18.5204;
  const initialLng = parseFloat(params.lng as string) || 73.8567;

  const [region, setRegion] = useState({ latitude: initialLat, longitude: initialLng, ...STREET_ZOOM });
  const [addressLine, setAddressLine] = useState("Finding address...");
  const [mainArea, setMainArea] = useState("Locating you...");
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [isFetchingGPS, setIsFetchingGPS] = useState(useGPS);
  const [isDragging, setIsDragging] = useState(false);
  const [isError, setIsError] = useState(false);

  // Animations
  const pinScaleAnim = useRef(new Animated.Value(1)).current;
  const pinTranslateYAnim = useRef(new Animated.Value(0)).current;
  const rippleAnim1 = useRef(new Animated.Value(0)).current;
  const rippleAnim2 = useRef(new Animated.Value(0)).current;
  const rippleAnim3 = useRef(new Animated.Value(0)).current;
  const buttonScaleAnim = useRef(new Animated.Value(1)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  // Setup ripples loop
  useEffect(() => {
    const createRipple = (anim, delay) => {
      return Animated.loop(
        Animated.sequence([
          Animated.timing(anim, { toValue: 1, duration: 2500, delay, easing: Easing.out(Easing.ease), useNativeDriver: true })
        ])
      );
    };
    const r1 = createRipple(rippleAnim1, 0);
    const r2 = createRipple(rippleAnim2, 600);
    const r3 = createRipple(rippleAnim3, 1200);

    if (!isDragging) {
      r1.start(); r2.start(); r3.start();
    } else {
      r1.stop(); r2.stop(); r3.stop();
      rippleAnim1.setValue(0); rippleAnim2.setValue(0); rippleAnim3.setValue(0);
    }
    return () => { r1.stop(); r2.stop(); r3.stop(); };
  }, [isDragging]);

  // Setup Shimmer loop
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(shimmerAnim, { toValue: 0, duration: 800, useNativeDriver: true })
      ])
    ).start();
  }, []);

  const getCurrentLocation = async () => {
    setIsFetchingGPS(true);
    try {
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const newRegion = { latitude: location.coords.latitude, longitude: location.coords.longitude, ...STREET_ZOOM };
      setRegion(newRegion);
      if (mapRef.current) mapRef.current.animateToRegion(newRegion, 600);
    } catch (e) { console.warn("GPS pick error:", e); setIsError(true); }
    finally { setIsFetchingGPS(false); }
  };

  useEffect(() => {
    if (useGPS) getCurrentLocation();
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(async () => {
      if (isDragging) return;
      setIsGeocoding(true);
      setIsError(false);
      try {
        let reverseGeocode = await Location.reverseGeocodeAsync({ latitude: region.latitude, longitude: region.longitude });
        if (reverseGeocode && reverseGeocode.length > 0) {
          const addr = reverseGeocode[0];
          const primary = (addr as any).sublocality || (addr as any).neighborhood || addr.street || addr.city || "Selected Location";
          const detailed = [addr.name, addr.street, addr.city, addr.region].filter(Boolean).join(', ');

          setMainArea(primary);
          setAddressLine(detailed || "Unnamed road");
        } else {
          setIsError(true);
          setMainArea("Unknown location");
          setAddressLine("Couldn't fetch address. Try moving the pin.");
        }
      } catch (e) {
        setIsError(true);
        setMainArea("Location Error");
        setAddressLine("Couldn't fetch address. Try moving the pin.");
      }
      finally { setIsGeocoding(false); }
    }, 800);
    return () => clearTimeout(timeoutId);
  }, [region.latitude, region.longitude, isDragging]);

  const onRegionChange = () => {
    if (!isDragging) {
      setIsDragging(true);
      triggerHaptic('selection');
      Animated.parallel([
        Animated.spring(pinScaleAnim, { toValue: 1.15, friction: 6, useNativeDriver: true }),
        Animated.spring(pinTranslateYAnim, { toValue: -15, friction: 6, useNativeDriver: true }),
      ]).start();
    }
  };

  const onRegionChangeComplete = (newRegion) => {
    setIsDragging(false);
    setRegion(newRegion);
    triggerHaptic('medium');
    Animated.parallel([
      Animated.spring(pinScaleAnim, { toValue: 1.0, friction: 5, tension: 80, useNativeDriver: true }),
      Animated.spring(pinTranslateYAnim, { toValue: 0, friction: 5, tension: 80, useNativeDriver: true }),
    ]).start();
  };

  const handleConfirmLocation = () => {
    triggerHaptic('heavy');
    const finalAddress = addressLine;

    // If user is not logged in, just set the app's global location and go home
    if (!user) {
      dispatch(setLocation({
        name: mainArea,
        address: finalAddress,
        latitude: region.latitude,
        longitude: region.longitude
      }));
      router.replace((params.redirect as string) || '/(tabs)' as any);
      return;
    }

    // If logged in, go to save address page as usual
    router.push({
      pathname: "/addresses/save",
      params: {
        fullAddress: finalAddress,
        lat: region.latitude.toString(),
        lng: region.longitude.toString(),
        title: mainArea,
        subtitle: finalAddress,
        redirect: params.redirect || ""
      }
    });
  };

  const RippleRing = ({ animValue }) => {
    const scale = animValue.interpolate({ inputRange: [0, 1], outputRange: [0, 3] });
    const opacity = animValue.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.25, 0.1, 0] });
    return (
      <Animated.View style={{ position: 'absolute', width: 60, height: 60, borderRadius: 30, backgroundColor: THEME.orange, transform: [{ scale }], opacity }} pointerEvents="none" />
    );
  };

  const LoadingShimmer = () => (
    <View style={{ flex: 1, marginLeft: 16 }}>
      <Animated.View style={{ width: '60%', height: 24, backgroundColor: '#EEEEEE', borderRadius: 4, opacity: shimmerAnim }} />
      <Animated.View style={{ width: '90%', height: 16, backgroundColor: '#F5F5F5', borderRadius: 4, marginTop: 8, opacity: shimmerAnim }} />
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Map Area */}
      <View style={styles.mapWrapper}>
        <MapView
          ref={mapRef}
          style={styles.map}
          customMapStyle={customMapStyle}
          initialRegion={region}
          onRegionChange={onRegionChange}
          onRegionChangeComplete={onRegionChangeComplete}
          showsUserLocation={false}
          showsCompass={false}
          showsIndoors={false}
          pitchEnabled={false}
        />

        {/* Bottom Gradient Fade Overlay for Map */}
        <LinearGradient
          colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.8)', '#FFFFFF']}
          style={styles.mapGradient}
          pointerEvents="none"
        />

        {/* Custom Branded Marker with Ripples */}
        <View pointerEvents="none" style={styles.markerContainer}>
          <RippleRing animValue={rippleAnim1} />
          <RippleRing animValue={rippleAnim2} />
          <RippleRing animValue={rippleAnim3} />

          <Animated.View style={{ transform: [{ scale: pinScaleAnim }, { translateY: pinTranslateYAnim }], zIndex: 10, alignItems: 'center' }}>
            <View style={styles.pinOuter}>
              <View style={styles.pinInner} />
            </View>
          </Animated.View>
          <Animated.View style={[styles.pinShadow, { 
            opacity: pinScaleAnim.interpolate({ inputRange: [1, 1.15], outputRange: [1, 0] }) 
          }]} />
        </View>
      </View>

      {Platform.OS === 'ios' ? (
        <BlurView intensity={80} tint="light" style={[styles.headerBlur, { paddingTop: insets.top }]}>
            <View style={styles.headerContent}>
                <TouchableOpacity onPress={() => { triggerHaptic('light'); router.back(); }} style={styles.backButton}>
                    <ArrowLeft size={20} color={THEME.navy} strokeWidth={2.5} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Select Delivery Location</Text>
            </View>
        </BlurView>
      ) : (
        <View style={[styles.headerFallback, { paddingTop: insets.top + 8 }]}>
            <View style={styles.headerContent}>
                <TouchableOpacity onPress={() => { triggerHaptic('light'); router.back(); }} style={styles.backButton}>
                    <ArrowLeft size={20} color={THEME.navy} strokeWidth={2.5} />
                </TouchableOpacity>
                <Text style={styles.headerTitleAndroid}>Select Delivery Location</Text>
            </View>
        </View>
      )}

      {/* Modern Bottom Sheet */}
      <View style={[styles.bottomSheet, { paddingBottom: insets.bottom || 24 }]}>

        {/* Drag Handle Pill */}
        <View style={styles.dragHandleContainer}>
          <View style={styles.dragHandle} />
        </View>

        <View style={styles.sheetContent}>
          {/* Top Label */}
          <Text style={styles.deliveringToLabel}>
            Delivering To
          </Text>

          {/* Address Header Area */}
          <View style={styles.addressArea}>
            <MapPin size={24} color={THEME.orange} strokeWidth={2.5} style={{ marginTop: 2 }} />

            {!!(isGeocoding || isDragging) ? (
              <LoadingShimmer />
            ) : (
              <View style={styles.addressTextContainer}>
                <Text style={styles.mainAreaText} numberOfLines={1}>
                  {String(isError ? "Location Error" : mainArea)}
                </Text>
                <Text style={[styles.addressLineText, isError && { color: 'red' }]} numberOfLines={2}>
                  {String(isError ? "Move the pin to your exact location" : addressLine)}
                </Text>
              </View>
            )}

            {!isDragging && !isGeocoding && (
              <TouchableOpacity onPress={() => { triggerHaptic('light'); router.push('/search/manual'); }} activeOpacity={0.7} style={{ marginTop: 6 }}>
                <Text style={styles.changeText}>Change</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* CTA Button */}
          <TouchableOpacity
            activeOpacity={1}
            disabled={isGeocoding || isDragging || isError}
            onPressIn={() => Animated.spring(buttonScaleAnim, { toValue: 0.97, useNativeDriver: true }).start()}
            onPressOut={() => Animated.spring(buttonScaleAnim, { toValue: 1, useNativeDriver: true }).start()}
            onPress={handleConfirmLocation}
          >
            <Animated.View style={[
              styles.confirmButton,
              (isGeocoding || isDragging) && styles.confirmButtonDisabled,
              { transform: [{ scale: buttonScaleAnim }] }
            ]}>
              <Text style={[
                styles.confirmButtonText,
                (isGeocoding || isDragging) && styles.confirmButtonTextDisabled
              ]}>
                Confirm This Location
              </Text>
            </Animated.View>
          </TouchableOpacity>

          {/* Use Current Location Text Button */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => { triggerHaptic('light'); getCurrentLocation(); }}
            style={styles.currentLocationBtn}
          >
            <Navigation size={14} color={THEME.orange} strokeWidth={2.5} />
            <Text style={styles.currentLocationBtnText}>
              Use my current location
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  mapWrapper: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  mapGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
    zIndex: 1,
  },
  markerContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -26,
    marginLeft: -30,
    width: 60,
    height: 60,
    zIndex: 2,
  },
  pinOuter: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: THEME.orange,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
    borderBottomRightRadius: 2,
    transform: [{ rotate: '45deg' }],
  },
  pinInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  pinShadow: {
    position: 'absolute',
    width: 6,
    height: 4,
    borderRadius: 3,
    backgroundColor: 'rgba(0,0,0,0.3)',
    top: 32,
  },
  headerBlur: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
  },
  headerFallback: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingBottom: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '800',
    color: THEME.navy,
    marginRight: 56, // Balance back button
  },
  headerTitleAndroid: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '800',
    color: THEME.navy,
    marginRight: 40,
  },
  bottomSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 20,
    zIndex: 10,
    minHeight: 220,
  },
  dragHandleContainer: {
    width: '100%',
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 16,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E0E0E0',
  },
  sheetContent: {
    paddingHorizontal: 20,
  },
  deliveringToLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: THEME.orange,
    letterSpacing: 1.5,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  addressArea: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    minHeight: 60,
  },
  addressTextContainer: {
    flex: 1,
    marginLeft: 12,
    marginRight: 16,
  },
  mainAreaText: {
    fontSize: 22,
    fontWeight: '900',
    color: THEME.navy,
    letterSpacing: -0.5,
  },
  addressLineText: {
    fontSize: 13,
    color: THEME.gray,
    marginTop: 4,
    lineHeight: 18,
    fontWeight: '600',
  },
  changeText: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.orange,
  },
  confirmButton: {
    height: 54,
    backgroundColor: THEME.orange,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    shadowColor: THEME.orange,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  confirmButtonDisabled: {
    backgroundColor: '#F3F4F6',
    shadowOpacity: 0,
    elevation: 0,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  confirmButtonTextDisabled: {
    color: '#9CA3AF',
  },
  currentLocationBtn: {
    alignItems: 'center',
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  currentLocationBtnText: {
    marginLeft: 8,
    fontSize: 13,
    fontWeight: '800',
    color: THEME.orange,
  },
});
