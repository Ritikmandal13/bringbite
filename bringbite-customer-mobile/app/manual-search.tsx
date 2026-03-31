import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ActivityIndicator, Linking, Alert, Animated, Platform } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, MapPin, Search as SearchIcon, ArrowLeft, Navigation, X } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useDispatch } from 'react-redux';
import { setLocation } from '../src/store/slices/locationSlice';
import triggerHaptic from '../src/utils/haptics';
import * as Location from 'expo-location';
import { AppState } from 'react-native';

const THEME = { orange: '#FF6B00', navy: '#1C1C2E', gray: '#888888', bg: '#FFFFFF', inputBg: '#F5F5F7' };

export default function ManualSearchScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState([]);
  const [isLoadingGPS, setIsLoadingGPS] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, []);

  // Debounced search logic
  useEffect(() => {
    if (query.trim().length <= 2) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timeoutId = setTimeout(async () => {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&addressdetails=1&limit=5`,
          {
            headers: {
              'User-Agent': 'BringBite-Customer-App/1.0',
              'Accept': 'application/json'
            }
          }
        );
        const data = await response.json();
        
        if (Array.isArray(data)) {
          const formatted = data.map((item) => ({
            id: item.place_id.toString(),
            main_text: item.display_name.split(',')[0],
            secondary_text: item.display_name.split(',').slice(1).join(',').trim(),
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon)
          }));
          setResults(formatted);
        } else {
          setResults([]);
        }
      } catch (e) {
        console.warn("Location Search API Error:", e);
      } finally {
        setIsSearching(false);
      }
    }, 600);

    return () => clearTimeout(timeoutId);
  }, [query]);

  const handleSelectLocation = (place) => {
    triggerHaptic('light');
    router.push({
      pathname: '/map-location',
      params: {
        lat: place.lat,
        lng: place.lng,
        address: `${place.main_text}, ${place.secondary_text}`
      }
    });
  };

  const handleUseCurrentLocation = async () => {
    triggerHaptic('medium');
    setIsLoadingGPS(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert("Permission Denied", "Please enable location access in settings.");
        return;
      }
      router.push({ pathname: '/map-location', params: { useGPS: 'true' } });
    } catch (e) {
      console.warn(e);
    } finally {
      setIsLoadingGPS(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: THEME.bg }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        
        {/* Premium Header */}
        <View style={{ 
            flexDirection: 'row', alignItems: 'center', 
            paddingHorizontal: 16, paddingVertical: 12, 
            borderBottomWidth: 1, borderBottomColor: '#F2F2F2' 
        }}>
          <TouchableOpacity 
            onPress={() => { triggerHaptic('light'); router.back(); }} 
            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center' }}
          >
            <ArrowLeft size={18} color={THEME.navy} strokeWidth={2.5} />
          </TouchableOpacity>
          <Text style={{ flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '800', color: THEME.navy, marginRight: 40 }}>Search Location</Text>
        </View>

        <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
          {/* Search Bar Container */}
          <View style={{ padding: 20 }}>
            <View style={{ 
                flexDirection: 'row', alignItems: 'center', 
                backgroundColor: THEME.inputBg, borderRadius: 16, 
                paddingHorizontal: 16, height: 56,
                borderWidth: 1, borderColor: '#EEEEEE'
            }}>
              <SearchIcon size={20} color={THEME.orange} strokeWidth={2.5} />
              <TextInput 
                style={{ flex: 1, marginLeft: 12, fontSize: 16, fontWeight: '600', color: THEME.navy }}
                placeholder="Search for area, street, city..."
                placeholderTextColor="#9CA3AF"
                value={query}
                onChangeText={setQuery}
                autoFocus
              />
              {query.length > 0 && (
                <TouchableOpacity onPress={() => setQuery('')}>
                    <X size={18} color="#9CA3AF" strokeWidth={2.5} />
                </TouchableOpacity>
              )}
            </View>

            {/* Current Location Action */}
            <TouchableOpacity 
                onPress={handleUseCurrentLocation}
                style={{ 
                    flexDirection: 'row', alignItems: 'center', 
                    marginTop: 20, paddingVertical: 12,
                    borderBottomWidth: 1, borderBottomColor: '#F9FAFB'
                }}
            >
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: '#FFF3EE', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    {isLoadingGPS ? (
                        <ActivityIndicator size="small" color={THEME.orange} />
                    ) : (
                        <Navigation size={18} color={THEME.orange} strokeWidth={2.5} />
                    )}
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 15, fontWeight: '800', color: THEME.orange }}>Use current location</Text>
                    <Text style={{ fontSize: 12, color: THEME.gray, fontWeight: '600', marginTop: 1 }}>Using GPS</Text>
                </View>
            </TouchableOpacity>
          </View>

          {/* Results List */}
          {isSearching ? (
            <View style={{ padding: 40, alignItems: 'center' }}>
              <ActivityIndicator size="large" color={THEME.orange} />
              <Text style={{ marginTop: 12, fontSize: 14, color: THEME.gray, fontWeight: '600' }}>Fetching results...</Text>
            </View>
          ) : (
            <FlatList
              data={results}
              keyExtractor={(item) => item.id}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  onPress={() => handleSelectLocation(item)}
                  activeOpacity={0.7}
                  style={{ 
                      flexDirection: 'row', alignItems: 'center', 
                      paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: '#F2F2F2' 
                  }}
                >
                  <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center', marginRight: 16 }}>
                    <MapPin size={20} color={THEME.gray} strokeWidth={2} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 16, fontWeight: '700', color: THEME.navy, marginBottom: 4 }}>{item.main_text}</Text>
                    <Text style={{ fontSize: 13, color: THEME.gray, fontWeight: '500' }} numberOfLines={1}>{item.secondary_text}</Text>
                  </View>
                </TouchableOpacity>
              )}
              ListEmptyComponent={() => (
                query.length === 0 ? (
                  <View style={{ marginTop: 40, alignItems: 'center', paddingHorizontal: 40 }}>
                    <View style={{ width: 100, height: 100, borderRadius: 50, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                      <SearchIcon size={40} color="#E5E7EB" strokeWidth={1.5} />
                    </View>
                    <Text style={{ fontSize: 20, fontWeight: '800', color: THEME.navy, textAlign: 'center' }}>Quick Search</Text>
                    <Text style={{ fontSize: 14, color: THEME.gray, textAlign: 'center', marginTop: 8, lineHeight: 20, fontWeight: '500' }}>
                      Type your area name or street to find it on the map.
                    </Text>
                  </View>
                ) : !isSearching && query.length > 2 ? (
                  <View style={{ marginTop: 40, alignItems: 'center' }}>
                    <Text style={{ color: THEME.gray, fontWeight: '600' }}>No locations found for "{query}"</Text>
                  </View>
                ) : null
              )}
            />
          )}
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}
