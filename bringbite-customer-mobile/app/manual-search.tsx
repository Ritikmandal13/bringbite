import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ActivityIndicator, Linking, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, MapPin, Search as SearchIcon } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useDispatch } from 'react-redux';
import { setLocation } from '../src/store/slices/locationSlice';
import triggerHaptic from '../src/utils/haptics';

// Placeholder standard locations until Places API is connected
const MOCK_PLACES = [
  { id: '1', main_text: 'Koregaon Park', secondary_text: 'Pune, Maharashtra', lat: 18.5362, lng: 73.8969 },
  { id: '2', main_text: 'Baner Road', secondary_text: 'Pune, Maharashtra', lat: 18.5590, lng: 73.7868 },
  { id: '3', main_text: 'Cyber City', secondary_text: 'DLF Phase 2, Gurugram', lat: 28.4947, lng: 77.0895 },
  { id: '4', main_text: 'Connaught Place', secondary_text: 'New Delhi, Delhi', lat: 28.6304, lng: 77.2177 },
];

// --- Reanimated Imports for Custom Switch ---
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolateColor,
  Easing,
} from 'react-native-reanimated';
import * as Location from 'expo-location';
import { AppState } from 'react-native';



function LocationToggleRow() {
  const dispatch = useDispatch();
  const router = useRouter();
  
  const [loading, setLoading] = useState(false);
  const [toggleState, setToggleState] = useState('off'); // 'off' | 'on' | 'denied'
  const [detectedAddress, setDetectedAddress] = useState(null);
  const [detectedCoords, setDetectedCoords] = useState(null);

  const thumbTranslateX = useSharedValue(0);
  const trackBgAnim = useSharedValue(0);

  const checkStatus = async () => {
    try {
      const perm = await Location.getForegroundPermissionsAsync();
      const services = await Location.hasServicesEnabledAsync();

      if (perm.status === 'granted' && services) {
        setToggleState('on');
        thumbTranslateX.value = withSpring(20, { stiffness: 300, damping: 25 });
        trackBgAnim.value = withTiming(1, { duration: 200 });
      } else if (perm.status === 'granted' && !services) {
        setToggleState('disabled');
        thumbTranslateX.value = withSpring(0, { stiffness: 300, damping: 25 });
        trackBgAnim.value = withTiming(0, { duration: 200 });
      } else if (perm.status === 'denied') {
        setToggleState('denied');
        if (toggleState === 'on') {
          thumbTranslateX.value = withSpring(0, { stiffness: 300, damping: 25 });
          trackBgAnim.value = withTiming(0, { duration: 200 });
        }
      } else {
        setToggleState('off');
        thumbTranslateX.value = withSpring(0, { stiffness: 300, damping: 25 });
        trackBgAnim.value = withTiming(0, { duration: 200 });
      }
    } catch (e) {
      console.warn("Check location error:", e);
    }
  };

  React.useEffect(() => {
    checkStatus();
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active') checkStatus();
    });
    return () => sub.remove();
  }, []);

  const handleTogglePress = async () => {
    if (toggleState === 'on') return; // already on

    if (toggleState === 'denied') {
      triggerHaptic('warning');
      Alert.alert(
        "Permission Required", 
        "Location access is denied. Please enable it in Settings to continue.",
        [
            { text: "Cancel", style: "cancel" },
            { text: "Open Settings", onPress: () => Linking.openSettings() }
        ]
      );
      return;
    }

    if (toggleState === 'disabled') {
      try {
        await Location.enableNetworkProviderAsync();
        await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        checkStatus();
      } catch (e) {
         console.warn("Enable Network Provider Error:", e);
      }
      return;
    }

    triggerHaptic('medium');
    setLoading(true);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const services = await Location.hasServicesEnabledAsync();
        if (services) {
          triggerHaptic('success');
          setToggleState('on');
          thumbTranslateX.value = withSpring(20, { stiffness: 300, damping: 25 });
          trackBgAnim.value = withTiming(1, { duration: 200 });
          fetchLocation();
        } else {
          // GPS is off, trigger enable network
          try {
            await Location.enableNetworkProviderAsync();
            const servicesNow = await Location.hasServicesEnabledAsync();
            if (servicesNow) {
              triggerHaptic('success');
              setToggleState('on');
              thumbTranslateX.value = withSpring(20, { stiffness: 300, damping: 25 });
              trackBgAnim.value = withTiming(1, { duration: 200 });
              fetchLocation();
            } else {
              setToggleState('denied');
            }
          } catch (e) {
            setToggleState('denied');
          }
        }
      } else {
        setToggleState('denied');
        triggerHaptic('warning');
      }
    } catch (e) {
      console.warn(e);
      setToggleState('denied');
    } finally {
      setLoading(false);
    }
  };

  const fetchLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const reverse = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (reverse.length > 0) {
        const addr = reverse[0];
        const main = addr.subregion || addr.city || addr.name || 'Current Location';
        const detail = [addr.name, addr.street, addr.region].filter(Boolean).join(', ');
        setDetectedAddress(main);
        setDetectedCoords({ lat: location.coords.latitude, lng: location.coords.longitude, address: detail });
      }
    } catch (e) {
      console.warn("Fetch current location failed:", e);
    }
  };

  const handleUseThis = () => {
    if (!detectedCoords) return;
    triggerHaptic('light');
    dispatch(setLocation({
      address: detectedCoords.address,
      lat: detectedCoords.lat,
      lng: detectedCoords.lng,
      title: detectedAddress,
      subtitle: detectedCoords.address
    }));
    router.back();
  };

  const trackBgStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(trackBgAnim.value, [0, 1], ['#DDDDDD', '#E8500A']),
  }));

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbTranslateX.value }],
  }));

  let label = 'Turn on Location';
  if (loading) label = 'Detecting location...';
  else if (toggleState === 'on') label = 'Location is On';
  else if (toggleState === 'denied') label = 'Location Access Denied';

  if (toggleState === 'denied') return null;

  return (
    <View style={{ paddingHorizontal: 20, marginTop: 8, marginBottom: 8 }}>
      <TouchableOpacity 
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#FFFFFF',
          borderRadius: 12,
          borderWidth: 1,
          borderColor: '#EEEEEE',
          height: 52,
          paddingHorizontal: 16,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 8,
          elevation: 2,
        }}
        activeOpacity={0.8}
        onPress={handleTogglePress}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <MapPin size={18} color="#E8500A" strokeWidth={2.5} />
          <Text style={{ marginLeft: 10, fontSize: 14, fontWeight: '600', color: '#1C1C2E' }}>
            {label}
          </Text>
        </View>

        {toggleState === 'denied' ? (
          <TouchableOpacity onPress={() => Linking.openSettings()}>
            <Text style={{ color: '#E8500A', fontSize: 12, fontWeight: '700' }}>Open Settings</Text>
          </TouchableOpacity>
        ) : (
          <Animated.View style={[{ width: 44, height: 24, borderRadius: 12, padding: 2, justifyContent: 'center' }, trackBgStyle]}>
            <Animated.View style={[{ width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 2, alignItems: 'center', justifyContent: 'center' }, thumbStyle]}>
              {loading && <ActivityIndicator size="small" color="#888" style={{ transform: [{ scale: 0.8 }] }} />}
            </Animated.View>
          </Animated.View>
        )}
      </TouchableOpacity>

      {toggleState === 'denied' && (
        <Text style={{ color: '#888888', fontSize: 11, marginTop: 4, marginHorizontal: 16 }}>
          Enable location from Settings → Apps → BringBite → Permissions
        </Text>
      )}

      {toggleState === 'on' && detectedAddress && (
        <TouchableOpacity 
          style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF3EE', borderRadius: 10, padding: 12, marginTop: 6, justifyContent: 'space-between' }}
          onPress={handleUseThis}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <MapPin size={14} color="#E8500A" strokeWidth={2} />
            <Text style={{ marginLeft: 6, fontSize: 13, fontWeight: '600', color: '#1C1C2E', flex: 1 }} numberOfLines={1}>
              {detectedAddress}
            </Text>
          </View>
          <Text style={{ color: '#E8500A', fontSize: 12, fontWeight: '700', marginLeft: 8 }}>
            Use this →
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function ManualSearchScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState([]);

  // Use useEffect to handle debounce accurately
  React.useEffect(() => {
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

  const handleSearch = (text) => {
    setQuery(text);
  };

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

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-100">
        <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2 rounded-full active:bg-gray-100">
          <ChevronLeft size={24} color="#03081F" />
        </TouchableOpacity>
        <Text className="text-[16px] font-black text-dark tracking-tight">Search Location</Text>
        <View className="w-8" />
      </View>

      {/* Message when denying GPS */}
      <View className="px-5 pt-6 pb-2">
        <Text className="text-[22px] font-black text-dark mb-1">No problem!</Text>
        <Text className="text-[14px] text-gray-500 font-medium tracking-tight">Search your area manually below.</Text>
      </View>

      {/* Search Input */}
      <View style={{ paddingHorizontal: 20, paddingTop: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#F3F4F6', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14 }}>
          <SearchIcon size={20} color="#E8500A" strokeWidth={2.5} />
          <TextInput 
            style={{ flex: 1, marginLeft: 12, fontSize: 15, fontWeight: '600', color: '#1C1C2E' }}
            placeholder="Search area or pincode..."
            placeholderTextColor="#9CA3AF"
            value={query}
            onChangeText={handleSearch}
            autoFocus
          />
        </View>
      </View>

      {/* Toggle Row removed */}

      {/* Results List */}
      {isSearching ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#FF8A00" />
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: 20 }}
          renderItem={({ item }) => (
            <TouchableOpacity 
              className="flex-row items-center py-4 border-b border-gray-50"
              onPress={() => handleSelectLocation(item)}
            >
              <View className="w-10 h-10 rounded-full bg-gray-50 items-center justify-center mr-4">
                <MapPin size={20} color="#6B7280" />
              </View>
              <View className="flex-1">
                <Text className="text-[16px] font-bold text-dark mb-0.5">{item.main_text}</Text>
                <Text className="text-[13px] text-gray-500">{item.secondary_text}</Text>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={() => (
            query.length > 2 && !isSearching ? (
              <View className="py-8 items-center">
                <Text className="text-gray-400 font-medium">No locations found</Text>
              </View>
            ) : null
          )}
        />
      )}
    </SafeAreaView>
  );
}
