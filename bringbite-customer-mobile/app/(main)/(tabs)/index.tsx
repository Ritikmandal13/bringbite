import React, { useRef, useState, useEffect } from "react";
import { View, ScrollView, Text, TouchableOpacity, Dimensions, FlatList, Image, ImageBackground, Animated as RNAnimated, StyleSheet, InteractionManager } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useIsFocused } from "@react-navigation/native";
import { RefreshCw, Check, Clock, Star, Plus } from "lucide-react-native";
import { Hero } from "~/src/features/home/components/Hero";
import { RestaurantCard } from "~/src/features/restaurants/components/Cards";
import { OrderAgainCard } from "~/src/features/home/components/OrderAgainCard";
import { TiffinPlansBanner } from "~/src/features/home/components/TiffinPlansBanner";
import { CuisineSectionRow } from "~/src/features/home/components/CuisineSectionRow";
import { restaurants, pastOrders, menuItems } from "~/src/data/mockData";
import triggerHaptic from "~/src/utils/haptics";
import { useDispatch, useSelector } from "react-redux";
import { setIsScrollingDown, addToCart } from "~/src/store/slices/cartSlice";
import { SkeletonBox, HomeScreenSkeleton } from "~/src/components/common/SkeletonLoader";


const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_GAP = 12;
const HORIZONTAL_PAD = 16;
const CARD_WIDTH = (SCREEN_WIDTH - HORIZONTAL_PAD * 2 - CARD_GAP) / 2;

// === Cuisine Sections Config ===
const cuisineSections = [
  { title: 'Best Biryani Near You', tags: ['Biryani'] },
  { title: 'Burgers & Fast Food', tags: ['Burgers', 'Fast Food'] },
  { title: 'Healthy Picks', tags: ['Healthy', 'Salads'] },
  { title: 'Pizza Places', tags: ['Pizza', 'Italian'] },
  { title: 'Cafes & Desserts', tags: ['Cafe', 'Desserts', 'Beverages'] },
];

// === Safe Navigation Helper (prevents double-tap bugs) ===
let globalNavLock = false;
const safelyNavigateToRestaurant = (router: any, id: string | number) => {
  if (globalNavLock) return;
  globalNavLock = true;
  // Use a small timeout to allow Touchable opacity/ripple effect to render on UI thread 
  // before JS thread is blocked by heavy screen mount operations
  setTimeout(() => {
    router.push(`/restaurant/${id}` as any);
  }, 50);
  setTimeout(() => { globalNavLock = false; }, 800);
};

// === Main Home Screen ===
export default function HomeScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const dispatch = useDispatch();
  const cart = useSelector((state: any) => state.cart);
  const hasPastOrders = pastOrders && pastOrders.length > 0;
  const insets = useSafeAreaInsets();
  const [selectedCuisine, setSelectedCuisine] = useState<string | null>(null);

  const [isReady, setIsReady] = useState(false);
  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      setIsReady(true);
    });
    return () => task.cancel();
  }, []);
  
  const handleAddToCart = (dish: any, resId: any, resName: any) => {
      triggerHaptic('success');
      dispatch(addToCart({ 
          item: { ...dish, qty: 1, restaurantId: resId, restaurantName: resName }, 
          restaurantId: resId, 
          restaurantName: resName 
      }));
  };




  const lastScrollY = useRef(0);
  const isScrollingDownState = useRef(false);

  const [isScrolledPastHero, setIsScrolledPastHero] = useState(false);
  const isScrolledPastHeroRef = useRef(false);

  useEffect(() => {
    if (!isFocused) {
        isScrollingDownState.current = false;
        dispatch(setIsScrollingDown(false));
    }
  }, [isFocused]);

  const handleScroll = (event) => {
    const currentOffset = event.nativeEvent.contentOffset.y;
    
    // Status Bar Background logic
    const pastHero = currentOffset > 15;
    if (pastHero !== isScrolledPastHeroRef.current) {
        isScrolledPastHeroRef.current = pastHero;
        setIsScrolledPastHero(pastHero);
    }

    const direction = currentOffset > lastScrollY.current ? "down" : "up";
    const isDown = direction === "down" && currentOffset > 50;

    if (isDown !== isScrollingDownState.current) {
        isScrollingDownState.current = isDown;
        dispatch(setIsScrollingDown(isDown));
    }
    lastScrollY.current = currentOffset;
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#FAF9F7' }}>
      <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
        {isFocused && (
          <StatusBar 
            style={isScrolledPastHero ? "dark" : "light"} 
            backgroundColor="transparent" 
            translucent={true} 
          />
        )}
        
        {/* Solid Background Block for Status Bar when scrolling down */}
        {isFocused && (
           <View style={{ 
               position: 'absolute', top: 0, left: 0, right: 0, 
               height: insets?.top || 0, backgroundColor: '#FFFFFF', zIndex: 50,
               opacity: isScrolledPastHero ? 1 : 0
           }} />
        )}

        {!isReady ? (
          <HomeScreenSkeleton />
        ) : (
          <ScrollView 
          showsVerticalScrollIndicator={false}
          style={{ backgroundColor: '#FAF9F7' }}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
        <Hero section="top" />
        <Hero section="search" />
        <Hero section="bottom" onCategorySelect={(name) => setSelectedCuisine(name)} />

        {/* ========== SECTION 1 — ORDER AGAIN ========== */}
        {hasPastOrders && (
          <View style={{ marginBottom: 28, marginTop: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 16 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ width: 3, height: 14, backgroundColor: '#E8500A', borderRadius: 2, marginRight: 8 }} />
                <Text style={{ fontSize: 18, fontWeight: '800', color: '#1C1C2E' }}>Order it again</Text>
              </View>
            </View>
            <FlatList
              data={pastOrders}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16 }}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => (
                <OrderAgainCard 
                  item={item} 
                  onReorder={(order) => {
                    handleAddToCart(order, order.restaurantId, order.restaurantName);
                  }} 
                />
              )}
            />
          </View>
        )}

        {/* Filtered Restaurants by Category */}
        {selectedCuisine && (() => {
          const filtered = restaurants.filter(r =>
            r.cuisines.some(c => c.toLowerCase().includes(selectedCuisine.toLowerCase()))
          );
          if (filtered.length === 0) return (
            <View style={{ paddingHorizontal: 16, paddingVertical: 24, backgroundColor: '#FFFFFF' }}>
              <Text style={{ fontSize: 15, color: '#888888', textAlign: 'center' }}>No restaurants found for "{selectedCuisine}"</Text>
            </View>
          );
          return (
            <View style={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 16, backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, paddingTop: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ width: 3, height: 14, backgroundColor: '#E8500A', borderRadius: 2, marginRight: 8 }} />
                  <View>
                    <Text style={{ color: '#E8500A', fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' }}>{selectedCuisine}</Text>
                    <Text style={{ color: '#1C1C2E', fontSize: 20, fontWeight: '800' }}>{filtered.length} Restaurant{filtered.length !== 1 ? 's' : ''}</Text>
                  </View>
                </View>
                <TouchableOpacity activeOpacity={0.7} onPress={() => { triggerHaptic('light'); setSelectedCuisine(null); }}>
                  <Text style={{ color: '#E8500A', fontSize: 13, fontWeight: '600' }}>Clear ✕</Text>
                </TouchableOpacity>
              </View>
              
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: CARD_GAP }}>
                {filtered.map((res, idx) => (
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
          );
        })()}

        {/* Popular Restaurants — Grid */}
        <View style={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 16, backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, paddingTop: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ width: 3, height: 14, backgroundColor: '#E8500A', borderRadius: 2, marginRight: 8 }} />
              <View>
                <Text style={{ color: '#E8500A', fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' }}>Top Rated</Text>
                <Text style={{ color: '#1C1C2E', fontSize: 22, fontWeight: '800' }}>Popular Restaurants</Text>
              </View>
            </View>
            <TouchableOpacity activeOpacity={0.7} onPress={() => triggerHaptic('light')}>
              <Text style={{ color: '#E8500A', fontSize: 13, fontWeight: '600' }}>See All →</Text>
            </TouchableOpacity>
          </View>
          
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: CARD_GAP }}>
            {restaurants.slice(0, 6).map((res, idx) => (
              <RestaurantCard 
                key={res.id}
                name={res.name}
                logo={res.logo}
                bannerImage={res.bannerImage}
                rating={res.rating}
                deliveryTime={res.deliveryTime}
                price={res.price}
                cuisines={res.cuisines}
                promoted={idx === 0 || idx === 3}
                onClick={() => safelyNavigateToRestaurant(router, res.id)}
                compact={true}
                cardWidth={CARD_WIDTH}
              />
            ))}
          </View>
        </View>

        {/* ========== CUISINE SECTIONS ========== */}
        {cuisineSections.map((section, idx) => (
          <CuisineSectionRow 
            key={idx}
            title={section.title}
            tags={section.tags}
            restaurants={restaurants}
            router={router}
            onRestaurantClick={(id) => safelyNavigateToRestaurant(router, id)}
          />
        ))}



        {/* ========== SECTION 2 — TIFFIN PLANS BANNER ========== */}
        <View style={{ backgroundColor: '#FFFFFF', paddingTop: 0 }}>
          <TiffinPlansBanner onPress={() => {
              router.push('/tiffin');
          }} />
        </View>

        {/* ========== SECTION 3 — ALL RESTAURANTS VERTICAL FEED ========== */}
        <View style={{ backgroundColor: '#FFFFFF', paddingHorizontal: 16, paddingBottom: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16, paddingTop: 16 }}>
            <View style={{ width: 3, height: 14, backgroundColor: '#E8500A', borderRadius: 2, marginRight: 8 }} />
            <Text style={{ fontSize: 18, fontWeight: '800', color: '#1C1C2E' }}>All Restaurants</Text>
          </View>
          
          <View style={{ flexDirection: 'column' }}>
            {restaurants.map((item) => (
              <View key={item.id} style={{ marginBottom: 28 }}>
                <RestaurantCard 
                  name={item.name}
                  logo={item.logo}
                  bannerImage={item.bannerImage}
                  rating={item.rating}
                  deliveryTime={item.deliveryTime}
                  price={item.price}
                  cuisines={item.cuisines}
                  onClick={() => safelyNavigateToRestaurant(router, item.id)}
                  compact={false} // Full width card!
                  cardWidth={0} // Appease TS interface
                />

                {/* Horizontal Menu Items Preview */}
                {menuItems[item.id] && (
                  <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false} 
                    style={{ marginTop: -8 }} 
                    contentContainerStyle={{ paddingHorizontal: 4, gap: 12, paddingBottom: 4 }}
                  >
                    {(Object.values(menuItems[item.id]).flat() as any[]).slice(0, 4).map((dish) => (
                      <TouchableOpacity 
                        key={dish.id} 
                        activeOpacity={0.9}
                        onPress={() => safelyNavigateToRestaurant(router, item.id)}
                        style={{ 
                          width: 140, 
                          backgroundColor: '#FFFFFF', 
                          borderRadius: 16, 
                          borderWidth: 1, 
                          borderColor: '#EEEEEE', 
                          overflow: 'hidden',
                          shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2
                        }}
                      >
                         <View style={{ position: 'relative' }}>
                            <Image 
                              source={{ uri: dish.image || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&h=200&fit=crop' }} 
                              style={{ width: '100%', height: 90 }} 
                              resizeMode="cover"
                            />
                            <TouchableOpacity 
                               activeOpacity={0.8} 
                               onPress={() => handleAddToCart(dish, item.id, item.name)}
                               style={{ position: 'absolute', bottom: -12, right: 10, backgroundColor: '#FFFFFF', borderRadius: 100, width: 26, height: 26, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 4, borderWidth: 1, borderColor: '#EEEEEE' }}
                            >
                                <Plus size={14} color="#E8500A" strokeWidth={3} />
                            </TouchableOpacity>
                         </View>
                         <View style={{ padding: 10, paddingTop: 14 }}>
                            <Text numberOfLines={1} style={{ fontSize: 13, fontWeight: '800', color: '#1C1C2E' }}>{dish.name}</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
                              <Text style={{ fontSize: 13, fontWeight: '800', color: '#E8500A' }}>₹{dish.price}</Text>
                              {dish.isVeg !== undefined && (
                                <View style={{ width: 12, height: 12, borderWidth: 1, borderColor: dish.isVeg ? '#2E7D32' : '#C62828', borderRadius: 2, alignItems: 'center', justifyContent: 'center' }}>
                                  <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: dish.isVeg ? '#2E7D32' : '#C62828' }} />
                                </View>
                              )}
                            </View>
                         </View>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Extra Bottom Spacing for Tab Bar visibility */}
        <View style={{ height: 120, backgroundColor: '#FFFFFF' }} />
      </ScrollView>
      )}
      </SafeAreaView>
    </View>
  );
}
