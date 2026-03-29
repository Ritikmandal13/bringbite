import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Image } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withDelay, 
  withRepeat,
  withSequence,
  interpolate,
  Easing, 
  runOnJS 
} from 'react-native-reanimated';
import { useSelector } from 'react-redux';
import MapView from 'react-native-maps';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { MapPin, Pizza, Utensils, ChefHat, Soup } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');
const STREET_ZOOM = { latitudeDelta: 0.0007, longitudeDelta: 0.0007 }; // Tightened zoom for precision

interface AnimatedSplashProps {
  onAnimationFinish: () => void;
}

export default function AnimatedSplash({ onAnimationFinish }: AnimatedSplashProps) {
  const [isAnimationDone, setIsAnimationDone] = useState(false);
  const locationState = useSelector((state: any) => state.location);
  const title = locationState?.title || "Your Location";
  const subtitle = locationState?.subtitle || "Finding address...";
  const insets = useSafeAreaInsets();

  const [locationStatus, setLocationStatus] = useState<'pending' | 'granted' | 'denied'>('pending');

  const [mapRegion, setMapRegion] = useState({
    latitude: locationState?.lat || 18.5204,
    longitude: locationState?.lng || 73.8567,
    ...STREET_ZOOM
  });

  // Shared values
  const exitOpacity = useSharedValue(1);
  const bgOpacity = useSharedValue(1);
  const loadingProgress = useSharedValue(0);
  const logoScale = useSharedValue(0.92); // Start slightly scaled down for entrance
  const logoTranslateY = useSharedValue(0);
  const subtitleOpacity = useSharedValue(1);
  
  // Phase 2: Map & Location Card
  const cardTranslateY = useSharedValue(150);
  const cardTranslateX = useSharedValue(0);
  const cardScale = useSharedValue(1);
  const cardOpacity = useSharedValue(0);

  // Phase 2 Micro-animations (Ripples & Pin Float)
  const pinFloat = useSharedValue(0);
  const ripple1 = useSharedValue(0.8);
  const ripple2 = useSharedValue(0.8);
  const ripple3 = useSharedValue(0.8);

  // 1. Initial Continuous Loops (Runs forever until explicit breakdown)
  useEffect(() => {
     (async () => {
         try {
             const servicesEnabled = await Location.hasServicesEnabledAsync();
             const { status } = await Location.getForegroundPermissionsAsync();

             if (servicesEnabled && status === 'granted') {
                 // Trigger location phase trigger immediately for snappy startup UX
                 setLocationStatus('granted');

                 Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
                     .then((location) => {
                         setMapRegion({ 
                             latitude: location.coords.latitude, 
                             longitude: location.coords.longitude, 
                             ...STREET_ZOOM 
                         });
                     })
                     .catch((e) => console.warn("Background Pos Fetch Error:", e));
             } else {
                 setLocationStatus('denied');
             }
         } catch (e) {
             setLocationStatus('denied');
         }
     })();

     loadingProgress.value = withRepeat(
       withTiming(1, { duration: 1400, easing: Easing.bezier(0.42, 0, 0.58, 1) }),
       -1,
       false
     );
  }, []);

  // 2. Animation Logic Triggers based on Location Availability
  useEffect(() => {
    if (locationStatus === 'pending') return;

    if (locationStatus === 'denied') {
      // ❌ LOCATION OFF: Only show Phase 1, wait briefly for viewing, then Fade directly out to Home
      exitOpacity.value = withDelay(
        1200, // Reduced from 2200 for a snappier exit layout 
        withTiming(0, { duration: 450 }, (finished) => {
            if (finished) {
               runOnJS(setIsAnimationDone)(true);
               runOnJS(onAnimationFinish)();
            }
        })
      );
    } else {
      // ✅ LOCATION ON: Run complete splash to map reveal
      
      subtitleOpacity.value = withDelay(1200, withTiming(0, { duration: 300 }));

      logoScale.value = withSequence(
        withTiming(1, { duration: 500, easing: Easing.out(Easing.quad) }), // Entrance Scale 
        withDelay(1000, withTiming(0.4, { duration: 800, easing: Easing.bezier(0.22, 1, 0.36, 1) }))
      );

      logoTranslateY.value = withDelay(
        1500, 
        withTiming(-height * 0.15, { duration: 800, easing: Easing.bezier(0.22, 1, 0.36, 1) })
      );

      bgOpacity.value = withDelay(
        1800, 
        withTiming(0, { duration: 600, easing: Easing.linear })
      );

      cardOpacity.value = withDelay(2000, withTiming(1, { duration: 400 }));
      cardTranslateY.value = withDelay(
        2000, 
        withTiming(0, { duration: 600, easing: Easing.out(Easing.exp) })
      );

      ripple1.value = withDelay(2200, withRepeat(withTiming(2.2, { duration: 1800, easing: Easing.out(Easing.ease) }), -1, false));
      ripple2.value = withDelay(2600, withRepeat(withTiming(2.2, { duration: 1800, easing: Easing.out(Easing.ease) }), -1, false));
      ripple3.value = withDelay(3000, withRepeat(withTiming(2.2, { duration: 1800, easing: Easing.out(Easing.ease) }), -1, false));

      pinFloat.value = withDelay(2000, withRepeat(
         withSequence(
            withTiming(-6, { duration: 900, easing: Easing.bezier(0.445, 0.05, 0.55, 0.95) }),
            withTiming(0, { duration: 900, easing: Easing.bezier(0.445, 0.05, 0.55, 0.95) })
         ),
         -1,
         false
      ));

      const targetY = insets.top + 34;
      const currentY = height * 0.5 + 110;
      const distanceY = - (currentY - targetY);
      const distanceX = - (width * 0.5 - 130); 

      exitOpacity.value = withDelay(
        3200, // Reduced from 5100 for snappy loading!
        withTiming(0, { duration: 450 }, (finished) => {
            if (finished) {
               runOnJS(setIsAnimationDone)(true);
               runOnJS(onAnimationFinish)();
            }
        })
      );
      
      cardTranslateY.value = withDelay(3200, withTiming(distanceY, { duration: 450, easing: Easing.bezier(0.22, 1, 0.36, 1) }));
      cardTranslateX.value = withDelay(3200, withTiming(distanceX, { duration: 450, easing: Easing.bezier(0.22, 1, 0.36, 1) }));
      cardScale.value = withDelay(3200, withTiming(0.68, { duration: 450, easing: Easing.bezier(0.22, 1, 0.36, 1) }));
    }

    return () => {};
  }, [locationStatus, insets.top]);

  const animatedBgStyle = useAnimatedStyle(() => ({
    opacity: bgOpacity.value,
  }));

  const animatedLogoStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: logoTranslateY.value },
      { scale: logoScale.value },
    ] as any,
  }));

  const animatedSubtitleStyle = useAnimatedStyle(() => ({
    opacity: subtitleOpacity.value,
  }));

  const animatedRipple1 = useAnimatedStyle(() => ({
    transform: [{ scale: ripple1.value }],
    opacity: interpolate(ripple1.value, [0.8, 1, 2.2], [0, 0.35, 0]),
  }));
  const animatedRipple2 = useAnimatedStyle(() => ({
    transform: [{ scale: ripple2.value }],
    opacity: interpolate(ripple2.value, [0.8, 1, 2.2], [0, 0.35, 0]),
  }));
  const animatedRipple3 = useAnimatedStyle(() => ({
    transform: [{ scale: ripple3.value }],
    opacity: interpolate(ripple3.value, [0.8, 1, 2.2], [0, 0.35, 0]),
  }));

  const animatedPinStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: pinFloat.value }],
  }));

  const animatedCardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [
      { translateY: cardTranslateY.value },
      { translateX: cardTranslateX.value },
      { scale: cardScale.value }
    ] as any,
  }));

  const animatedLoadingStyle = useAnimatedStyle(() => ({
     width: `${loadingProgress.value * 100}%`,
  }));

  const animatedExitStyle = useAnimatedStyle(() => ({
    opacity: exitOpacity.value,
  }));

  if (isAnimationDone) return null;

  return (
    <Animated.View style={[StyleSheet.absoluteFillObject, animatedExitStyle, { zIndex: 999999 }]} pointerEvents="none">
      
      {/* Background Map View supporting transparent reveal only if granted */}
      {locationStatus === 'granted' && (
        <>
          <MapView
            style={StyleSheet.absoluteFillObject}
            region={mapRegion}
            showsUserLocation={false}
            showsCompass={false}
            showsTraffic={false}
            showsPointsOfInterest={false}
          />

          {/* Absolute Whitening layer to match high-brightness mockup style */}
          <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(255, 255, 255, 0.82)', zIndex: 0 }]} />
        </>
      )}

      <Animated.View style={[styles.container, animatedBgStyle]}>
        <LinearGradient 
           colors={['#FF7A00', '#FF8C1A', '#FFB347']} 
           style={StyleSheet.absoluteFillObject} 
        />

        {/* Scattered Subdued Background Food Outlines for rich aesthetic */}
        <View style={{ position: 'absolute', top: 120, left: width * 0.1, opacity: 0.05, transform: [{ rotate: '-15deg' }] }}><Pizza size={50} color="#FFFFFF" /></View>
        <View style={{ position: 'absolute', top: 220, right: width * 0.12, opacity: 0.04, transform: [{ rotate: '20deg' }] }}><ChefHat size={44} color="#FFFFFF" /></View>
        <View style={{ position: 'absolute', bottom: 250, left: width * 0.15, opacity: 0.05, transform: [{ rotate: '10deg' }] }}><Soup size={48} color="#FFFFFF" /></View>
        <View style={{ position: 'absolute', bottom: 180, right: width * 0.1, opacity: 0.05, transform: [{ rotate: '-25deg' }] }}><Utensils size={42} color="#FFFFFF" /></View>

        {/* Radial Center Glow behind Logo for rich depth */}
        <Animated.View style={[{ position: 'absolute', width: 280, height: 280, borderRadius: 140, backgroundColor: 'rgba(255, 255, 255, 0.14)', zIndex: -1 }, animatedLogoStyle]} />

        <Animated.View style={[styles.logoContainer, animatedLogoStyle]}>
          <Image 
            source={require('../../assets/images/logo.png')} 
            style={styles.logoImage} 
          />

          {/* Tagline */}
          <Animated.Text style={[styles.subtitle, animatedSubtitleStyle]}>
            Delicious food, delivered fast 🍔
          </Animated.Text>
        </Animated.View>

        {/* Loading Indicator Deleted seamlessly */}
      </Animated.View>

      {/* Reference visual map globe marker centering */}
      {locationStatus === 'granted' && (
        <Animated.View style={[{ position: 'absolute', top: '50%', left: '50%', marginTop: -70, marginLeft: -70, alignItems: 'center', justifyContent: 'center' }, { opacity: cardOpacity }]}>
            
            <Animated.View style={[{ position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255, 122, 0, 0.18)', borderWidth: 1, borderColor: '#FFB347' }, animatedRipple1]} />
            <Animated.View style={[{ position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255, 122, 0, 0.18)', borderWidth: 1, borderColor: '#FFB347' }, animatedRipple2]} />
            <Animated.View style={[{ position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255, 122, 0, 0.18)', borderWidth: 1, borderColor: '#FFB347' }, animatedRipple3]} />

            <View style={{ 
                width: 140, height: 140, borderRadius: 70, 
                backgroundColor: 'rgba(255, 248, 241, 0.9)', 
                borderWidth: 1, borderColor: '#FFDBB5', 
                alignItems: 'center', justifyContent: 'center',
                shadowColor: '#FF7A00', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 3
            }}>
                 <Animated.View style={[{ 
                     width: 76, height: 76, borderRadius: 38, 
                     backgroundColor: 'rgba(255, 195, 130, 0.62)', 
                     alignItems: 'center', justifyContent: 'center',
                     borderWidth: 1, borderColor: '#FFB347'
                 }, animatedPinStyle]}>
                     <MapPin size={32} color="#222222" fill="#222222" />
                 </Animated.View>
            </View>
        </Animated.View>
      )}

      {/* Slide UP Address Floating Labels (like 2nd Ref) */}
      {locationStatus === 'granted' && (
        <Animated.View style={[styles.addressCard, animatedCardStyle]}>
          <Text style={styles.deliveryText}>DELIVERING TO</Text>
          <View style={styles.addressRow}>
            <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#FF8A00', alignItems: 'center', justifyContent: 'center', marginRight: 8, shadowColor: '#FF8A00', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.4, shadowRadius: 4, elevation: 2 }}>
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#FFFFFF' }} />
            </View>
            <Text style={styles.addressTitle}>{title.length > 25 ? title.substring(0, 25) + "..." : title}</Text>
          </View>
          <Text style={styles.addressSubtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        </Animated.View>
      )}

    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0E6D38', // The dark green from the screenshot
    zIndex: 99999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 250,
    height: 90,
    resizeMode: 'contain',
    tintColor: '#FFFFFF',
    shadowColor: 'rgba(0,0,0,0.15)',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
  },
  loaderWrapper: {
    position: 'absolute',
    bottom: height * 0.12,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderTrack: {
    width: 140,
    height: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  loaderBar: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    shadowColor: 'rgba(255, 255, 255, 0.8)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 5,
  },
  subtitle: {
    color: '#FFF3E0', 
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 64, // Pushed below the absolute positioned logo text
    lineHeight: 22,
    opacity: 0.9,
    letterSpacing: 0.4,
  },
  addressCard: {
    position: 'absolute',
    top: '50%',
    marginTop: 110, // Positioned right below the circular target
    left: 16,
    right: 16,
    backgroundColor: 'transparent',
    alignItems: 'center',
    zIndex: 999999,
  },
  deliveryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888888',
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  addressTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#333333',
    marginLeft: 6,
  },
  addressSubtitle: {
    fontSize: 13,
    color: '#888888',
    textAlign: 'center',
    paddingHorizontal: 16,
    lineHeight: 18,
  }
});
