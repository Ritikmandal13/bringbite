import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Animated, 
  StyleSheet, 
  Dimensions, 
  Easing, 
  Platform 
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import MapView from 'react-native-maps';
import { MapPin, ArrowLeft, Navigation, ArrowRight, MapPinned } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import triggerHaptic from '~/src/utils/haptics';
import { useDispatch, useSelector } from 'react-redux';
import { setLocation } from '~/src/store/slices/locationSlice';
import { RootState } from '~/src/store/store';
import { customMapStyle } from '~/src/constants/mapStyle';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');
const MAP_HEIGHT_PCT = 0.60;
const CARD_HEIGHT_PCT = 0.40;
const STREET_ZOOM = { latitudeDelta: 0.003, longitudeDelta: 0.003 }; // Street level zoom (approx 16)
const THEME = { orange: '#FF6B00', navy: '#1C1C2E', gray: '#888888', shimmer: '#F0F0F0' };

export default function MapLocationScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const useGPS = params.useGPS === 'true';
  const user = useSelector((state: RootState) => state.user.user);

  const initialLat = parseFloat(params.lat as string) || 18.5204;
  const initialLng = parseFloat(params.lng as string) || 73.8567;
  
  const [region, setRegion] = useState({ latitude: initialLat, longitude: initialLng, ...STREET_ZOOM });
  const [addressLine, setAddressLine] = useState("Move pin to your location");
  const [areaName, setAreaName] = useState("Locating...");
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [isFetchingGPS, setIsFetchingGPS] = useState(useGPS);
  const [isDragging, setIsDragging] = useState(false);
  const [isError, setIsError] = useState(false);

  // Animation Refs
  const mapFade = useRef(new Animated.Value(0)).current;
  const cardTranslateY = useRef(new Animated.Value(300)).current;
  const pinTranslateY = useRef(new Animated.Value(-60)).current;
  const pinScale = useRef(new Animated.Value(1)).current;
  const rippleOpacities = [useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current];
  const rippleScales = [useRef(new Animated.Value(0.8)).current, useRef(new Animated.Value(0.8)).current, useRef(new Animated.Value(0.8)).current];
  const shimmerTranslate = useRef(new Animated.Value(-150)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  // Ripples handling
  const startRipples = useCallback(() => {
    rippleOpacities.forEach((op, i) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 400),
          Animated.parallel([
            Animated.timing(op, { toValue: 1, duration: 1000, useNativeDriver: true }),
            Animated.timing(rippleScales[i], { toValue: 2.2, duration: 2000, useNativeDriver: true }),
          ]),
          Animated.timing(op, { toValue: 0, duration: 1000, useNativeDriver: true })
        ])
      ).start();
    });
  }, []);

  const stopRipples = useCallback(() => {
    rippleOpacities.forEach(op => op.stopAnimation());
    rippleScales.forEach(s => s.stopAnimation());
    rippleOpacities.forEach(op => op.setValue(0));
    rippleScales.forEach(s => s.setValue(0.8));
  }, []);

  // Shimmer Animation
  useEffect(() => {
    Animated.loop(
      Animated.timing(shimmerTranslate, {
        toValue: 300,
        duration: 1200,
        easing: Easing.linear,
        useNativeDriver: true
      })
    ).start();
  }, []);

  // Screen Start Animation
  useEffect(() => {
    Animated.parallel([
      Animated.timing(mapFade, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(cardTranslateY, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true }),
      Animated.sequence([
        Animated.delay(300),
        Animated.spring(pinTranslateY, { toValue: 0, tension: 70, friction: 6, useNativeDriver: true }),
      ])
    ]).start(() => {
        setTimeout(startRipples, 200);
    });
  }, []);

  const reverseGeocode = async (lat: number, lng: number) => {
    setIsGeocoding(true);
    setIsError(false);
    try {
      const results = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
      if (results && results.length > 0) {
        const addr = results[0];
        // Extract area name (district or subregion or neighborhood)
        const neighborhood = addr.district || addr.subregion || addr.city || "Selected Location";
        const detailed = [addr.name, addr.street, addr.city, addr.region, addr.postalCode].filter(Boolean).join(', ');
        
        setAreaName(neighborhood);
        setAddressLine(detailed);
        triggerHaptic('success');
      } else {
        throw new Error("No results");
      }
    } catch (e) {
      console.warn("Geocode error:", e);
      setIsError(true);
      setAreaName("Couldn't detect address");
      setAddressLine("Try again or search manually");
    } finally {
      setIsGeocoding(false);
    }
  };

  const getCurrentLocation = async () => {
    triggerHaptic('medium');
    setIsFetchingGPS(true);
    try {
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const newRegion = { latitude: loc.coords.latitude, longitude: loc.coords.longitude, ...STREET_ZOOM };
      setRegion(newRegion);
      mapRef.current?.animateToRegion(newRegion, 600);
      reverseGeocode(loc.coords.latitude, loc.coords.longitude);
    } catch (e) {
      setIsError(true);
    } finally {
      setIsFetchingGPS(false);
    }
  };

  useEffect(() => {
    if (useGPS) getCurrentLocation();
    else reverseGeocode(initialLat, initialLng);
  }, []);

  const onRegionChange = () => {
    if (!isDragging) {
      setIsDragging(true);
      stopRipples();
      triggerHaptic('light');
      Animated.parallel([
        Animated.spring(pinScale, { toValue: 1.15, friction: 6, useNativeDriver: true }),
        Animated.spring(pinTranslateY, { toValue: -8, friction: 6, useNativeDriver: true }),
      ]).start();
    }
  };

  const onRegionChangeComplete = (newRegion: any) => {
    setIsDragging(false);
    setRegion(newRegion);
    
    Animated.parallel([
      Animated.spring(pinScale, { toValue: 1, tension: 100, friction: 5, useNativeDriver: true }),
      Animated.spring(pinTranslateY, { toValue: 0, tension: 100, friction: 5, useNativeDriver: true }),
    ]).start(() => {
        setTimeout(startRipples, 300);
    });

    // Delay geocoding by 500ms as requested
    setTimeout(() => {
       reverseGeocode(newRegion.latitude, newRegion.longitude);
    }, 500);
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

    if (!user) {
        dispatch(setLocation({
            name: areaName,
            address: addressLine,
            latitude: region.latitude,
            longitude: region.longitude
        }));
        router.replace('/(main)/(tabs)' as any);
        return;
    }

    router.push({
        pathname: "/addresses/save",
        params: {
            fullAddress: addressLine,
            lat: region.latitude.toString(),
            lng: region.longitude.toString(),
            title: areaName,
            subtitle: addressLine,
            redirect: params.redirect || ""
        }
    });

    setTimeout(() => triggerHaptic('heavy'), 150); // Location confirmed haptic
  };

  const ShimmerBlock = ({ width, height, style }: any) => {
    const shimmerOp = cardTranslateY.interpolate({ inputRange: [0, 300], outputRange: [1, 0] });
    return (
      <View style={[{ width, height, backgroundColor: THEME.shimmer, borderRadius: 6, overflow: 'hidden' }, style]}>
         <Animated.View style={{ 
           flex: 1, 
           width: '100%', 
           height: '100%',
           transform: [{ translateX: shimmerTranslate }]
         }}>
            <LinearGradient
               colors={['transparent', 'rgba(255,255,255,0.6)', 'transparent']}
               start={{ x: 0, y: 0.5 }}
               end={{ x: 1, y: 0.5 }}
               style={StyleSheet.absoluteFill}
            />
         </Animated.View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Map Section (Top 60%) */}
      <Animated.View style={[styles.mapContainer, { opacity: mapFade }]}>
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFill}
          customMapStyle={customMapStyle}
          initialRegion={region}
          onRegionChange={onRegionChange}
          onRegionChangeComplete={onRegionChangeComplete}
          scrollEnabled={true}
          zoomEnabled={true}
          showsUserLocation={false}
          showsCompass={false}
          showsMyLocationButton={false}
          pitchEnabled={false}
          rotateEnabled={false}
        />

        {/* Top Floating bar */}
        <View style={[styles.topBar, { top: insets.top + 16 }]}>
            <TouchableOpacity 
                onPress={() => router.back()}
                style={styles.backBtn}
            >
                <ArrowLeft size={20} color={THEME.navy} strokeWidth={2.5} />
            </TouchableOpacity>
            <Text style={styles.topBarTitle}>Select Delivery Location</Text>
            <View style={{ width: 40 }} /> {/* Spacer for centering Title */}
        </View>

        {/* Bottom map gradient shade */}
        <LinearGradient
            colors={['transparent', 'rgba(255,255,255,0.9)', '#ffffff']}
            style={styles.mapGradient}
            pointerEvents="none"
        />

        {/* Custom Pin & Ripple (Centered) */}
        <View pointerEvents="none" style={styles.pinWrapper}>
            {/* Ripple Rings */}
            {rippleOpacities.map((op, i) => (
                <Animated.View 
                    key={i}
                    style={[
                        styles.ripple,
                        { 
                            opacity: op,
                            transform: [{ scale: rippleScales[i] }],
                            width: 60 + (i * 45), // requested approx 60, 100, 150
                            height: 60 + (i * 45),
                            borderRadius: (60 + (i * 45)) / 2,
                            backgroundColor: i === 0 ? 'rgba(255, 107, 0, 0.25)' : i === 1 ? 'rgba(255, 107, 0, 0.15)' : 'rgba(255, 107, 0, 0.07)'
                        }
                    ]}
                />
            ))}

            <Animated.View style={[
                styles.pinContainer, 
                { transform: [{ translateY: pinTranslateY }, { scale: pinScale }] }
            ]}>
                {/* Custom Branded Pin (Teardrop) */}
                <View style={styles.pinBody}>
                    <View style={styles.pinCenter} />
                </View>
                <View style={styles.pinTip} />
            </Animated.View>
            
            {/* Small shadow at base of pin (not moving) */}
            <View style={styles.pinShadow} />
        </View>
      </Animated.View>

      {/* Bottom Sheet Section (Bottom 40%) */}
      <Animated.View style={[styles.bottomSheet, { transform: [{ translateY: cardTranslateY }] }]}>
          <View style={styles.dragHandle} />

          <View style={styles.sheetContent}>
              <Text style={styles.label}>
                {isGeocoding ? "LOCATING..." : "DELIVERING TO"}
              </Text>

              {/* Location Name area */}
              <View style={styles.addressArea}>
                  <MapPinned size={22} color={THEME.orange} strokeWidth={2.5} />
                  
                  {isDragging ? (
                      <View style={{ flex: 1, marginLeft: 10 }}>
                          <Text style={styles.draggingText}>Move pin to your location</Text>
                      </View>
                  ) : (isGeocoding ? (
                      <View style={{ flex: 1, marginLeft: 10 }}>
                          <ShimmerBlock width="60%" height={24} style={{ marginBottom: 4 }} />
                          <ShimmerBlock width="90%" height={14} />
                      </View>
                  ) : (
                      <View style={{ flex: 1, marginLeft: 10 }}>
                         <Text style={styles.areaTitle} numberOfLines={1}>{areaName}</Text>
                         <Text style={[styles.fullAddress, isError && { color: 'red' }]} numberOfLines={1}>
                             {addressLine}
                         </Text>
                      </View>
                  ))}
              </View>

              {/* Confirm Button */}
              <TouchableOpacity
                activeOpacity={1}
                disabled={isDragging || isGeocoding || isError}
                onPressIn={() => Animated.spring(buttonScale, { toValue: 0.97, useNativeDriver: true }).start()}
                onPressOut={() => Animated.spring(buttonScale, { toValue: 1, useNativeDriver: true }).start()}
                onPress={handleConfirm}
                style={{ marginTop: 24 }}
              >
                  <Animated.View style={[
                      styles.confirmBtn, 
                      { transform: [{ scale: buttonScale }], opacity: (isDragging || isGeocoding || isError) ? 0.6 : 1 }
                  ]}>
                      <Text style={styles.confirmBtnText}>Confirm This Location</Text>
                      <ArrowRight size={20} color="#FFF" strokeWidth={2.5} />
                  </Animated.View>
                </TouchableOpacity>

                {/* Use Current Location link */}
                <TouchableOpacity 
                    onPress={getCurrentLocation}
                    style={styles.currentLocBtn}
                    activeOpacity={0.7}
                >
                    <Navigation size={14} color={THEME.orange} strokeWidth={2.5} />
                    <Text style={styles.currentLocText}>Use my current location</Text>
                </TouchableOpacity>
          </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  mapContainer: { flex: MAP_HEIGHT_PCT, position: 'relative' },
  topBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
    zIndex: 100,
  },
  backBtn: { width: 32, height: 32, justifyContent: 'center', alignItems: 'center' },
  topBarTitle: { flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '700', color: THEME.navy },
  
  mapGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
    zIndex: 1,
  },

  // Pin & Ripple
  pinWrapper: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -80, // Lifted slightly above geometric center of Top 60%
    marginLeft: -75,
    width: 150,
    height: 150,
    zIndex: 10,
  },
  ripple: { position: 'absolute', borderWidth: 1.5, borderColor: 'rgba(255, 107, 0, 0.2)' },
  pinContainer: { alignItems: 'center', zIndex: 11, bottom: -20 },
  pinBody: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: THEME.orange,
    borderBottomRightRadius: 0,
    transform: [{ rotate: '-45deg' }],
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  pinCenter: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  pinTip: {
    width: 2,
    height: 10,
    backgroundColor: THEME.orange,
    marginTop: -4,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  pinShadow: {
    position: 'absolute',
    bottom: 25,
    width: 6,
    height: 3,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.3)',
    transform: [{ scaleX: 1.5 }],
  },

  // Bottom Sheet
  bottomSheet: {
    flex: CARD_HEIGHT_PCT,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    elevation: 20,
    paddingTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    zIndex: 50,
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  sheetContent: { paddingHorizontal: 20 },
  label: {
    fontSize: 11,
    fontWeight: '800',
    color: THEME.orange,
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  addressArea: { 
    flexDirection: 'row', 
    alignItems: 'flex-start',
    minHeight: 56,
  },
  areaTitle: { 
    fontSize: 22, 
    fontWeight: '800', 
    color: '#1A1A1A', 
    letterSpacing: -0.5,
  },
  fullAddress: { 
    fontSize: 13, 
    color: '#888888', 
    marginTop: 4,
    fontWeight: '500',
  },
  draggingText: { 
    fontSize: 13, 
    color: '#888888', 
    fontStyle: 'italic', 
    marginTop: 8 
  },
  confirmBtn: {
    backgroundColor: THEME.orange,
    height: 52,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: THEME.orange,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  currentLocBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    gap: 6,
  },
  currentLocText: {
    color: THEME.orange,
    fontSize: 13,
    fontWeight: '700',
  },
});
