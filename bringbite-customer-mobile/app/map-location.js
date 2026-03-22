import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Animated, TextInput, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import MapView from 'react-native-maps';
import { MapPin, X, Search, Building } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';
import triggerHaptic from '../src/utils/haptics';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import { useDispatch } from 'react-redux';
import { setLocation } from '../src/store/slices/locationSlice';

const STREET_ZOOM = { latitudeDelta: 0.0015, longitudeDelta: 0.0015 };
const THEME = { orange: '#E8500A', navy: '#1C1C2E', gray: '#888888', border: '#EEEEEE' };

export default function MapLocationScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const mapRef = useRef(null);
  const useGPS = params.useGPS === 'true';

  const initialLat = parseFloat(params.lat) || 18.5204;
  const initialLng = parseFloat(params.lng) || 73.8567;
  
  const [region, setRegion] = useState({ latitude: initialLat, longitude: initialLng, ...STREET_ZOOM });
  const [addressLine, setAddressLine] = useState("Finding address...");
  const [mainArea, setMainArea] = useState("Locating you...");
  const [cityPincode, setCityPincode] = useState("");
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [isFetchingGPS, setIsFetchingGPS] = useState(useGPS);
  const [isDragging, setIsDragging] = useState(false);
  const [landmark, setLandmark] = useState('');
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [showInstruction, setShowInstruction] = useState(true);

  // Animations
  const pinScale = useRef(new Animated.Value(1)).current;
  const shadowScale = useRef(new Animated.Value(1)).current;
  const instructionOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
     const timeout = setTimeout(() => {
        Animated.timing(instructionOpacity, { toValue: 0, duration: 400, useNativeDriver: true }).start(() => setShowInstruction(false));
     }, 3000);
     return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!useGPS) return;
    (async () => {
      try {
        const lastKnown = await Location.getLastKnownPositionAsync({ maxAge: 600000 });
        if (lastKnown) {
            setRegion({ latitude: lastKnown.coords.latitude, longitude: lastKnown.coords.longitude, ...STREET_ZOOM });
        }
        const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        const newRegion = { latitude: location.coords.latitude, longitude: location.coords.longitude, ...STREET_ZOOM };
        setRegion(newRegion);
        if (mapRef.current) mapRef.current.animateToRegion(newRegion, 600);
      } catch (e) { console.warn("GPS pick error:", e); }
      finally { setIsFetchingGPS(false); }
    })();
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(async () => {
      setIsGeocoding(true);
      try {
        let reverseGeocode = await Location.reverseGeocodeAsync({ latitude: region.latitude, longitude: region.longitude });
        if (reverseGeocode && reverseGeocode.length > 0) {
          const addr = reverseGeocode[0];
          const primary = addr.sublocality || addr.neighborhood || addr.street || "Selected Location";
          const detailed = [addr.name, addr.street].filter(Boolean).join(', ');
          const cityPin = `${addr.city || addr.subregion || ''}${addr.postalCode ? ', ' + addr.postalCode : ''}`;
          
          setMainArea(primary);
          setAddressLine(detailed || "Unnamed road");
          setCityPincode(cityPin);
        }
      } catch (e) { setAddressLine("Unknown location"); }
      finally { setIsGeocoding(false); }
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [region.latitude, region.longitude]);

  const triggerLift = () => {
     if (!isDragging) {
        setIsDragging(true);
        triggerHaptic('selection');
        Animated.parallel([
           Animated.spring(pinScale, { toValue: 1.2, friction: 5, useNativeDriver: true }),
           Animated.spring(shadowScale, { toValue: 1.4, friction: 5, useNativeDriver: true })
        ]).start();
     }
  };

  const triggerDrop = (newRegion) => {
     setIsDragging(false);
     setRegion(newRegion);
     triggerHaptic('medium');
     Animated.parallel([
        Animated.spring(pinScale, { toValue: 1.0, friction: 5, useNativeDriver: true }),
        Animated.spring(shadowScale, { toValue: 1.0, friction: 5, useNativeDriver: true })
     ]).start();
  };

  const handleConfirmLocation = () => {
      triggerHaptic('heavy');
      const finalAddress = `${landmark ? landmark + ', ' : ''}${addressLine}, ${cityPincode}`;

      dispatch(setLocation({
          address: finalAddress,
          lat: region.latitude,
          lng: region.longitude,
          title: landmark || mainArea,
          subtitle: finalAddress
      }));

      // Return iterative along stack steps
      if (params.redirect === '/tiffin/checkout') {
          router.back();
      } else if (params.redirect) {
          router.navigate(params.redirect);
      } else {
          router.navigate('/(tabs)');
      }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <StatusBar style="dark" />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          
          {/* Header */}
          <View style={{ flexDirection: 'row', alignItems: 'center', height: 56, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: THEME.border, zIndex: 100, backgroundColor: '#FFFFFF' }}>
             <TouchableOpacity onPress={() => router.back()} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#F5F5F5', alignItems: 'center', justifyContent: 'center' }}>
                <X size={16} color={THEME.navy} strokeWidth={2.5} />
             </TouchableOpacity>
             <Text style={{ flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '700', color: THEME.navy, marginRight: 36 }}>Set Exact Location</Text>
          </View>

          {/* Autocomplete Bar */}
          <View style={{ position: 'absolute', top: insets.top + 64, left: 16, right: 16, zIndex: 999 }}>
              <GooglePlacesAutocomplete
                    placeholder="Search for a different location..."
                    fetchDetails={true}
                    onPress={(data, details = null) => {
                        const lat = details?.geometry?.location?.lat;
                        const lng = details?.geometry?.location?.lng;
                        if (lat && lng) {
                            const newRegion = { latitude: lat, longitude: lng, ...STREET_ZOOM };
                            setRegion(newRegion);
                            mapRef.current?.animateToRegion(newRegion, 600);
                        }
                    }}
                    query={{ key: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY, language: 'en' }}
                    styles={{
                        container: { flex: 0 },
                        textInputContainer: { height: 44, borderRadius: 12, backgroundColor: '#FFFFFF', paddingHorizontal: 12, borderWidth: 1, borderColor: '#EEEEEE', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
                        textInput: { height: 44, fontSize: 14, color: THEME.navy, backgroundColor: 'transparent', marginLeft: 8 },
                        listView: { zIndex: 1000, elevation: 10, backgroundColor: '#FFFFFF', borderRadius: 12, borderColor: '#F0F0F0', borderWidth: 1, marginTop: 4 },
                        row: { padding: 14, flexDirection: 'row', alignItems: 'center' }
                    }}
                    renderLeftButton={() => <Search size={16} color={THEME.orange} style={{ marginTop: 14 }} />}
              />
          </View>

          {/* Floating Instruction Chip */}
          {showInstruction && (
              <Animated.View style={{ position: 'absolute', top: insets.top + 134, alignSelf: 'center', backgroundColor: '#FFFFFF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 100, flexDirection: 'row', alignItems: 'center', zIndex: 10, opacity: instructionOpacity, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 }}>
                 <MapPin size={12} color={THEME.orange} fill={THEME.orange} />
                 <Text style={{ marginLeft: 6, fontSize: 12, fontWeight: '500', color: '#666666' }}>Drag pin to your exact location</Text>
              </Animated.View>
          )}

          {/* Map */}
          <View style={{ flex: 1, zIndex: 1, position: 'relative' }}>
               <MapView
                  ref={mapRef}
                  style={{ flex: 1 }}
                  initialRegion={region}
                  onRegionChange={triggerLift}
                  onRegionChangeComplete={triggerDrop}
                  showsUserLocation={false}
                  showsCompass={false}
                  showsIndoors={false}
               />

               {/* Custom Marker Pin Overlay */}
               <View pointerEvents="none" style={{ position: 'absolute', top: '50%', left: '50%', alignItems: 'center', justifyContent: 'center', marginTop: -22, marginLeft: -16 }}>
                    <Animated.View style={{ transform: [{ scale: pinScale }] }}>
                        <MapPin size={32} color={THEME.orange} fill={THEME.orange} />
                        <View style={{ position: 'absolute', top: 8, left: 11, width: 9, height: 9, borderRadius: 5, backgroundColor: '#FFFFFF' }} />
                    </Animated.View>
                    <Animated.View style={{ width: 12, height: 4, borderRadius: 2, backgroundColor: 'rgba(0,0,0,0.2)', marginTop: 2, transform: [{ scale: shadowScale }] }} />
               </View>

               {/* GPS Fetch Overly */}
               {isFetchingGPS && (
                  <View style={{ ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}>
                     <ActivityIndicator size="large" color={THEME.orange} />
                     <Text style={{ marginTop: 12, fontWeight: '700', color: THEME.navy }}>Finding your location...</Text>
                  </View>
               )}
          </View>

          {/* Bottom Card */}
          <View style={{ backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 15, paddingBottom: insets.bottom + 16, zIndex: 10 }}>
              
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: '#FFF3EE', alignItems: 'center', justifyContent: 'center' }}>
                     <MapPin size={18} color={THEME.orange} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                     <Text style={{ fontSize: 16, fontWeight: '800', color: THEME.navy }} numberOfLines={1}>{isDragging ? "Finding address..." : mainArea}</Text>
                     <Text style={{ fontSize: 12, color: THEME.gray, marginTop: 2 }} numberOfLines={1}>{isDragging ? "---" : addressLine}</Text>
                     {cityPincode ? <Text style={{ fontSize: 11, color: THEME.gray, marginTop: 1 }}>{cityPincode}</Text> : null}
                  </View>
              </View>

              {/* Landmark Input */}
              <View style={{ flexDirection: 'row', alignItems: 'center', height: 48, backgroundColor: '#F8F8F8', borderRadius: 12, borderWidth: 1, borderColor: isInputFocused ? THEME.orange : '#EEEEEE', marginTop: 14, paddingHorizontal: 12 }}>
                  <Building size={16} color={THEME.gray} />
                  <TextInput 
                     style={{ flex: 1, marginLeft: 8, fontSize: 13, color: THEME.navy }}
                     placeholder="Add landmark (Floor, Flat no., Building name)"
                     placeholderTextColor="#AAAAAA"
                     value={landmark}
                     onChangeText={setLandmark}
                     maxLength={100}
                     onFocus={() => setIsInputFocused(true)}
                     onBlur={() => setIsInputFocused(false)}
                  />
              </View>

              {/* Confirm Button */}
              <TouchableOpacity
                  activeOpacity={0.8}
                  disabled={isGeocoding || isDragging}
                  onPress={handleConfirmLocation}
                  style={{
                      height: 52, backgroundColor: (isGeocoding || isDragging) ? '#DDDDDD' : THEME.orange,
                      borderRadius: 14, alignItems: 'center', justifyContent: 'center',
                      marginTop: 14, shadowColor: THEME.orange, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 14, elevation: 4
                  }}
              >
                  <Text style={{ fontSize: 15, fontWeight: '700', color: (isGeocoding || isDragging) ? '#AAAAAA' : '#FFFFFF' }}>Confirm Location</Text>
              </TouchableOpacity>
          </View>

      </SafeAreaView>
    </View>
  );
}
