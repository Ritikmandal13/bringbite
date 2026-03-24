import React, { useState, useRef, useEffect } from "react";
import { View, Text, Image, TouchableOpacity, Animated, Dimensions, StyleSheet, FlatList, TextInput, Modal, Pressable, ScrollView, ActivityIndicator, Platform, StatusBar as RNStatusBar, PanResponder } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft, Share2, Heart, Star, Clock, Info, Search, X, Check, MapPin, Phone, AlertCircle, Menu, UtensilsCrossed } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useDispatch, useSelector } from "react-redux";
import { useIsFocused } from "@react-navigation/native";
import { addToCart, updateQty, setIsScrollingDown } from "../../src/store/slices/cartSlice";
import { restaurants, menuItems } from "../../src/data/mockData";
import { MenuProductCard } from "../../src/components/Cards";
import { StatusBar } from "expo-status-bar";
import triggerHaptic from "../../src/utils/haptics";

const SCREEN_HEIGHT = Dimensions.get('window').height;
const HERO_HEIGHT = 260;

export default function RestaurantDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  
  const restaurant = restaurants.find(r => r.id === parseInt(id));
  const menu = menuItems[id] || {};
  const cartItems = useSelector(state => state.cart.cart);

  // --- States ---
  const [favorite, setFavorite] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('');
  const [infoExpanded, setInfoExpanded] = useState(false);
  
  // Customization States
  const [customizingItem, setCustomizingItem] = useState(null);
  const [selections, setSelections] = useState({}); // { groupName: [optionNames] or optionName }
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // Layout measurements for sticky nav transitions
  const [tabs, setTabs] = useState([]);
  const [sectionOffsets, setSectionOffsets] = useState({});
  const sectionRefs = useRef({});

  // Animations & Scrolls
  const scrollY = useRef(new Animated.Value(0)).current;
  const menuSlideAnim = useRef(new Animated.Value(SCREEN_HEIGHT * 0.5)).current;
  const menuBackdropAnim = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef(null);
  const tabListRef = useRef(null);
  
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
    const id = scrollY.addListener(({ value }) => {
      // Status bar padding trigger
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
    return () => scrollY.removeListener(id);
  }, []);

  useEffect(() => {
    if (isMenuOpen) {
      Animated.parallel([
        Animated.spring(menuSlideAnim, { toValue: 0, damping: 20, stiffness: 220, useNativeDriver: true }),
        Animated.timing(menuBackdropAnim, { toValue: 1, duration: 200, useNativeDriver: true })
      ]).start();
    }
  }, [isMenuOpen]);

  const closeMenuSheet = () => {
    Animated.parallel([
      Animated.timing(menuSlideAnim, { toValue: SCREEN_HEIGHT * 0.5, duration: 200, useNativeDriver: true }),
      Animated.timing(menuBackdropAnim, { toValue: 0, duration: 200, useNativeDriver: true })
    ]).start(() => setIsMenuOpen(false));
  };

  const menuPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gs) => gs.dy > 5,
      onPanResponderMove: (_, gs) => { if (gs.dy > 0) menuSlideAnim.setValue(gs.dy); },
      onPanResponderRelease: (_, gs) => {
        if (gs.dy > 80 || gs.vy > 0.5) closeMenuSheet();
        else Animated.spring(menuSlideAnim, { toValue: 0, damping: 22, stiffness: 250, useNativeDriver: true }).start();
      }
    })
  ).current;

  const menuMoveAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(menuMoveAnim, {
      toValue: cartItems.length > 0 ? -60 : 0,
      damping: 20, stiffness: 200, useNativeDriver: true
    }).start();
  }, [cartItems.length]);

  useEffect(() => {
    if (menu) {
      const keys = Object.keys(menu);
      setTabs(keys);
      if (keys.length > 0) setActiveTab(keys[0]);
    }
  }, [menu]);

  if (!restaurant) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#E8500A" />
      </View>
    );
  }

  const getQuantity = (productId) => {
    const item = cartItems.find(i => i.id === productId);
    return item ? item.qty : 0;
  };

  // Parallax Calculation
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

  // Handle Tab Click -> Scroll To
  const scrollToCategory = (cat) => {
    const offset = sectionOffsets[cat];
    if (offset !== undefined && scrollRef.current) {
      // Offset matches sticky condition height, adjust roughly
      scrollRef.current.scrollTo({ y: offset - 48, animated: true });
      setActiveTab(cat);
    }
  };

  // Customization Sheet Add-To-Cart Logic
  const handleCustomizationAdd = () => {
    if (!customizingItem) return;
    
    // Create note from selections
    const notes = [];
    Object.entries(selections).forEach(([group, value]) => {
      if (Array.isArray(value)) notes.push(...value);
      else if (value) notes.push(value);
    });
    
    dispatch(addToCart({
      item: { ...customizingItem, note: notes.join(', ') },
      restaurantId: id,
      restaurantName: restaurant.name
    }));
    setCustomizingItem(null);
    setSelections({});
  };

  const getFilteredMenu = () => {
    if (!searchQuery.trim()) return menu;
    const filtered = {};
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

        {/* Solid Background Block for Status Bar when scrolling down */}
        {isFocused && (
           <View style={{ 
               position: 'absolute', top: 0, left: 0, right: 0, 
               height: insets.top, backgroundColor: '#FFFFFF', zIndex: 50,
               opacity: isScrolledPastHero ? 1 : 0
           }} />
        )}

      {isFocused ? (
      <Animated.ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[3]} // Changed from 2 to 3 because we injected the View. WAIT.
        // Wait, the children of ScrollView:
        // 0: Animated.View (Parallax Hero)
        // 1: View (Restaurant Info Card)
        // 2: Category Tabs Nav (Sticky)
        // No, the new View is OUTSIDE the ScrollView. So stickyHeaderIndices is still [2].
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
      >
        {/* Part 1: Parallax Hero Image */}
        <Animated.View style={{ height: HERO_HEIGHT, transform: [{ translateY: imageTranslateY }, { scale: imageScale }] }}>
          <Image source={{ uri: restaurant.bannerImage }} style={{ width: '100%', height: HERO_HEIGHT }} resizeMode="cover" />
          <LinearGradient colors={['rgba(0,0,0,0.15)', 'rgba(0,0,0,0.6)']} style={StyleSheet.absoluteFillObject} />

          {/* Top Floating Header Overlay ON transparent bg */}
          <View style={{
            position: 'absolute', 
            top: Math.max(insets.top, 10), 
            left: 16, right: 16, zIndex: 10,
            flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 44,
          }}>
            <TouchableOpacity onPress={() => router.back()} style={styles.topBtn}>
              <ChevronLeft color="#FFFFFF" size={20} />
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity style={styles.topBtn} onPress={() => triggerHaptic('light')}>
                <Share2 color="#FFFFFF" size={18} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.topBtn} onPress={() => {
                triggerHaptic(favorite ? 'light' : 'medium');
                setFavorite(!favorite);
              }}>
                <Heart color={favorite ? '#E8500A' : '#FFFFFF'} fill={favorite ? '#E8500A' : 'transparent'} size={18} />
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>

        {/* Part 2: Restaurant Info Card */}
        <View style={{ backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: 16, marginTop: -20, zIndex: 2 }}>
          <View style={{ padding: 20 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={{ fontSize: 24, fontWeight: '800', color: '#1C1C2E' }}>{restaurant.name}</Text>
                  {restaurant.isPureVeg && (
                    <View style={{ width: 14, height: 14, borderWidth: 1.5, borderColor: '#2E7D32', borderRadius: 3, alignItems: 'center', justifyContent: 'center' }}>
                      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#2E7D32' }} />
                    </View>
                  )}
                  {restaurant.isVerified && <View style={styles.verifiedBadge}><Check size={10} color="#FFFFFF" /></View>}
                </View>
                <Text style={{ fontSize: 13, color: '#888888', marginTop: 4 }}>{restaurant.cuisines.join(' • ')}</Text>
              </View>
              <View style={{ width: 50, height: 50, borderRadius: 12, borderWidth: 1, borderColor: '#EEEEEE', overflow: 'hidden' }}>
                <Image source={{ uri: restaurant.logo }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
              </View>
            </View>

            {/* Stats Row */}
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Star size={14} color="#E8500A" fill="#E8500A" />
                  <Text style={{ fontSize: 15, fontWeight: '700', color: '#1C1C2E' }}>{restaurant.rating}</Text>
                </View>
                <Text style={{ fontSize: 11, color: '#888888', marginTop: 2 }}>{restaurant.reviews} Reviews</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.statItem}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Clock size={14} color="#E8500A" />
                  <Text style={{ fontSize: 15, fontWeight: '700', color: '#1C1C2E' }}>{restaurant.deliveryTime}m</Text>
                </View>
                <Text style={{ fontSize: 11, color: '#888888', marginTop: 2 }}>Delivery</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.statItem}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: '#1C1C2E' }}>{restaurant.price.split(' ')[0]}</Text>
                <Text style={{ fontSize: 11, color: '#888888', marginTop: 2 }}>Min Order</Text>
              </View>
            </View>

            {/* Offers Strip */}
            {restaurant.offers && restaurant.offers.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14 }}>
                {restaurant.offers.map(o => (
                  <View key={o.id} style={styles.offerPill}>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: '#E8500A' }}>% {o.text}</Text>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>
        </View>

        {/* Part 3: Sticky Category Nav Bar */}
        <View style={{ backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#EEEEEE', height: 48, zIndex: 9 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: 16 }}>
            {tabs.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <TouchableOpacity key={tab} onPress={() => { triggerHaptic('selection'); scrollToCategory(tab); }} style={{ marginRight: 24, borderBottomWidth: 3, borderBottomColor: isActive ? '#E8500A' : 'transparent', height: 48, justifyContent: 'center' }}>
                  <Text style={{ fontSize: 13, fontWeight: isActive ? '700' : '600', color: isActive ? '#1C1C2E' : '#888888' }}>
                    {tab}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Part 4: Search Bar */}
        <View style={{ paddingHorizontal: 16, paddingTop: 16, backgroundColor: '#FFFFFF' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F5', height: 44, borderRadius: 12, paddingHorizontal: 12 }}>
            <Search size={16} color="#888888" />
            <TextInput
              placeholder={`Search in ${restaurant.name}'s menu...`}
              placeholderTextColor="#888888"
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={{ flex: 1, fontSize: 14, color: '#1C1C2E', marginLeft: 8, padding: 0 }}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <X size={16} color="#888888" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Part 5: Menu Sections */}
        {Object.entries(filteredMenu).map(([category, items]) => (
          <View key={category} 
            onLayout={(e) => {
              const layoutY = e.nativeEvent.layout.y;
              setSectionOffsets(prev => ({ ...prev, [category]: layoutY }));
            }}
            style={{ backgroundColor: '#FFFFFF', paddingHorizontal: 16 }}
          >
            {/* Category Header */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 28, marginBottom: 16 }}>
              <View style={{ width: 3, height: 20, backgroundColor: '#E8500A', borderRadius: 2 }} />
              <Text style={{ fontSize: 18, fontWeight: '800', color: '#1C1C2E', marginLeft: 10 }}>{category}</Text>
              <Text style={{ fontSize: 11, color: '#888888', marginLeft: 8, backgroundColor: '#F5F5F5', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 }}>{items.length} items</Text>
            </View>

            {/* Items in Category */}
            {items.map(item => (
              <MenuProductCard
                key={item.id}
                name={item.name}
                description={item.description}
                price={item.price}
                discountedPrice={item.discountedPrice}
                image={item.image}
                isVeg={item.isVeg}
                isBestseller={item.isBestseller}
                isCustomizable={item.isCustomizable}
                quantity={getQuantity(item.id)}
                onAdd={() => {
                  triggerHaptic('medium');
                  if (item.isCustomizable) {
                    setCustomizingItem(item);
                    setSelections({});
                  } else {
                    dispatch(addToCart({ item, restaurantId: id, restaurantName: restaurant.name }));
                  }
                }}
                onIncrement={() => { triggerHaptic('light'); dispatch(updateQty({ itemId: item.id, delta: 1 })); }}
                onDecrement={() => { triggerHaptic('light'); dispatch(updateQty({ itemId: item.id, delta: -1 })); }}
              />
            ))}
          </View>
        ))}

        <View style={{ backgroundColor: '#FFFFFF', paddingHorizontal: 16 }}>
          {/* Empty Search State */}
          {Object.keys(filteredMenu).length === 0 && (
            <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 60 }}>
              <AlertCircle size={40} color="#BBBBBB" />
              <Text style={{ fontSize: 15, fontWeight: '700', color: '#1C1C2E', marginTop: 12 }}>No dishes found for "{searchQuery}"</Text>
              <Text style={{ fontSize: 13, color: '#888888', marginTop: 4 }}>Try a different keyword</Text>
            </View>
          )}

          {/* Part 8: Expand More Info */}
          <View style={{ borderTopWidth: 1, borderTopColor: '#F0F0F0', marginTop: 40, paddingVertical: 20 }}>
            <TouchableOpacity onPress={() => setInfoExpanded(!infoExpanded)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#1C1C2E' }}>Restaurant Info & Safety</Text>
              <ChevronLeft size={16} color="#888888" style={{ transform: [{ rotate: infoExpanded ? '90deg' : '-90deg' }] }} />
            </TouchableOpacity>
            
            {infoExpanded && (
              <View style={{ marginTop: 16 }}>
                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                  <Clock size={16} color="#888888" />
                  <View>
                    <Text style={{ fontSize: 13, fontWeight: '600', color: restaurant.moreInfo?.openNow ? '#2E7D32' : '#D32F2F' }}>
                      {restaurant.moreInfo?.openNow ? 'Open Now' : 'Closed'}
                      {restaurant.moreInfo?.closesAt && ` • Closes at ${restaurant.moreInfo.closesAt}`}
                    </Text>
                  </View>
                </View>

                {restaurant.moreInfo?.address && (
                  <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                    <MapPin size={16} color="#888888" />
                    <Text style={{ flex: 1, fontSize: 13, color: '#444444' }}>{restaurant.moreInfo.address}</Text>
                  </View>
                )}

                {restaurant.moreInfo?.phone && (
                  <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                    <Phone size={16} color="#888888" />
                    <Text style={{ fontSize: 13, color: '#444444' }}>{restaurant.moreInfo.phone}</Text>
                  </View>
                )}

                {restaurant.moreInfo?.fssai && (
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#888888' }}>FSSAI LIC NO:</Text>
                    <Text style={{ fontSize: 12, color: '#444444' }}>{restaurant.moreInfo.fssai}</Text>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* Subtle gradient merging into the bottom spacer */}
          <LinearGradient 
            colors={['rgba(255,255,255,0)', '#FFFFFF']} 
            style={{ height: 40, marginTop: 20 }} 
          />
          <View style={{ height: 100, backgroundColor: '#FFFFFF' }} />
        </View>
      </Animated.ScrollView>
      ) : (
        <View style={{ flex: 1, backgroundColor: '#FFFFFF' }} />
      )}

      {/* modal Customization bottom sheet inline with basic React sheet structure */}
      {customizingItem && (
        <Modal transparent visible={!!customizingItem} animationType="slide">
          <View style={styles.modalBackdrop}>
            <Pressable style={{ flex: 1 }} onPress={() => setCustomizingItem(null)} />
            <View style={styles.modalContent}>
              {/* Drag bar */}
              <View style={{ alignItems: 'center', marginBottom: 16 }}><View style={{ width: 40, height: 4, backgroundColor: '#E0E0E0', borderRadius: 2 }} /></View>

              {/* Header */}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <Text style={{ fontSize: 18, fontWeight: '800', color: '#1C1C2E' }}>{customizingItem.name}</Text>
                <TouchableOpacity onPress={() => setCustomizingItem(null)}><X size={22} color="#888888" /></TouchableOpacity>
              </View>

              <ScrollView style={{ flex: 1 }}>
                {customizingItem.customizations?.map((group, gIdx) => (
                  <View key={gIdx} style={{ marginBottom: 20 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                      <Text style={{ fontSize: 15, fontWeight: '700', color: '#1C1C2E' }}>{group.groupName}</Text>
                      {group.required ? (
                        <View style={{ backgroundColor: '#FEE2E2', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                          <Text style={{ fontSize: 10, color: '#EF4444', fontWeight: '700' }}>Required</Text>
                        </View>
                      ) : (
                        <View style={{ backgroundColor: '#F5F5F5', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                          <Text style={{ fontSize: 10, color: '#888888', fontWeight: '600' }}>Optional</Text>
                        </View>
                      )}
                    </View>

                    {group.options.map((option, oIdx) => {
                      const isRadio = group.type === 'radio';
                      const isSelected = isRadio 
                        ? selections[group.groupName] === option.name 
                        : (selections[group.groupName] || []).includes(option.name);

                      const handleSelect = () => {
                        setSelections(prev => {
                          const current = prev[group.groupName];
                          if (isRadio) {
                            return { ...prev, [group.groupName]: option.name };
                          } else {
                            const arr = current || [];
                            if (arr.includes(option.name)) {
                              return { ...prev, [group.groupName]: arr.filter(n => n !== option.name) };
                            } else {
                              return { ...prev, [group.groupName]: [...arr, option.name] };
                            }
                          }
                        });
                      };

                      return (
                        <TouchableOpacity key={oIdx} onPress={handleSelect} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10 }}>
                          {isRadio ? (
                            <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: isSelected ? '#E8500A' : '#BBBBBB', alignItems: 'center', justifyContent: 'center' }}>
                              {isSelected && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#E8500A' }} />}
                            </View>
                          ) : (
                            <View style={{ width: 18, height: 18, borderWidth: 1.5, borderColor: isSelected ? '#E8500A' : '#BBBBBB', borderRadius: 4, alignItems: 'center', justifyContent: 'center' }}>
                              {isSelected && <View style={{ width: 10, height: 10, backgroundColor: '#E8500A', borderRadius: 2 }} />}
                            </View>
                          )}
                          <Text style={{ flex: 1, fontSize: 14, color: '#1C1C2E', marginLeft: 10 }}>{option.name}</Text>
                          {option.price > 0 ? (
                            <Text style={{ fontSize: 13, color: '#888888' }}>+₹{option.price}</Text>
                          ) : (
                            <Text style={{ fontSize: 13, color: '#16A34A' }}>Free</Text>
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ))}
              </ScrollView>

              {/* Bottom CTR Bar */}
              <TouchableOpacity onPress={() => { triggerHaptic('medium'); handleCustomizationAdd(); }} activeOpacity={0.9} style={{
                height: 52, borderRadius: 16, backgroundColor: '#E8500A',
                alignItems: 'center', justifyContent: 'center', marginTop: 12,
              }}>
                <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '700' }}>Add to Cart</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      {/* Floating Menu Button */}
      <Animated.View style={{
        position: 'absolute', bottom: 30, right: 16, zIndex: 999,
        transform: [{ translateY: menuMoveAnim }]
      }}>
        <TouchableOpacity 
          activeOpacity={0.9} 
          onPress={() => { triggerHaptic('light'); setIsMenuOpen(true); }} 
          style={{
            backgroundColor: '#1C1C2E', borderRadius: 100, 
            paddingHorizontal: 16, paddingVertical: 12, 
            flexDirection: 'row', alignItems: 'center',
            shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 12,
          }}
        >
          <UtensilsCrossed size={16} color="#FFFFFF" strokeWidth={2.5} />
          <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800', marginLeft: 6 }}>MENU</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Menu Categories Sheet Layout */}
      {isMenuOpen && (
        <View style={{ ...StyleSheet.absoluteFillObject, zIndex: 1000 }}>
          <Animated.View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', opacity: menuBackdropAnim }}>
            <Pressable style={{ flex: 1 }} onPress={closeMenuSheet} />
          </Animated.View>
          <Animated.View 
            style={{
              backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: SCREEN_HEIGHT * 0.5,
              position: 'absolute', bottom: 0, left: 0, right: 0,
              transform: [{ translateY: menuSlideAnim }],
              shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 24,
            }}
          >
             {/* Drag Handle */}
             <View {...menuPanResponder.panHandlers} style={{ alignItems: 'center', paddingTop: 4, paddingBottom: 16 }}>
               <View style={{ width: 40, height: 4, backgroundColor: '#DDDDDD', borderRadius: 2 }} />
             </View>
             
             <Text style={{ fontSize: 16, fontWeight: '800', color: '#1C1C2E', marginBottom: 16 }}>Browse Menu</Text>
             
             <ScrollView showsVerticalScrollIndicator={false}>
               {Object.entries(filteredMenu).map(([cat, items]) => (
                  <TouchableOpacity key={cat} onPress={() => { triggerHaptic('selection'); scrollToCategory(cat); closeMenuSheet(); }} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F5F5F5' }}>
                    <Text style={{ fontSize: 14, fontWeight: '600', color: '#1C1C2E' }}>{cat}</Text>
                    <Text style={{ fontSize: 13, color: '#888888' }}>{items.length}</Text>
                  </TouchableOpacity>
               ))}
             </ScrollView>
          </Animated.View>
        </View>
      )}
      {/* Fixed Bottom Fade Screen Overlay widget sets */}
      <LinearGradient 
        colors={['rgba(255, 255, 255, 0)', '#FFFFFF']} 
        style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 100, zIndex: 5 }} 
      />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  topBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.3)', alignItems: 'center', justifyContent: 'center',
    backdropFilter: 'blur(5px)', // style works if supported
  },
  verifiedBadge: {
    width: 14, height: 14, borderRadius: 7,
    backgroundColor: '#1E3A8A', alignItems: 'center', justifyContent: 'center',
  },
  statsContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8F8F8', borderRadius: 14,
    paddingVertical: 12, paddingHorizontal: 16, marginTop: 14,
  },
  statItem: { flex: 1, alignItems: 'center' },
  divider: { width: 1, height: 24, backgroundColor: '#EEEEEE' },
  offerPill: {
    borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#E8500A',
    backgroundColor: '#FFF3EE', borderRadius: 100,
    paddingHorizontal: 12, paddingVertical: 6, marginRight: 8,
  },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, height: SCREEN_HEIGHT * 0.6,
  },
});
