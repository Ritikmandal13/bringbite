import React, { useRef, useState, useEffect, useMemo, useCallback } from "react";
import { View, ScrollView, Text, TouchableOpacity, Dimensions, FlatList, Image, ImageBackground, Animated as RNAnimated, StyleSheet } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useIsFocused } from "@react-navigation/native";
import { Plus, ArrowLeft } from "lucide-react-native";
import { Hero } from "~/src/features/home/components/Hero";
import { RestaurantCard } from "~/src/features/restaurants/components/Cards";
import { TiffinPlansBanner } from "~/src/features/home/components/TiffinPlansBanner";
import { CustomizationModal } from "~/src/features/restaurants/components/CustomizationModal";
import { menuItems } from "~/src/data/mockData";
import triggerHaptic from "~/src/utils/haptics";
import { useDispatch, useSelector } from "react-redux";
import { setIsScrollingDown, addToCart } from "~/src/store/slices/cartSlice";
import { fetchRestaurants } from "~/src/store/slices/restaurantSlice";

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_GAP = 12;
const HORIZONTAL_PAD = 16;
const CARD_WIDTH = (SCREEN_WIDTH - HORIZONTAL_PAD * 2 - CARD_GAP) / 2;

// === Safe Navigation Helper (prevents double-tap bugs) ===
let globalNavLock = false;
const safelyNavigateToRestaurant = (router: any, id: string | number) => {
  if (globalNavLock) return;
  globalNavLock = true;
  triggerHaptic('light');
  router.push(`/restaurant/${id}` as any);
  setTimeout(() => { globalNavLock = false; }, 250);
};

// Generate default customizations for items that don't have any
const getDefaultCustomizations = (item: any) => {
  const customizations: any[] = [];
  customizations.push({
    groupName: "Spice Level",
    type: "radio",
    required: false,
    options: [
      { name: "Mild", price: 0 },
      { name: "Medium", price: 0 },
      { name: "Spicy", price: 0 },
      { name: "Extra Spicy", price: 0 },
    ]
  });
  if (item.price >= 150) {
    customizations.push({
      groupName: "Portion Size",
      type: "radio",
      required: false,
      options: [
        { name: "Regular", price: 0 },
        { name: "Large", price: Math.round(item.price * 0.4 / 10) * 10 },
      ]
    });
  }
  customizations.push({
    groupName: "Add Ons",
    type: "checkbox",
    required: false,
    options: [
      { name: "Extra Raita", price: 30 },
      { name: "Extra Salad", price: 20 },
      { name: "Papad (2 pcs)", price: 20 },
      ...(item.isVeg === false ? [{ name: "Extra Gravy", price: 40 }] : [{ name: "Extra Paneer", price: 60 }]),
    ]
  });
  return customizations;
};

// Separate component for the customization modal to prevent full home screen re-renders
const CustomizationManager = React.forwardRef((props: any, ref) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [customizingItem, setCustomizingItem] = useState<any>(null);
  const [customizingRestaurantId, setCustomizingRestaurantId] = useState<any>(null);
  const [customizingRestaurantName, setCustomizingRestaurantName] = useState<string>('');
  const [selections, setSelections] = useState<any>({});
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  React.useImperativeHandle(ref, () => ({
    open: (dish: any, resId: any, resName: string) => {
      const enrichedItem = {
        ...dish,
        isCustomizable: true,
        customizations: dish.customizations || getDefaultCustomizations(dish),
      };
      setCustomizingItem(enrichedItem);
      setCustomizingRestaurantId(resId);
      setCustomizingRestaurantName(resName);
      setSelections({});
      setIsAddingToCart(false);
    }
  }));

  const handleConfirm = () => {
    if (!customizingItem) return;
    setIsAddingToCart(true);
    
    let totalExtraPrice = 0;
    const notes: string[] = [];
    
    Object.entries(selections).forEach(([groupName, selectedValue]) => {
      const group = customizingItem.customizations?.find((g: any) => g.groupName === groupName);
      if (!group) return;

      if (Array.isArray(selectedValue)) {
        (selectedValue as string[]).forEach(optName => {
          const option = group.options.find((o: any) => o.name === optName);
          if (option) {
            totalExtraPrice += (option.price || 0);
            const priceTag = option.price ? ` (+₹${option.price})` : '';
            notes.push(`${optName}${priceTag}`);
          }
        });
      } else if (selectedValue) {
        const option = group.options.find((o: any) => o.name === selectedValue);
        if (option) {
          totalExtraPrice += (option.price || 0);
          const priceTag = option.price ? ` (+₹${option.price})` : '';
          notes.push(`${selectedValue}${priceTag}`);
        }
      }
    });
    
    triggerHaptic('success');
    dispatch(addToCart({
      item: { 
        ...customizingItem, 
        price: (customizingItem.price || 0) + totalExtraPrice,
        note: notes.join(', '),
        qty: 1,
        restaurantId: customizingRestaurantId,
        restaurantName: customizingRestaurantName,
      },
      restaurantId: customizingRestaurantId,
      restaurantName: customizingRestaurantName,
    }));
    
    const navId = customizingRestaurantId;
    setCustomizingItem(null);
    
    setTimeout(() => {
      safelyNavigateToRestaurant(router, navId);
      setIsAddingToCart(false);
    }, 50);
  };

  return (
    <CustomizationModal 
      item={customizingItem}
      onClose={() => setCustomizingItem(null)}
      onAdd={handleConfirm}
      selections={selections}
      setSelections={setSelections}
    />
  );
});

// The actual Home Screen UI content
const HomeScreenContent = React.memo(({ onMenuItemAdd }: any) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const isFocused = useIsFocused();
  const insets = useSafeAreaInsets();
  
  const [selectedCuisine, setSelectedCuisine] = useState<string | null>(null);
  const [activeFilters, setActiveFilters] = useState<any>(null);
  const [isScrolledPastHero, setIsScrolledPastHero] = useState(false);
  
  const { restaurants, loading: restaurantsLoading } = useSelector((state: any) => state.restaurant);

  useEffect(() => {
    dispatch(fetchRestaurants() as any);
  }, [dispatch]);
  
  const lastScrollY = useRef(0);
  const isScrollingDownState = useRef(false);
  const isScrolledPastHeroRef = useRef(false);

  // Helper to extract numeric price from "₹200 FOR ONE" format
  const extractPrice = (priceStr: string) => {
    const match = priceStr.match(/₹(\d+)/);
    return match ? parseInt(match[1]) : 0;
  };

  // Helper to extract min delivery time from "30-35" format
  const extractMinDelivery = (timeStr: string) => {
    const match = timeStr.match(/(\d+)/);
    return match ? parseInt(match[1]) : 0;
  };

  const applyFilters = useCallback((list: any[]) => {
    let result = [...list];
    if (activeFilters?.quickFilter) {
      const qf = activeFilters.quickFilter;
      if (qf === 'Under ₹200') result = result.filter(r => extractPrice(r.price) <= 200);
      else if (qf === 'Rating 4.0+') result = result.filter(r => r.rating >= 4.0);
      else if (qf === 'Fast Delivery') result = result.filter(r => extractMinDelivery(r.deliveryTime) <= 25);
      else if (qf === 'Pure Veg') result = result.filter(r => r.isPureVeg === true);
    }
    if (activeFilters?.priceRange) {
      const pr = activeFilters.priceRange;
      if (pr === 'under99') result = result.filter(r => extractPrice(r.price) <= 99);
      else if (pr === 'under199') result = result.filter(r => { const p = extractPrice(r.price); return p >= 100 && p <= 199; });
      else if (pr === 'under299') result = result.filter(r => { const p = extractPrice(r.price); return p >= 200 && p <= 299; });
      else if (pr === 'above299') result = result.filter(r => extractPrice(r.price) >= 300);
    }
    if (activeFilters?.deliveryTime) {
      const dt = activeFilters.deliveryTime;
      if (dt === 'fast') result = result.filter(r => extractMinDelivery(r.deliveryTime) < 20);
      else if (dt === 'medium') result = result.filter(r => { const t = extractMinDelivery(r.deliveryTime); return t >= 20 && t <= 30; });
      else if (dt === 'standard') result = result.filter(r => { const t = extractMinDelivery(r.deliveryTime); return t >= 30 && t <= 45; });
    }
    if (activeFilters?.vegFilter) {
      const vf = activeFilters.vegFilter;
      if (vf === 'pureVeg') result = result.filter(r => r.isPureVeg === true);
      else if (vf === 'nonVeg') result = result.filter(r => r.isPureVeg === false);
    }
    if (activeFilters?.cuisines?.length > 0) {
      const cuisines = activeFilters.cuisines;
      result = result.filter(r => r.cuisines.some(c => cuisines.some((fc: string) => c.toLowerCase().includes(fc.toLowerCase()))));
    }
    if (activeFilters?.sort) {
      const sortMode = activeFilters.sort;
      if (sortMode === 1) result.sort((a, b) => extractMinDelivery(a.deliveryTime) - extractMinDelivery(b.deliveryTime));
      else if (sortMode === 2) result.sort((a, b) => b.rating - a.rating);
      else if (sortMode === 3) result.sort((a, b) => extractPrice(a.price) - extractPrice(b.price));
      else if (sortMode === 4) result.sort((a, b) => extractPrice(b.price) - extractPrice(a.price));
    }
    return result;
  }, [activeFilters]);

  const filteredRestaurants = useMemo(() => applyFilters(restaurants || []), [applyFilters, restaurants]);

  useEffect(() => {
    if (!isFocused) {
        isScrollingDownState.current = false;
        dispatch(setIsScrollingDown(false));
    }
  }, [isFocused]);

  const handleScroll = (event) => {
    const currentOffset = event.nativeEvent.contentOffset.y;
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
    <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
      {isFocused && (
        <StatusBar 
          style={isScrolledPastHero ? "dark" : "light"} 
          backgroundColor="transparent" 
          translucent={true} 
        />
      )}
      
      {isFocused && (
         <View style={{ 
             position: 'absolute', top: 0, left: 0, right: 0, 
             height: insets?.top || 0, backgroundColor: '#FFFFFF', zIndex: 50,
             opacity: isScrolledPastHero ? 1 : 0
         }} />
      )}
      
      <ScrollView 
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: '#FAF9F7' }}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        <Hero section="top" />
        <Hero section="search" />
        <Hero section="bottom" onCategorySelect={setSelectedCuisine} onFiltersChange={setActiveFilters} />

        {/* Filtered Restaurants by Category */}
        {selectedCuisine && (() => {
          const filtered = restaurants.filter(r =>
            r.cuisines.some(c => c.toLowerCase().includes(selectedCuisine.toLowerCase()))
          );
          if (filtered.length === 0) return (
            <View style={{ paddingHorizontal: 16, paddingVertical: 24, backgroundColor: '#FFFFFF' }}>
              <Text style={{ fontSize: 15, color: '#888888', textAlign: 'center' }}>No restaurants found for \"{selectedCuisine}\"</Text>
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
                {filtered.map((res) => (
                  <RestaurantCard key={res.id} {...res} onClick={() => safelyNavigateToRestaurant(router, res.id)} compact={true} cardWidth={CARD_WIDTH} />
                ))}
              </View>
            </View>
          );
        })()}

        {/* Popular Restaurants */}
        <View style={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 16, backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, paddingTop: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ width: 3, height: 14, backgroundColor: '#E8500A', borderRadius: 2, marginRight: 8 }} />
              <View>
                <Text style={{ color: '#E8500A', fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' }}>Top Rated</Text>
                <Text style={{ color: '#1C1C2E', fontSize: 22, fontWeight: '800' }}>Popular Restaurants</Text>
              </View>
            </View>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: CARD_GAP }}>
            {filteredRestaurants.slice(0, 6).map((res, idx) => (
              <RestaurantCard key={res.id} {...res} promoted={idx === 0 || idx === 3} onClick={() => safelyNavigateToRestaurant(router, res.id)} compact={true} cardWidth={CARD_WIDTH} />
            ))}
          </View>
        </View>

        <TiffinPlansBanner onPress={() => router.push('/tiffin')} />

        {/* All Restaurants Feed */}
        <View style={{ backgroundColor: '#FFFFFF', paddingHorizontal: 16, paddingBottom: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16, paddingTop: 16 }}>
            <View style={{ width: 3, height: 14, backgroundColor: '#E8500A', borderRadius: 2, marginRight: 8 }} />
            <Text style={{ fontSize: 18, fontWeight: '800', color: '#1C1C2E' }}>All Restaurants</Text>
          </View>
          <View style={{ flexDirection: 'column' }}>
            {filteredRestaurants.map((item) => (
              <View key={item.id} style={{ marginBottom: 28 }}>
                <RestaurantCard {...item} onClick={() => safelyNavigateToRestaurant(router, item.id)} compact={false} cardWidth={0} />
                {menuItems[item.id] && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: -8 }} contentContainerStyle={{ paddingHorizontal: 4, gap: 12, paddingBottom: 4 }}>
                    {(Object.values(menuItems[item.id]).flat() as any[]).slice(0, 4).map((dish) => (
                      <TouchableOpacity 
                        key={dish.id} 
                        activeOpacity={0.9} 
                        onPress={() => safelyNavigateToRestaurant(router, item.id)}
                        style={{ width: 150, backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#EEEEEE', overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 }}
                      >
                         <View style={{ position: 'relative' }}>
                            <Image source={{ uri: dish.image || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&h=200&fit=crop' }} style={{ width: '100%', height: 95 }} resizeMode="cover" />
                            <TouchableOpacity activeOpacity={0.8} onPress={() => onMenuItemAdd(dish, item.id, item.name)} style={{ position: 'absolute', bottom: -15, right: 10, backgroundColor: '#FFFFFF', borderRadius: 12, width: 34, height: 34, alignItems: 'center', justifyContent: 'center', shadowColor: '#E8500A', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 5, borderWidth: 1.5, borderColor: '#E8500A' }}>
                                <Plus size={18} color="#E8500A" strokeWidth={3} />
                            </TouchableOpacity>
                         </View>
                         <View style={{ padding: 10, paddingTop: 18 }}>
                            <Text numberOfLines={1} style={{ fontSize: 13, fontWeight: '800', color: '#1C1C2E' }}>{dish.name}</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
                              <Text style={{ fontSize: 13, fontWeight: '800', color: '#E8500A' }}>₹{dish.price}</Text>
                              {dish.isVeg !== undefined && (
                                <View style={{ width: 14, height: 14, borderWidth: 1.5, borderColor: dish.isVeg ? '#2E7D32' : '#C62828', borderRadius: 2, alignItems: 'center', justifyContent: 'center' }}>
                                  <View style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: dish.isVeg ? '#2E7D32' : '#C62828' }} />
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
        <View style={{ height: 120, backgroundColor: '#FFFFFF' }} />
      </ScrollView>
    </SafeAreaView>
  );
});

// Final HomeScreen Wrapper
export default function HomeScreen() {
  const customizationManagerRef = useRef<any>(null);

  return (
    <View style={{ flex: 1, backgroundColor: '#FAF9F7' }}>
      <HomeScreenContent 
        onMenuItemAdd={(dish: any, resId: any, resName: any) => customizationManagerRef.current?.open(dish, resId, resName)} 
      />
      <CustomizationManager ref={customizationManagerRef} />
    </View>
  );
}
