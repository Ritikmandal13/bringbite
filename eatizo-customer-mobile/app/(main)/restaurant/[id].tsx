import React, { useState, useRef, useEffect, useMemo } from "react";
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
import { fetchRestaurantDetails } from "~/src/store/slices/restaurantSlice";
import { MenuProductCard } from "~/src/features/restaurants/components/Cards";
import { StatusBar } from "expo-status-bar";
import triggerHaptic from "~/src/utils/haptics";
import { RestaurantDetailSkeleton } from "~/src/components/common/SkeletonLoader";

import { RestaurantHero } from "~/src/features/restaurants/components/RestaurantHero";
const MemoHero = React.memo(RestaurantHero);
import { RestaurantInfoCard } from "~/src/features/restaurants/components/RestaurantInfoCard";
const MemoInfo = React.memo(RestaurantInfoCard);
import { CustomizationModal } from "~/src/features/restaurants/components/CustomizationModal";
import { MenuSearchBar } from "~/src/features/restaurants/components/MenuSearchBar";
const MemoSearch = React.memo(MenuSearchBar);
import { MenuCategorySection } from "~/src/features/restaurants/components/MenuCategorySection";
import { RestaurantMoreInfo } from "~/src/features/restaurants/components/RestaurantMoreInfo";
import { EmptyMenuState } from "~/src/features/restaurants/components/EmptyMenuState";
import FloatingMenu from "~/src/features/restaurants/components/FloatingMenu";
const MemoFloatingMenu = React.memo(FloatingMenu);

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

const StatusBarOverlay = ({ insets, scrollY }: { insets: any, scrollY: Animated.Value }) => {
  const opacity = useMemo(() => scrollY.interpolate({
    inputRange: [HERO_HEIGHT - insets.top - 1, HERO_HEIGHT - insets.top],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  }), [scrollY, insets.top]);
  
  return (
    <Animated.View style={{ 
        position: 'absolute', top: 0, left: 0, right: 0, 
        height: insets.top, backgroundColor: '#FFFFFF', zIndex: 50,
        opacity: opacity
    }} />
  );
};

const DynamicStatusBar = ({ scrollY, insets }: { scrollY: Animated.Value, insets: any }) => {
    const [isPast, setIsPast] = useState(false);
    
    useEffect(() => {
        const id = scrollY.addListener(({ value }) => {
            const past = value > (HERO_HEIGHT - insets.top - 15);
            if (past !== isPast) setIsPast(past);
        });
        return () => scrollY.removeListener(id);
    }, [isPast, insets.top]);

    return <StatusBar style={isPast ? "dark" : "light"} backgroundColor="transparent" translucent={true} />;
};

export default function RestaurantDetail() {
  const { id: rawId } = useLocalSearchParams();
  const id = rawId as string;
  const router = useRouter();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  
  const { selectedRestaurant: restaurant, selectedMenu, detailsLoading } = useSelector((state: any) => state.restaurant);
  const menu: MenuMap = selectedMenu || {};
  const cartItems = useSelector((state: RootState) => state.cart.cart);

  const [isReady, setIsReady] = useState(false);
  
  useEffect(() => {
    if (id) {
        dispatch(fetchRestaurantDetails(id) as any);
    }
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 15); // Drastically reduced for instant feel
    return () => clearTimeout(timer);
  }, [id, dispatch]);

  const favoriteIds = useSelector((state: RootState) => state.favorites.restaurantIds);
  const isFavorite = favoriteIds.includes(parseInt(id));
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('');
  const [infoExpanded, setInfoExpanded] = useState(false);
  
  const [customizingItem, setCustomizingItem] = useState(null);
  const [selections, setSelections] = useState({});
  
  const [tabs, setTabs] = useState<string[]>([]);
  const [sectionOffsets, setSectionOffsets] = useState<Record<string, number>>({});
  const [searchBarOffset, setSearchBarOffset] = useState(9999);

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

  useEffect(() => {
    const listenerId = scrollY.addListener(({ value }) => {


      // Sticky header active tab sync
      const buffer = insets.top + 100;
      const sortedOffsets = Object.entries(sectionOffsets).sort((a, b) => a[1] - b[1]);
      let currentCat = sortedOffsets[0]?.[0] || '';
      for (const [cat, offset] of sortedOffsets) {
        if (value >= Number(offset) - buffer) {
          currentCat = cat;
        } else {
          break;
        }
      }
      if (currentCat && currentCat !== activeTab) {
        setActiveTab(currentCat);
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

  const searchTranslateY = useMemo(() => scrollY.interpolate({
    inputRange: [0, Math.max(0, searchBarOffset - insets.top - 1), Math.max(1, searchBarOffset - insets.top)],
    outputRange: [-200, -200, 0],
    extrapolate: 'clamp',
  }), [scrollY, searchBarOffset, insets.top]);

  const searchStickyOpacity = useMemo(() => scrollY.interpolate({
    inputRange: [Math.max(0, searchBarOffset - insets.top - 10), Math.max(1, searchBarOffset - insets.top)],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  }), [scrollY, searchBarOffset, insets.top]);

  const getQuantity = (productId: number) => {
    const item = cartItems.find(i => i.id === productId);
    return item ? item.qty : 0;
  };

  const imageTranslateY = useMemo(() => scrollY.interpolate({
    inputRange: [0, HERO_HEIGHT],
    outputRange: [0, HERO_HEIGHT * 0.5],
    extrapolate: 'clamp',
  }), [scrollY]);

  const imageScale = useMemo(() => scrollY.interpolate({
    inputRange: [-100, 0],
    outputRange: [1.2, 1],
    extrapolate: 'clamp',
  }), [scrollY]);

  const scrollToCategory = (cat: string) => {
    const offset = sectionOffsets[cat];
    if (offset !== undefined && scrollRef.current) {
      scrollRef.current.scrollTo({ y: offset - 48, animated: true });
      setActiveTab(cat);
    }
  };

  const handleCustomizationAdd = () => {
    if (!customizingItem || !restaurant) return;
    
    let totalExtraPrice = 0;
    const notes: string[] = [];
    
    // Calculate extra price and prepare notes
    Object.entries(selections).forEach(([groupName, selectedValue]) => {
      const group = customizingItem.customizations.find((g: any) => g.groupName === groupName);
      if (!group) return;

      if (Array.isArray(selectedValue)) {
        selectedValue.forEach(optName => {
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
    
    dispatch(addToCart({
      item: { 
        ...customizingItem, 
        price: (customizingItem.price || 0) + totalExtraPrice,
        note: notes.join(', ') 
      },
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

  // Default customizations injected when item has none
  const getDefaultCustomizations = (item: any) => {
    const customizations: any[] = [];
    // Spice level for all items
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
    // Portion size for items above ₹150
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
    // Add-ons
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

  const handleSelectItem = (item: any) => {
    triggerHaptic('medium');
    if (!restaurant) return;
    // Always open customization modal — inject defaults if item has none
    const enrichedItem = {
      ...item,
      isCustomizable: true,
      customizations: item.customizations || getDefaultCustomizations(item),
    };
    setCustomizingItem(enrichedItem);
    setSelections({});
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
        {isFocused && <DynamicStatusBar scrollY={scrollY} insets={insets} />}

        {isFocused && <StatusBarOverlay insets={insets} scrollY={scrollY} />}

        {(!isReady || detailsLoading) ? (
          <View style={{ paddingTop: Math.max(insets.top, 20) }}>
            <RestaurantDetailSkeleton />
          </View>
        ) : restaurant ? (
          <>
            {/* Manual Sticky Search Bar */}
            <Animated.View 
                style={{ 
                    position: 'absolute', top: insets.top, left: 0, right: 0, 
                    zIndex: 45, opacity: searchStickyOpacity, backgroundColor: '#FFFFFF',
                    borderBottomWidth: 1, borderBottomColor: '#F5F5F5',
                    transform: [{ translateY: searchTranslateY }]
                }}
            >
                <MemoSearch 
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    onClear={() => setSearchQuery('')}
                    placeholder={`Search in ${restaurant.name}'s menu...`}
                />
            </Animated.View>

            <Animated.ScrollView
              ref={scrollRef as any}
              showsVerticalScrollIndicator={false}
              onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
              scrollEventThrottle={16}
              contentContainerStyle={{ flexGrow: 1 }}
            >
              <MemoHero 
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

              <MemoInfo restaurant={restaurant} />

              <View onLayout={(e) => setSearchBarOffset(e.nativeEvent.layout.y)}>
                <MemoSearch 
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    onClear={() => setSearchQuery('')}
                    placeholder={`Search in ${restaurant.name}'s menu...`}
                />
              </View>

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
          </Animated.ScrollView>
        </>
      ) : (
        <View style={{ flex: 1, paddingTop: 100, alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#E8500A" />
        </View>
      )}

      <CustomizationModal 
          item={customizingItem}
          onClose={() => setCustomizingItem(null)}
          onAdd={() => { triggerHaptic('medium'); handleCustomizationAdd(); }}
          selections={selections}
          setSelections={setSelections}
      />

      <MemoFloatingMenu 
        categories={tabs}
        activeCategory={activeTab}
        onCategorySelect={scrollToCategory}
        isVisible={tabs.length > 0}
        bottomOffset={cartItems.length > 0 ? 110 : 40}
      />

      <LinearGradient 
        colors={['rgba(255, 255, 255, 0)', '#FFFFFF']} 
        style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 100, zIndex: 5 }} 
      />
      </SafeAreaView>
    </View>
  );
}
