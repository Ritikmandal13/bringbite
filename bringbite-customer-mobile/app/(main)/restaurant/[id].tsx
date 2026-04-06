import React, { useState, useRef, useEffect } from "react";
import { View, Text, Image, TouchableOpacity, Animated, Dimensions, StyleSheet, FlatList, TextInput, Modal, Pressable, ScrollView, ActivityIndicator, Platform, StatusBar as RNStatusBar, PanResponder, InteractionManager } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft, Share2, Heart, Star, Clock, Info, Search, X, Check, MapPin, Phone, AlertCircle, Menu, UtensilsCrossed } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "~/src/store/store";
import { useIsFocused } from "@react-navigation/native";
import { addToCart, updateQty, setIsScrollingDown } from "~/src/store/slices/cartSlice";
import { toggleFavorite } from "~/src/store/slices/favoritesSlice";
import { restaurants, menuItems } from "~/src/data/mockData";
import { MenuProductCard } from "~/src/features/restaurants/components/Cards";
import { StatusBar } from "expo-status-bar";
import triggerHaptic from "~/src/utils/haptics";
import { RestaurantDetailSkeleton } from "~/src/components/common/SkeletonLoader";

import { RestaurantHero } from "~/src/features/restaurants/components/RestaurantHero";
import { RestaurantInfoCard } from "~/src/features/restaurants/components/RestaurantInfoCard";
import { StickyCategoryNav } from "~/src/features/restaurants/components/StickyCategoryNav";
import { CustomizationModal } from "~/src/features/restaurants/components/CustomizationModal";
import { MenuSearchBar } from "~/src/features/restaurants/components/MenuSearchBar";
import { MenuCategorySection } from "~/src/features/restaurants/components/MenuCategorySection";
import { RestaurantMoreInfo } from "~/src/features/restaurants/components/RestaurantMoreInfo";
import { EmptyMenuState } from "~/src/features/restaurants/components/EmptyMenuState";

type MenuItem = {
  id: number;
  name: string;
  price: number;
  description?: string;
  image?: string;
  isVeg?: boolean;
  isBestseller?: boolean;
  isCustomizable?: boolean;
  discountedPrice?: number;
  customizations?: any[];
  note?: string;
};

type MenuMap = Record<string, MenuItem[]>;

const SCREEN_HEIGHT = Dimensions.get('window').height;
const HERO_HEIGHT = 260;

const StatusBarOverlay = ({ insets, isScrolledPastHero }: { insets: any, isScrolledPastHero: boolean }) => (
    <View style={{ 
        position: 'absolute', top: 0, left: 0, right: 0, 
        height: insets.top, backgroundColor: '#FFFFFF', zIndex: 50,
        opacity: isScrolledPastHero ? 1 : 0
    }} />
);

export default function RestaurantDetail() {
  const { id: rawId } = useLocalSearchParams();
  const id = rawId as string;
  const router = useRouter();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  
  const restaurant = restaurants.find(r => r.id === parseInt(id));
  const menu: MenuMap = (menuItems[id] || {}) as MenuMap;
  const cartItems = useSelector((state: RootState) => state.cart.cart);

  const [isReady, setIsReady] = useState(false);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  const favoriteIds = useSelector((state: RootState) => state.favorites.restaurantIds);
  const isFavorite = favoriteIds.includes(parseInt(id));
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('');
  const [infoExpanded, setInfoExpanded] = useState(false);
  
  const [customizingItem, setCustomizingItem] = useState(null);
  const [selections, setSelections] = useState({});
  
  const [tabs, setTabs] = useState<string[]>([]);
  const [sectionOffsets, setSectionOffsets] = useState<Record<string, number>>({});

  const scrollY = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<ScrollView>(null);
  
  const lastScrollVal = useRef(0);
  const isScrollingDownState = useRef(false);

  useEffect(() => {
    if (!isFocused) {
        isScrollingDownState.current = false;
        dispatch(setIsScrollingDown(false));
    }
  }, [isFocused]);

  const [isScrolledPastHero, setIsScrolledPastHero] = useState(false);
  const isScrolledPastHeroRef = useRef(false);

  useEffect(() => {
    const listenerId = scrollY.addListener(({ value }) => {
      const past = value > 15;
      if (past !== isScrolledPastHeroRef.current) {
        isScrolledPastHeroRef.current = past;
        setIsScrolledPastHero(past);
      }

      const isDown = value > lastScrollVal.current && value > 60;
      if (isDown !== isScrollingDownState.current) {
        isScrollingDownState.current = isDown;
        dispatch(setIsScrollingDown(isDown));
      }
      lastScrollVal.current = value;
    });
    return () => scrollY.removeListener(listenerId);
  }, []);

  useEffect(() => {
    if (menu) {
      const keys = Object.keys(menu);
      setTabs(keys);
      if (keys.length > 0) setActiveTab(keys[0]);
    }
  }, [menu]);

  const getQuantity = (productId: number) => {
    const item = cartItems.find(i => i.id === productId);
    return item ? item.qty : 0;
  };

  const imageTranslateY = scrollY.interpolate({
    inputRange: [0, HERO_HEIGHT],
    outputRange: [0, -HERO_HEIGHT * 0.4],
    extrapolate: 'clamp',
  });

  const imageScale = scrollY.interpolate({
    inputRange: [-100, 0],
    outputRange: [1.2, 1],
    extrapolate: 'clamp',
  });

  const scrollToCategory = (cat: string) => {
    const offset = sectionOffsets[cat];
    if (offset !== undefined && scrollRef.current) {
      scrollRef.current.scrollTo({ y: offset - 48, animated: true });
      setActiveTab(cat);
    }
  };

  const handleCustomizationAdd = () => {
    if (!customizingItem || !restaurant) return;
    const notes: string[] = [];
    Object.entries(selections).forEach(([group, value]) => {
      if (Array.isArray(value)) notes.push(...value);
      else if (value) notes.push(value as string);
    });
    
    dispatch(addToCart({
      item: { ...customizingItem, note: notes.join(', ') },
      restaurantId: id,
      restaurantName: restaurant.name
    }));
    setCustomizingItem(null);
    setSelections({});
  };

  const getFilteredMenu = (): MenuMap => {
    if (!searchQuery.trim()) return menu;
    const filtered: MenuMap = {};
    Object.entries(menu).forEach(([cat, items]) => {
      const matches = items.filter(i => 
        i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (i.description && i.description.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      if (matches.length > 0) filtered[cat] = matches;
    });
    return filtered;
  };

  const filteredMenu = getFilteredMenu();

  const handleSelectItem = (item: any) => {
    triggerHaptic('medium');
    if (!restaurant) return;
    if (item.isCustomizable) {
      setCustomizingItem(item);
      setSelections({});
    } else {
      dispatch(addToCart({ item, restaurantId: id, restaurantName: restaurant.name }));
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
        {isFocused && (
          <StatusBar 
            style={isScrolledPastHero ? "dark" : "light"} 
            backgroundColor="transparent" 
            translucent={true} 
          />
        )}

        {isFocused && <StatusBarOverlay insets={insets} isScrolledPastHero={isScrolledPastHero} />}

      <Animated.ScrollView
        ref={scrollRef as any}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[2]}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
      >
        {!isReady ? (
          <View style={{ paddingTop: Math.max(insets.top, 20) }}>
            <RestaurantDetailSkeleton />
          </View>
        ) : restaurant ? (
          <>
            <RestaurantHero 
                restaurant={restaurant}
                insets={insets}
                isFavorite={isFavorite}
                onBack={() => router.back()}
                onShare={() => triggerHaptic('light')}
                onToggleFavorite={() => {
                    triggerHaptic(isFavorite ? 'light' : 'medium');
                    dispatch(toggleFavorite(parseInt(id)));
                }}
                imageTranslateY={imageTranslateY}
                imageScale={imageScale}
                HERO_HEIGHT={HERO_HEIGHT}
            />

            <RestaurantInfoCard restaurant={restaurant} />

            <StickyCategoryNav 
                tabs={tabs}
                activeTab={activeTab}
                onTabPress={(tab) => { triggerHaptic('selection'); scrollToCategory(tab); }}
                filteredMenu={filteredMenu}
            />

            <MenuSearchBar 
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onClear={() => setSearchQuery('')}
                placeholder={`Search in ${restaurant.name}'s menu...`}
            />

            {Object.entries(filteredMenu).map(([category, items]) => (
                <MenuCategorySection 
                    key={category}
                    category={category}
                    items={items}
                    onLayout={(e) => {
                        const layoutY = e.nativeEvent.layout.y;
                        setSectionOffsets(prev => ({ ...prev, [category]: layoutY }));
                    }}
                    getQuantity={getQuantity}
                    onAdd={handleSelectItem}
                    onIncrement={(itemId) => { triggerHaptic('light'); dispatch(updateQty({ itemId, delta: 1 })); }}
                    onDecrement={(itemId) => { triggerHaptic('light'); dispatch(updateQty({ itemId, delta: -1 })); }}
                />
            ))}

            <View style={{ backgroundColor: '#FFFFFF', paddingHorizontal: 16 }}>
              {Object.keys(filteredMenu).length === 0 && <EmptyMenuState searchQuery={searchQuery} />}

              <RestaurantMoreInfo 
                  restaurant={restaurant}
                  expanded={infoExpanded}
                  onToggle={() => setInfoExpanded(!infoExpanded)}
              />

              <LinearGradient 
                  colors={['rgba(255,255,255,0)', '#FFFFFF']} 
                  style={{ height: 40, marginTop: 20 }} 
              />
              <View style={{ height: 100, backgroundColor: '#FFFFFF' }} />
            </View>
          </>
        ) : (
          <View style={{ flex: 1, paddingTop: 100, alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#E8500A" />
          </View>
        )}
      </Animated.ScrollView>

      <CustomizationModal 
          item={customizingItem}
          onClose={() => setCustomizingItem(null)}
          onAdd={() => { triggerHaptic('medium'); handleCustomizationAdd(); }}
          selections={selections}
          setSelections={setSelections}
      />

      <LinearGradient 
        colors={['rgba(255, 255, 255, 0)', '#FFFFFF']} 
        style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 100, zIndex: 5 }} 
      />
      </SafeAreaView>
    </View>
  );
}
