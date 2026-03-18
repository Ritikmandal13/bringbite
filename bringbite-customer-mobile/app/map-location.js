import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView from 'react-native-maps';
import { MapPin, X, Navigation } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';

// Street-level zoom
const STREET_ZOOM = { latitudeDelta: 0.0015, longitudeDelta: 0.0015 };

export default function MapLocationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const mapRef = useRef(null);
  const useGPS = params.useGPS === 'true';
  
  // Start from params if provided, otherwise Pune center as temp fallback
  const initialLat = parseFloat(params.lat) || 18.5204;
  const initialLng = parseFloat(params.lng) || 73.8567;
  
  const [region, setRegion] = useState({
    latitude: initialLat,
    longitude: initialLng,
    ...STREET_ZOOM,
  });
  
  const [addressLine, setAddressLine] = useState("Locating you...");
  const [mainArea, setMainArea] = useState("Selected Location");
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [isFetchingGPS, setIsFetchingGPS] = useState(useGPS);

  // Fetch GPS on mount if useGPS flag is set
  useEffect(() => {
    if (!useGPS) return;
    
    (async () => {
      try {
        // First try getting last known position for instant feedback
        const lastKnown = await Location.getLastKnownPositionAsync({
            maxAge: 600000, // 10 mins cache
        });
        if (lastKnown) {
            setRegion({
                latitude: lastKnown.coords.latitude,
                longitude: lastKnown.coords.longitude,
                ...STREET_ZOOM,
            });
        }

        const location = await Location.getCurrentPositionAsync({ 
          accuracy: Location.Accuracy.Highest,
          timeInterval: 5000 
        });
        const newRegion = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          ...STREET_ZOOM,
        };
        setRegion(newRegion);
        
        // Smoothly animate map to the user's exact position
        if (mapRef.current) {
          mapRef.current.animateToRegion(newRegion, 600);
        }
      } catch (e) {
        console.warn("GPS fetch error on map:", e);
      } finally {
        setIsFetchingGPS(false);
      }
    })();
  }, []);

  // Debounced reverse geocoding whenever the pin moves
  useEffect(() => {
    const timeoutId = setTimeout(async () => {
      setIsGeocoding(true);
      try {
        let reverseGeocode = await Location.reverseGeocodeAsync({
          latitude: region.latitude,
          longitude: region.longitude
        });
        
        if (reverseGeocode && reverseGeocode.length > 0) {
          const addr = reverseGeocode[0];
          const primary = addr.subregion || addr.city || addr.district || "Current Location";
          const detailed = [addr.name, addr.street, addr.region].filter(Boolean).join(', ');
          setMainArea(primary);
          setAddressLine(detailed || "Unnamed road");
        }
      } catch (e) {
        console.warn("Reverse geocode error:", e);
      } finally {
        setIsGeocoding(false);
      }
    }, 600);

    return () => clearTimeout(timeoutId);
  }, [region.latitude, region.longitude]);

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-gray-100 z-10 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-1 rounded-full">
          <X size={22} color="#03081F" />
        </TouchableOpacity>
        <Text className="text-[16px] font-black text-dark ml-3 tracking-tight">Move pin to exact location</Text>
      </View>

      <View className="flex-1 relative">
        <MapView 
          ref={mapRef}
          style={{ flex: 1 }}
          initialRegion={region}
          onRegionChangeComplete={(newRegion) => setRegion(newRegion)}
          mapType="standard"
        />
        
        {/* Center PIN overlay */}
        <View 
          pointerEvents="none"
          style={{ 
            position: 'absolute', 
            top: '50%', 
            left: '50%', 
            marginTop: -38, 
            marginLeft: -19, 
            zIndex: 20 
          }}
        >
          <MapPin size={38} color="#EA4335" fill="#EA4335" />
        </View>

        {/* GPS loading overlay */}
        {isFetchingGPS && (
          <View className="absolute inset-0 bg-white/60 z-30 items-center justify-center">
            <ActivityIndicator size="large" color="#FF8A00" />
            <Text className="text-dark font-bold text-sm mt-3">Finding your location...</Text>
          </View>
        )}
        
        {/* Floating Bottom Card */}
        <View className="absolute bottom-6 left-4 right-4 bg-white rounded-2xl p-5 shadow-lg border border-gray-100">
          <View className="mb-4">
            <View className="flex-row items-center justify-between mb-1">
              <Text className="text-[15px] font-black text-dark leading-tight flex-1 mr-2" numberOfLines={2}>
                {addressLine}
              </Text>
              {isGeocoding && <ActivityIndicator size="small" color="#FF8A00" />}
            </View>
            <Text className="text-[12px] text-gray-400 font-medium tracking-tight mt-1">
              Drag the map pin to adjust your exact location
            </Text>
          </View>

          <TouchableOpacity 
            activeOpacity={0.8}
            onPress={() => {
              router.push({
                pathname: '/save-address',
                params: {
                  lat: region.latitude,
                  lng: region.longitude,
                  title: mainArea,
                  subtitle: addressLine,
                  fullAddress: `${mainArea}, ${addressLine}`
                }
              });
            }}
            className="w-full bg-primary py-4 rounded-xl items-center justify-center"
          >
            <Text className="text-white font-bold text-[16px] tracking-tight">
              Confirm Location
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
