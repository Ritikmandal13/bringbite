import React, { useState, useRef, useEffect } from 'react';
import { 
    View, Text, TextInput, TouchableOpacity, FlatList, 
    ActivityIndicator, Animated, StyleSheet 
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MapPin, Search as SearchIcon, ArrowLeft, Navigation, X } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import triggerHaptic from '~/src/utils/haptics';
import * as Location from 'expo-location';

const THEME = { 
    orange: '#FF6B00', 
    navy: '#1C1C2E', 
    gray: '#888888', 
    bg: '#FFFFFF', 
    inputBg: '#F5F5F7' 
};

export default function ManualSearchScreen() {
  const router = useRouter();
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
          const formatted = data.map((item: any) => ({
            id: item.place_id.toString(),
            main_text: item.display_name.split(',')[0],
            secondary_text: item.display_name.split(',').slice(1).join(',').trim(),
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon)
          }));
          setResults(formatted as any);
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

  const handleSelectLocation = (place: any) => {
    triggerHaptic('light');
    router.push({
      pathname: '/search/map',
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
        return;
      }
      router.push({ pathname: '/search/map', params: { useGPS: 'true' } });
    } catch (e) {
      console.warn(e);
    } finally {
      setIsLoadingGPS(false);
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        
        {/* Premium Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => { triggerHaptic('light'); router.back(); }} 
            style={styles.backButton}
          >
            <ArrowLeft size={20} color={THEME.navy} strokeWidth={2.5} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Search Location</Text>
        </View>

        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {/* Search Bar Container */}
          <View style={styles.searchSection}>
            <View style={styles.searchInputContainer}>
              <SearchIcon size={20} color={THEME.orange} strokeWidth={2.5} />
              <TextInput 
                style={styles.searchInput}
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
                style={styles.currentLocationRow}
            >
                <View style={styles.locationIconBg}>
                    {isLoadingGPS ? (
                        <ActivityIndicator size="small" color={THEME.orange} />
                    ) : (
                        <Navigation size={18} color={THEME.orange} strokeWidth={2.5} />
                    )}
                </View>
                <View style={styles.currentLocationText}>
                    <Text style={styles.currentLocationTitle}>Use current location</Text>
                    <Text style={styles.currentLocationSubtitle}>Using GPS</Text>
                </View>
            </TouchableOpacity>
          </View>

          {/* Results List */}
          {isSearching ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={THEME.orange} />
              <Text style={styles.loadingText}>Fetching results...</Text>
            </View>
          ) : (
            <FlatList
              data={results}
              keyExtractor={(item: any) => item.id}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.listContent}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  onPress={() => handleSelectLocation(item)}
                  activeOpacity={0.7}
                  style={styles.resultItem}
                >
                  <View style={styles.resultIconContainer}>
                    <MapPin size={20} color={THEME.gray} strokeWidth={2} />
                  </View>
                  <View style={styles.resultTextContainer}>
                    <Text style={styles.resultMainText}>{item.main_text}</Text>
                    <Text style={styles.resultSecondaryText} numberOfLines={1}>{item.secondary_text}</Text>
                  </View>
                </TouchableOpacity>
              )}
              ListEmptyComponent={() => (
                query.length === 0 ? (
                  <View style={styles.emptyContainer}>
                    <View style={styles.emptyIconCircle}>
                      <SearchIcon size={40} color="#E5E7EB" strokeWidth={1.5} />
                    </View>
                    <Text style={styles.emptyTitle}>Quick Search</Text>
                    <Text style={styles.emptySubtitle}>
                      Type your area name or street to find it on the map.
                    </Text>
                  </View>
                ) : !isSearching && query.length > 2 ? (
                  <View style={styles.noResultsContainer}>
                    <Text style={styles.noResultsText}>No locations found for "{query}"</Text>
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

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: THEME.bg,
    },
    safeArea: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    backButton: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: '#F9FAFB',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        flex: 1,
        textAlign: 'center',
        fontSize: 18,
        fontWeight: '900',
        color: THEME.navy,
        marginRight: 44, // Balance back button
    },
    content: {
        flex: 1,
    },
    searchSection: {
        padding: 20,
    },
    searchInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: THEME.inputBg,
        borderRadius: 18,
        paddingHorizontal: 16,
        height: 58,
        borderWidth: 1,
        borderColor: '#EFEFEF',
    },
    searchInput: {
        flex: 1,
        marginLeft: 12,
        fontSize: 16,
        fontWeight: '700',
        color: THEME.navy,
    },
    currentLocationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 20,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#F9FAFB',
    },
    locationIconBg: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: 'rgba(255, 122, 0, 0.08)',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
    },
    currentLocationText: {
        flex: 1,
    },
    currentLocationTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: THEME.orange,
    },
    currentLocationSubtitle: {
        fontSize: 12,
        color: THEME.gray,
        fontWeight: '700',
        marginTop: 2,
    },
    loadingContainer: {
        padding: 60,
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 14,
        color: THEME.gray,
        fontWeight: '600',
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    resultItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 18,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    resultIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 16,
        backgroundColor: '#F9FAFB',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    resultTextContainer: {
        flex: 1,
    },
    resultMainText: {
        fontSize: 16,
        fontWeight: '800',
        color: THEME.navy,
        marginBottom: 4,
    },
    resultSecondaryText: {
        fontSize: 13,
        color: THEME.gray,
        fontWeight: '600',
    },
    emptyContainer: {
        marginTop: 60,
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyIconCircle: {
        width: 112,
        height: 112,
        borderRadius: 56,
        backgroundColor: '#F9FAFB',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#F3F4F6',
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: '900',
        color: THEME.navy,
        textAlign: 'center',
    },
    emptySubtitle: {
        fontSize: 14,
        color: THEME.gray,
        textAlign: 'center',
        marginTop: 8,
        lineHeight: 22,
        fontWeight: '600',
    },
    noResultsContainer: {
        marginTop: 40,
        alignItems: 'center',
    },
    noResultsText: {
        color: THEME.gray,
        fontWeight: '700',
        fontSize: 14,
    },
});
