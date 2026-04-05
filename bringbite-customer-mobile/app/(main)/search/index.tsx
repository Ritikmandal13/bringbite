import { View, Text, TextInput, ScrollView, TouchableOpacity, FlatList, Image, Dimensions, InteractionManager } from "react-native";
import { Search as SearchIcon, SlidersHorizontal, ChevronRight, ArrowLeft, TrendingUp, Clock, Star, X, MapPin } from "lucide-react-native";
import { restaurants, menuItems } from "~/src/data/mockData";
import { useState, useRef, useEffect } from "react";
import { RestaurantCard } from "~/src/features/restaurants/components/Cards";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import triggerHaptic from "~/src/utils/haptics";
import { SearchSkeleton } from "~/src/components/common/SkeletonLoader";

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - 32 - CARD_GAP) / 2;

// Re-structured category data for 2-column grid
const searchCategories = [
  { name: 'North Indian', emoji: '🍛', color: '#FFF3EE', desc: 'Curries & Breads' },
  { name: 'South Indian', emoji: '🥘', color: '#E6F3FF', desc: 'Dosa, Idli & more' },
  { name: 'Biryani', emoji: '🍚', color: '#FFF9E5', desc: 'Fragrant Rice' },
  { name: 'Pizza', emoji: '🍕', color: '#FFECEC', desc: 'Cheesy Slices' },
  { name: 'Burgers', emoji: '🍔', color: '#FFF3E0', desc: 'Juicy Patties' },
  { name: 'Chinese', emoji: '🥟', color: '#E8F5E9', desc: 'Noodles & Momos' },
  { name: 'Desserts', emoji: '🍰', color: '#FCE4EC', desc: 'Sweet Cravings' },
  { name: 'Cafe', emoji: '☕', color: '#F3E5F5', desc: 'Coffee & Snacks' },
  { name: 'Healthy', emoji: '🥗', color: '#E8F5E9', desc: 'Fresh Salads' },
  { name: 'Street Food', emoji: '🌮', color: '#FFF8E1', desc: 'Chaat & Pav Bhaji' },
];

const trendingSearches = ['Chicken Biryani', 'Momo', 'Pizza', 'Paneer Tikka', 'Burger', 'Coffee'];

let globalNavLock = false;
const safelyNavigateToRestaurant = (router: any, id: string | number) => {
  if (globalNavLock) return;
  globalNavLock = true;
  router.push(`/restaurant/${id}` as any);
  setTimeout(() => { globalNavLock = false; }, 800);
};

export default function SearchScreen() {
  const { query: initialQuery } = useLocalSearchParams();
  const [searchQuery, setSearchQuery] = useState(typeof initialQuery === 'string' ? initialQuery : "");
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (initialQuery) {
        setSearchQuery(initialQuery as string);
    }
  }, [initialQuery]);

  const [isReady, setIsReady] = useState(false);
  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => setIsReady(true));
    return () => task.cancel();
  }, []);

  // Search logic for dishes + restaurants
  const allDishes = restaurants.flatMap(r => {
    const menu = menuItems[r.id];
    if (!menu) return [];
    return Object.values(menu).flat().map((dish: any) => ({
      ...dish,
      restaurantId: r.id,
      restaurantName: r.name,
      restaurantRating: r.rating,
      restaurantDelivery: r.deliveryTime,
    }));
  });

  const filteredRestaurants = searchQuery.length > 0
    ? restaurants.filter(r =>
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.cuisines.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : [];

  const filteredDishes = searchQuery.length > 0
    ? allDishes.filter(d =>
        d.name.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 10)
    : [];

  const handleCategoryPress = (name: string) => {
    triggerHaptic('selection');
    setSearchQuery(name);
  };

  const clearSearch = () => {
    triggerHaptic('light');
    setSearchQuery('');
    inputRef.current?.focus();
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF', paddingTop: insets.top }}>
      {/* 🚀 Refined Header with Back Button */}
      <View style={{
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: 16, paddingVertical: 12,
        gap: 12, borderBottomWidth: 1, borderBottomColor: '#F2F2F2'
      }}>
        <TouchableOpacity
          onPress={() => {
            triggerHaptic('light');
            if (searchQuery.length > 0) {
              setSearchQuery('');
            } else {
              router.back();
            }
          }}
          style={{
            width: 40, height: 40, borderRadius: 12,
            backgroundColor: '#F7F7F7', alignItems: 'center', justifyContent: 'center'
          }}
        >
          <ArrowLeft size={18} color="#1C1C2E" strokeWidth={2.5} />
        </TouchableOpacity>

        <View style={{
          flex: 1, flexDirection: 'row', alignItems: 'center',
          backgroundColor: '#F5F5F7', borderRadius: 16, height: 46,
          paddingHorizontal: 14,
        }}>
          <SearchIcon size={18} color="#999999" strokeWidth={2.5} />
          <TextInput
            ref={inputRef}
            placeholder="Search for restaurants or dishes..."
            placeholderTextColor="#999999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus={true}
            style={{
              flex: 1, fontSize: 14, fontWeight: '600',
              color: '#1C1C2E', marginLeft: 10, paddingVertical: 0
            }}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={clearSearch} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <View style={{ backgroundColor: '#CCC', borderRadius: 100, padding: 2 }}>
                <X size={10} color="#FFF" strokeWidth={3} />
              </View>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {!isReady ? (
        <SearchSkeleton />
      ) : searchQuery.length === 0 ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

          {/* 🔥 Trending Grid (Bubbles) */}
          <View style={{ paddingHorizontal: 16, paddingTop: 20 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <TrendingUp size={16} color="#E8500A" strokeWidth={3} />
              <Text style={{ fontSize: 16, fontWeight: '800', color: '#1C1C2E' }}>Trending Search</Text>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {trendingSearches.map((term, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => { triggerHaptic('light'); setSearchQuery(term); }}
                  activeOpacity={0.7}
                  style={{
                    backgroundColor: '#FFFFFF', borderRadius: 100,
                    paddingHorizontal: 14, paddingVertical: 8,
                    borderWidth: 1, borderColor: '#F0F0F0',
                    flexDirection: 'row', alignItems: 'center', gap: 6,
                    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
                  }}
                >
                  <SearchIcon size={10} color="#E8500A" strokeWidth={3} />
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#1C1C2E' }}>{term}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* 🍽️ Browse by Category (2-Column Grid) */}
          <View style={{ paddingHorizontal: 16, paddingTop: 30 }}>
            <Text style={{ fontSize: 16, fontWeight: '800', color: '#1C1C2E', marginBottom: 16 }}>Browse Categories</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {searchCategories.map((cat, i) => {
                const restaurantCount = restaurants.filter(r =>
                  r.cuisines.some(c => c.toLowerCase().includes(cat.name.toLowerCase()))
                ).length;

                return (
                  <TouchableOpacity
                    key={i}
                    onPress={() => handleCategoryPress(cat.name)}
                    activeOpacity={0.8}
                    style={{
                      width: (SCREEN_WIDTH - 32 - 12) / 2,
                      backgroundColor: cat.color,
                      borderRadius: 20, padding: 16,
                      flexDirection: 'row', alignItems: 'center', gap: 12,
                      borderWidth: 1, borderColor: 'rgba(0,0,0,0.02)'
                    }}
                  >
                    <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, elevation: 1 }}>
                        <Text style={{ fontSize: 24 }}>{cat.emoji}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text numberOfLines={1} style={{ fontSize: 14, fontWeight: '800', color: '#1C1C2E' }}>{cat.name}</Text>
                        <Text style={{ fontSize: 10, fontWeight: '600', color: 'rgba(0,0,0,0.5)', marginTop: 2 }}>{restaurantCount} Places</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* 🌟 Top Rated Recommendation */}
          <View style={{ paddingHorizontal: 16, paddingTop: 30 }}>
            <Text style={{ fontSize: 16, fontWeight: '800', color: '#1C1C2E', marginBottom: 16 }}>Highest Rated Near You</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: CARD_GAP }}>
              {restaurants
                .sort((a, b) => b.rating - a.rating)
                .slice(0, 4)
                .map((res) => (
                  <RestaurantCard
                    key={res.id}
                    name={res.name}
                    logo={res.logo}
                    bannerImage={res.bannerImage}
                    rating={res.rating}
                    deliveryTime={res.deliveryTime}
                    price={res.price}
                    cuisines={res.cuisines}
                    onClick={() => safelyNavigateToRestaurant(router, res.id)}
                    compact={true}
                    cardWidth={CARD_WIDTH}
                  />
                ))}
            </View>
          </View>

        </ScrollView>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* 🍲 Matching Dishes */}
          {filteredDishes.length > 0 && (
            <View style={{ paddingHorizontal: 16, paddingTop: 20 }}>
              <Text style={{ fontSize: 12, fontWeight: '800', color: '#888888', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 14 }}>
                Found Dishes
              </Text>
              {filteredDishes.map((dish: any) => (
                <TouchableOpacity
                  key={`dish-${dish.id}`}
                  onPress={() => { triggerHaptic('light'); safelyNavigateToRestaurant(router, dish.restaurantId); }}
                  activeOpacity={0.7}
                  style={{
                    flexDirection: 'row', alignItems: 'center',
                    paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F5F5F5',
                    backgroundColor: '#FFFFFF', borderRadius: 12,
                  }}
                >
                  {/* Veg/Non-veg Dot */}
                  <View style={{
                    width: 14, height: 14, borderWidth: 1.5,
                    borderColor: dish.isVeg ? '#2E7D32' : '#C62828',
                    borderRadius: 3, alignItems: 'center', justifyContent: 'center', marginRight: 12,
                  }}>
                    <View style={{ width: 7, height: 7, borderRadius: 100, backgroundColor: dish.isVeg ? '#2E7D32' : '#C62828' }} />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={{ fontSize: 15, fontWeight: '700', color: '#1C1C2E' }}>{dish.name}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                      <Text style={{ fontSize: 13, fontWeight: '700', color: '#E8500A' }}>₹{dish.price}</Text>
                      <Text style={{ fontSize: 13, fontWeight: '500', color: '#888888' }}>• {dish.restaurantName}</Text>
                    </View>
                  </View>

                  {dish.image ? (
                    <Image
                      source={typeof dish.image === 'string' ? { uri: dish.image } : dish.image}
                      style={{ width: 50, height: 50, borderRadius: 12, marginLeft: 12 }}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={{ width: 50, height: 50, borderRadius: 12, backgroundColor: '#F5F5F7', marginLeft: 12, alignItems: 'center', justifyContent: 'center' }}>
                         <SearchIcon size={16} color="#DDD" />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* 🏡 Matching Restaurants */}
          {filteredRestaurants.length > 0 && (
            <View style={{ paddingHorizontal: 16, paddingTop: 30 }}>
              <Text style={{ fontSize: 12, fontWeight: '800', color: '#888888', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 16 }}>
                Matching Restaurants
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: CARD_GAP }}>
                {filteredRestaurants.map((res) => (
                  <RestaurantCard
                    key={res.id}
                    name={res.name}
                    logo={res.logo}
                    bannerImage={res.bannerImage}
                    rating={res.rating}
                    deliveryTime={res.deliveryTime}
                    price={res.price}
                    cuisines={res.cuisines}
                    onClick={() => safelyNavigateToRestaurant(router, res.id)}
                    compact={true}
                    cardWidth={CARD_WIDTH}
                  />
                ))}
              </View>
            </View>
          )}

          {/* 💨 Empty State */}
          {filteredRestaurants.length === 0 && filteredDishes.length === 0 && (
            <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 100 }}>
              <View style={{ backgroundColor: '#F5F5F7', width: 100, height: 100, borderRadius: 100, alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                 <SearchIcon size={40} color="#CCC" />
              </View>
              <Text style={{ fontSize: 18, fontWeight: '800', color: '#1C1C2E', marginBottom: 6 }}>Oops! No results found</Text>
              <Text style={{ fontSize: 14, fontWeight: '500', color: '#888888', textAlign: 'center', width: '70%', lineHeight: 20 }}>We couldn't find any restaurants or dishes matching your search.</Text>
            </View>
          )}

        </ScrollView>
      )}
    </View>
  );
}
