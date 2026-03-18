import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, MapPin, Search as SearchIcon } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useDispatch } from 'react-redux';
import { setLocation } from '../src/store/slices/locationSlice';

// Placeholder standard locations until Places API is connected
const MOCK_PLACES = [
  { id: '1', main_text: 'Koregaon Park', secondary_text: 'Pune, Maharashtra', lat: 18.5362, lng: 73.8969 },
  { id: '2', main_text: 'Baner Road', secondary_text: 'Pune, Maharashtra', lat: 18.5590, lng: 73.7868 },
  { id: '3', main_text: 'Cyber City', secondary_text: 'DLF Phase 2, Gurugram', lat: 28.4947, lng: 77.0895 },
  { id: '4', main_text: 'Connaught Place', secondary_text: 'New Delhi, Delhi', lat: 28.6304, lng: 77.2177 },
];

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
      <View className="px-5 py-4">
        <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3.5">
          <SearchIcon size={20} color="#FF8A00" />
          <TextInput 
            className="flex-1 ml-3 text-[15px] font-semibold text-dark placeholder:text-gray-400"
            placeholder="Search area or pincode..."
            placeholderTextColor="#9CA3AF"
            value={query}
            onChangeText={handleSearch}
            autoFocus
          />
        </View>
      </View>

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
