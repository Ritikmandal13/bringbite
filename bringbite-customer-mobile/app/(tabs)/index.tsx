import React, { useRef, useState, useEffect } from "react";
import { View, ScrollView, Text, TouchableOpacity, Dimensions, FlatList, Image, ImageBackground, Animated as RNAnimated, StyleSheet, InteractionManager } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useIsFocused } from "@react-navigation/native";
import { RefreshCw, Check, Clock, Star, Plus } from "lucide-react-native";
import { Hero } from "../../src/components/Hero";
import { RestaurantCard } from "../../src/components/Cards";
import { restaurants, pastOrders, menuItems } from "../../src/data/mockData";
import triggerHaptic from "../../src/utils/haptics";
import { useDispatch, useSelector } from "react-redux";
import { setIsScrollingDown, addToCart } from "../../src/store/slices/cartSlice";
import { SkeletonBox, HomeScreenSkeleton } from "../../src/components/SkeletonLoader";


const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_GAP = 12;
const HORIZONTAL_PAD = 16;
const CARD_WIDTH = (SCREEN_WIDTH - HORIZONTAL_PAD * 2 - CARD_GAP) / 2;
const CUISINE_CARD_WIDTH = 170;

// === Cuisine Sections Config ===
const cuisineSections = [
  { title: 'Best Biryani Near You', tags: ['Biryani'] },
  { title: 'Burgers & Fast Food', tags: ['Burgers', 'Fast Food'] },
  { title: 'Healthy Picks', tags: ['Healthy', 'Salads'] },
  { title: 'Pizza Places', tags: ['Pizza', 'Italia
    
    n'] },
  { title: 'Cafes & Desserts', tags: ['Cafe', 'Desserts', 'Beverages'] },
];

// === Shimmer Skeleton ===
const ShimmerPlaceholder = ({ width, height, borderRadius = 0, style }) => {
  return <SkeletonBox width={width} height={height} borderRadius={borderRadius} style={style} />;
};

// === Order Again Card ===
const OrderAgainCard = ({ item, onReorder }) => {
  const scaleAnim = useRef(new RNAnimated.Value(1)).current;
  const [reordered, setReordered] = useState(false);
  const [imgError, setImgError] = useState(false);

  const onPressIn = () => RNAnimated.timing(scaleAnim, { toValue: 0.97, duration: 150, useNativeDriver: true }).start();
  const onPressOut = () => RNAnimated.timing(scaleAnim, { toValue: 1, duration: 150, useNativeDriver: true }).start();

  const handleReorder = () => {
    setReordered(true);
    if (onReorder) onReorder(item);
    setTimeout(() => setReordered(false), 1500);
  };

  return (
    <RNAnimated.View style={{ width: 150, marginRight: 12, transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity activeOpacity={1} onPressIn={onPressIn} onPressOut={onPressOut}>
        <View style={{
          borderRadius: 16, backgroundColor: '#FFF', overflow: 'hidden',
          shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 3,
        }}>
          {/* Image */}
          {imgError ? (
            <ShimmerPlaceholder width={150} height={100} borderRadius={0} style={{}} />
          ) : (
            <Image
              source={typeof item.image === 'string' ? { uri: item.image } : item.image}
              style={{ width: 150, height: 100 }}
              resizeMode="cover"
              onError={() => setImgError(true)}
            />
          )}
          {/* Body */}
          <View style={{ padding: 10 }}>
            <Text numberOfLines={1} style={{ fontSize: 13, fontWeight: '700', color: '#1C1C2E' }}>{item.itemName}</Text>
            <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: '500', color: '#888888', marginTop: 2 }}>{item.restaurantName}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: '#1C1C2E' }}>₹{item.price}</Text>
              <TouchableOpacity
                onPress={handleReorder}
                activeOpacity={0.8}
                style={{
                  width: 28, height: 28, borderRadius: 100,
                  backgroundColor: reordered ? '#16A34A' : '#E8500A',
                  alignItems: 'center', justifyContent: 'center',
                }}
              >
                {reordered ? <Check size={14} color="#FFF" strokeWidth={3} /> : <RefreshCw size={14} color="#FFF" strokeWidth={2.5} />}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </RNAnimated.View>
  );
};

// === Steam Wisp Component ===
const SteamWisp = ({ delay = 0, rotate = '0deg', style }) => {
  const steamAnim = useRef(new RNAnimated.Value(0)).current;
  useEffect(() => {
    const animation = RNAnimated.loop(
      RNAnimated.sequence([
        RNAnimated.timing(steamAnim, { toValue: -4, duration: 750, useNativeDriver: true }),
        RNAnimated.timing(steamAnim, { toValue: 0, duration: 750, useNativeDriver: true }),
      ])
    );
    const timeout = setTimeout(() => animation.start(), delay);
    return () => { clearTimeout(timeout); animation.stop(); };
  }, []);

  return (
    <RNAnimated.View style={[{
      width: 2, height: 10, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.5)',
      transform: [{ translateY: steamAnim }, { rotate }],
    }, style]} />
  );
};

// === Redesigned Tiffin Illustration ===
const TiffinIllustration = () => (
  <View style={{ 
    width: 90, height: 120, alignItems: 'center', justifyContent: 'center', 
    transform: [{ rotate: '-5deg' }], overflow: 'visible' 
  }}>
    {/* Steam wisps using animated components */}
    <View style={{ flexDirection: 'row', gap: 6, position: 'absolute', top: 5, zIndex: 2 }}>
      <SteamWisp delay={0} rotate="-10deg" style={{}} />
      <SteamWisp delay={300} rotate="0deg" style={{}} />
      <SteamWisp delay={600} rotate="10deg" style={{}} />
    </View>

    {/* Stack of Containers absolute stacking with overlaps items sets flaws setups trigger flawlessly structures */}
    <View style={{ alignItems: 'center', position: 'relative', marginTop: 25 }}>
      {/* Lid Nub on top */}
      <View style={{ width: 20, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.95)', marginBottom: -2, zIndex: 6 }} />
      {/* Lid */}
      <View style={{ width: 72, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.95)', marginBottom: -1, zIndex: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 }} />

      {/* Top container */}
      <View style={{ width: 68, height: 22, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.90)', marginBottom: -3, zIndex: 4, justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ width: '80%', height: 1, backgroundColor: 'rgba(200,200,200,0.4)' }} />
      </View>

      {/* Middle container */}
      <View style={{ width: 74, height: 22, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.75)', marginBottom: -3, zIndex: 3, justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ width: '80%', height: 1, backgroundColor: 'rgba(200,200,200,0.4)' }} />
      </View>

      {/* Bottom container */}
      <View style={{ 
        width: 80, height: 22, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.85)', zIndex: 2, justifyContent: 'center', alignItems: 'center',
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 3,
      }}>
        <View style={{ width: '80%', height: 1, backgroundColor: 'rgba(200,200,200,0.4)' }} />
      </View>
    </View>
  </View>
);

// === Redesigned Tiffin Banner ===
const TiffinPlansBanner = ({ onPress }) => {
  const scaleAnim = useRef(new RNAnimated.Value(1)).current;
  const onPressIn = () => RNAnimated.timing(scaleAnim, { toValue: 0.97, duration: 180, useNativeDriver: true }).start();
  const onPressOut = () => RNAnimated.timing(scaleAnim, { toValue: 1, duration: 180, useNativeDriver: true }).start();

  return (
    <RNAnimated.View style={{ marginHorizontal: 16, marginTop: 4, marginBottom: 24, transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity activeOpacity={1} onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut} style={{ shadowColor: '#E8500A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 24, elevation: 8 }}>
        <LinearGradient
          colors={['#E8500A', '#C94200', '#FF6D3A']}
          locations={[0, 0.4, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 24, height: 220, overflow: 'hidden', flexDirection: 'row', position: 'relative' }}
        >
          {/* Subtle real texture layer sitting behind graphics with low opacities flawlessly template triggers */}

          <LinearGradient colors={['rgba(201, 66, 0, 0.4)', 'rgba(0,0,0,0)']} style={StyleSheet.absoluteFillObject} />

          {/* Decorative Circles Backdrops elements with larger sizes */}
          <View style={{ position: 'absolute', top: -50, right: -50, width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.08)' }} />
          <View style={{ position: 'absolute', bottom: -50, left: -40, width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.06)' }} />
          <View style={{ position: 'absolute', top: 70, right: 140, width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.09)' }} />

          {/* Left Content */}
          <View style={{ flex: 1, paddingLeft: 20, justifyContent: 'center' }}>
            {/* Top Pill badge limits */}
            <View style={{
              backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 100,
              paddingHorizontal: 12, paddingVertical: 4, alignSelf: 'flex-start',
              flexDirection: 'row', alignItems: 'center', gap: 4
            }}>
              <Text style={{ fontSize: 10 }}>🍱</Text>
              <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800', letterSpacing: 1 }}>SUBSCRIPTION PLANS</Text>
            </View>

            {/* Headlines set style text overlays flawless setups template trigger securely perfectly flawlessly */}
            <View style={{ marginTop: 12 }}>
              <Text style={{ color: '#FFFFFF', fontSize: 26, fontWeight: '900', lineHeight: 28, textShadowColor: 'rgba(0,0,0,0.2)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 }}>Daily Tiffin,</Text>
              <Text style={{ color: '#FFFFFF', fontSize: 26, fontWeight: '900', lineHeight: 28, textShadowColor: 'rgba(0,0,0,0.2)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 }}>Delivered Fresh</Text>
            </View>

            {/* Subtext triggers layout flaws sets triggered flawlessly properly securely sets templates avoiding clutter */}
            <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '600', marginTop: 10 }}>
              Starting ₹49/meal  •  Cancel anytime
            </Text>

            {/* CTA sets flawless triggers properly secure flaws layouts offsets accurately thresholds */}
            <View style={{
              backgroundColor: '#FFFFFF', borderRadius: 100, height: 40,
              paddingHorizontal: 20, alignSelf: 'flex-start', marginTop: 16,
              justifyContent: 'center', alignItems: 'center',
              shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 2
            }}>
              <Text style={{ color: '#E8500A', fontSize: 14, fontWeight: '900' }}>Explore Plans →</Text>
            </View>
          </View>

          {/* Right Illustration absolute sitting flaws layout sets flawlessly setups trigger flaws thresholds correctly */}
          <View style={{ position: 'absolute', right: 16, top: 0, bottom: 0, justifyContent: 'center', transform: [{ scale: 1.15 }] }}>
            <View style={{ marginBottom: 0 }}>
              <TiffinIllustration />
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </RNAnimated.View>
  );
};

// === Safe Navigation Helper (prevents double-tap bugs) ===
let globalNavLock = false;
const safelyNavigateToRestaurant = (router: any, id: string | number) => {
  if (globalNavLock) return;
  globalNavLock = true;
  try {
    // Use a small timeout to allow Touchable opacity/ripple effect to render on UI thread 
    // before JS thread is blocked by heavy screen mount operations
    setTimeout(() => {
      try {
        router.push(`/restaurant/${id}` as any);
      } catch (error) {
        console.error('Navigation error:', error);
        globalNavLock = false;
      }
    }, 50);
    setTimeout(() => { globalNavLock = false; }, 800);
  } catch (error) {
    console.error('Navigation setup error:', error);
    globalNavLock = false;
  }
};

// === Cuisine Section Horizontal Row ===
const CuisineSectionRow = ({ title, restaurants: allRestaurants, tags, router }) => {
  const filtered = allRestaurants.filter(r =>
    r.cuisines.some(c => tags.some(t => c.toLowerCase().includes(t.toLowerCase())))
  );
  if (filtered.length === 0) return null;

  return (
    <View style={{ marginTop: 28 }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 12 }}>
        <Text style={{ fontSize: 17, fontWeight: '800', color: '#1C1C2E' }}>
          {title}
        </Text>
        <TouchableOpacity activeOpacity={0.7} onPress={() => triggerHaptic('light')}>
          <Text style={{ color: '#E8500A', fontSize: 13, fontWeight: '600' }}>See All →</Text>
        </TouchableOpacity>
      </View>

      {/* Horizontal List */}
      <FlatList
        data={filtered}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        keyExtractor={(item) => String(item.id)}
        ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
        renderItem={({ item }) => (
          <RestaurantCard
            name={item.name}
            logo={item.logo}
            bannerImage={item.bannerImage}
            rating={item.rating}
            deliveryTime={item.deliveryTime}
            price={item.price}
            cuisines={item.cuisines}
            onClick={() => safelyNavigateToRestaurant(router, item.id)}
            compact={true}
            cardWidth={CUISINE_CARD_WIDTH}
          />
        )}
      />
    </View>
  );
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
               height: insets.top, backgroundColor: '#FFFFFF', zIndex: 50,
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



        {/* ========== SECTION 2 — TIFFIN PLANS BANNER ========== */}
        <View style={{ backgroundColor: '#FFFFFF', paddingTop: 0 }}>
          <TiffinPlansBanner onPress={() => {
            setTimeout(() => {
              router.push('/tiffin');
            }, 50);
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
