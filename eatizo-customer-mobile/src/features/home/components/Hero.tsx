import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, FlatList, TouchableOpacity, Modal, TextInput, ActivityIndicator, ImageBackground, Image, PanResponder, Dimensions, AppState, Linking, Animated as RNAnimated, StyleSheet, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming, runOnJS, withRepeat, withSequence, interpolateColor } from 'react-native-reanimated';
import { MapPin, Search as SearchIcon, ChevronDown, Navigation, X, Clock, Users, Star, User, Home, Briefcase, Lock, Zap, TrendingUp, Percent, SlidersHorizontal, Mic } from 'lucide-react-native';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import { setLocation, openLocationModal, closeLocationModal, setHasInitiatedLocationFlow } from '~/src/store/slices/locationSlice';
import { fetchCategories } from '~/src/store/slices/categorySlice';
import triggerHaptic from '~/src/utils/haptics';
import { SearchBar } from '~/src/features/search/components/SearchContents/SearchBar';
import { VoiceSearchModal } from '~/src/features/search/components/SearchContents/VoiceSearchModal';
import { useAppUI } from '~/src/context/AppUIProvider';

const LocationToggleRow = ({ onRequestLocation }) => {
    const locationState = useSelector((state: any) => state.location);
    const isSplashAnimationComplete = locationState?.isSplashAnimationComplete || false;
    const { showAlert } = useAppUI();

    const [loading, setLoading] = useState(false);
    const [toggleState, setToggleState] = useState('off'); // 'off' | 'on' | 'denied'
    const thumbTranslateX = useSharedValue(0);
    const trackBgAnim = useSharedValue(0);

    const checkStatus = async () => {
        try {
            const perm = await Location.getForegroundPermissionsAsync();
            const services = await Location.hasServicesEnabledAsync();

            if (perm.status === 'granted' && services) {
                setToggleState('on');
                thumbTranslateX.value = withSpring(18, { stiffness: 300, damping: 25 });
                trackBgAnim.value = withTiming(1, { duration: 200 });
            } else if (perm.status === 'granted' && !services) {
                setToggleState('disabled');
                thumbTranslateX.value = withSpring(0, { stiffness: 300, damping: 25 });
                trackBgAnim.value = withTiming(0, { duration: 200 });
            } else if (perm.status === 'denied') {
                setToggleState('denied');
                thumbTranslateX.value = withSpring(0, { stiffness: 300, damping: 25 });
                trackBgAnim.value = withTiming(0, { duration: 200 });
            } else {
                setToggleState('off');
                thumbTranslateX.value = withSpring(0, { stiffness: 300, damping: 25 });
                trackBgAnim.value = withTiming(0, { duration: 200 });
            }
        } catch (e) {
            console.warn("Check location error:", e);
        }
    };

    useEffect(() => {
        checkStatus();
        const sub = AppState.addEventListener('change', (next) => {
            if (next === 'active') checkStatus();
        });
        return () => sub.remove();
    }, []);

    const handleTogglePress = async () => {
        if (toggleState === 'on') return;

        if (toggleState === 'denied') {
            showAlert({
                title: "Permission Required", 
                message: "You have denied location access. Please enable it in your phone's Settings to continue.",
                buttons: [
                    { text: "Cancel", style: "cancel" },
                    { text: "Open Settings", onPress: () => Linking.openSettings() }
                ]
            });
            return;
        }

        if (toggleState === 'disabled') {
            try {
                // Force accuracy dialogue box on Android devices flawlessly 
                await Location.enableNetworkProviderAsync();
                await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
                checkStatus(); 
            } catch (e) {
                console.warn("Enable Network Provider Error:", e);
            }
            return;
        }

        setLoading(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status === 'granted') {
                const services = await Location.hasServicesEnabledAsync();
                if (services) {
                    setToggleState('on');
                    thumbTranslateX.value = withSpring(18, { stiffness: 300, damping: 25 });
                    trackBgAnim.value = withTiming(1, { duration: 200 });
                    if (onRequestLocation) onRequestLocation();
                } else {
                    try {
                        await Location.enableNetworkProviderAsync();
                        const now = await Location.hasServicesEnabledAsync();
                        if (now) {
                            setToggleState('on');
                            thumbTranslateX.value = withSpring(18, { stiffness: 300, damping: 25 });
                            trackBgAnim.value = withTiming(1, { duration: 200 });
                            if (onRequestLocation) onRequestLocation();
                        } else {
                            setToggleState('denied');
                        }
                    } catch (e) { setToggleState('denied'); }
                }
            } else {
                setToggleState('denied');
            }
        } catch (e) { setToggleState('denied'); }
        finally { setLoading(false); }
    };

    const trackBgStyle = useAnimatedStyle(() => ({
        backgroundColor: interpolateColor(trackBgAnim.value, [0, 1], ['#DDDDDD', '#E8500A']),
    }));

    const thumbStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: thumbTranslateX.value }],
    }));

    return (toggleState === 'on' || !isSplashAnimationComplete) ? null : (
        <View style={{ paddingHorizontal: 20, marginBottom: 12 }}>
            <TouchableOpacity 
                style={{
                    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                    backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#EEEEEE',
                    height: 48, paddingHorizontal: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
                }}
                activeOpacity={0.8}
                onPress={handleTogglePress}
            >
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#1C1C2E' }}>
                    {loading ? 'Enabling...' : 'Turn on Location'}
                </Text>

                <Animated.View style={[{ width: 38, height: 20, borderRadius: 10, padding: 2, justifyContent: 'center' }, trackBgStyle]}>
                    <Animated.View style={[{ width: 16, height: 16, borderRadius: 8, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 }, thumbStyle]}>
                        {loading && <ActivityIndicator size="small" color="#E8500A" style={{ transform: [{ scale: 0.6 }] }} />}
                    </Animated.View>
                </Animated.View>
            </TouchableOpacity>
        </View>
    );
};

export const Hero = ({ section = 'all', onCategorySelect = null, onFiltersChange = null }: { section?: string, onCategorySelect?: ((name: string | null) => void) | null, onFiltersChange?: ((filters: any) => void) | null }) => {
    const dispatch = useDispatch();
    const router = useRouter();
    const [isLoadingLocation, setIsLoadingLocation] = useState(false);
    const locationState = useSelector((state: any) => state.location);
    const { user } = useSelector((state: any) => state.user);
    const insets = useSafeAreaInsets();
    const { showAlert } = useAppUI();
    
    // Voice Search State
    const [searchQuery, setSearchQuery] = useState('');
    const [isVoiceModalVisible, setIsVoiceModalVisible] = useState(false);

    const handleSearch = (query: string, useReplace = false) => {
        if (query.trim()) {
            triggerHaptic('medium');
            if (useReplace) {
                // Replace prevents stack growth when navigating from voice search
                router.replace({ pathname: '/search' as any, params: { query: query.trim() } });
            } else {
                router.push({ pathname: '/search' as any, params: { query: query.trim() } });
            }
        }
    };
    
    // Fallback if no location exists
    const selectedTitle = locationState?.title || "Set Location";
    const selectedSubtitle = locationState?.subtitle || "Choose your delivery area...";
    const isModalVisible = locationState?.isLocationModalOpen || false;

    // Shared gesture constants
    const SCREEN_HEIGHT = Dimensions.get('window').height;
    const DISMISS_THRESHOLD = 120;

    // Smooth Animation states using Reanimated
    const slideAnim = useSharedValue(800);
    const backdropOpacity = useSharedValue(0);
    const [localVisible, setLocalVisible] = useState(isModalVisible);

    const backdropStyle = useAnimatedStyle(() => ({
        opacity: backdropOpacity.value,
    }));

    const sheetStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: slideAnim.value }],
    }));

    // Listen to Redux trigger points
    useEffect(() => {
        if (isModalVisible) {
            setLocalVisible(true);
            backdropOpacity.value = withTiming(1, { duration: 300 });
            slideAnim.value = withSpring(0, { 
                damping: 20,
                stiffness: 90,
                mass: 0.5,
            }); 
        } else {
            backdropOpacity.value = withTiming(0, { duration: 250 });
            slideAnim.value = withTiming(800, { duration: 250 }, () => {
                runOnJS(setLocalVisible)(false);
            });
        }
    }, [isModalVisible]);

    const handleCloseModal = () => {
        triggerHaptic('light');
        dispatch(closeLocationModal());
    };

    // Swipe-to-dismiss gesture for location modal
    const locationPanResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, gs) => gs.dy > 8,
            onPanResponderMove: (_, gs) => {
                if (gs.dy > 0) {
                    slideAnim.value = gs.dy;
                    backdropOpacity.value = Math.max(0, 1 - gs.dy / (SCREEN_HEIGHT * 0.5));
                }
            },
            onPanResponderRelease: (_, gs) => {
                if (gs.dy > DISMISS_THRESHOLD || gs.vy > 0.5) {
                    triggerHaptic('light');
                    backdropOpacity.value = withTiming(0, { duration: 250 });
                    slideAnim.value = withTiming(SCREEN_HEIGHT, { duration: 250 }, () => {
                        runOnJS(setLocalVisible)(false);
                    });
                    runOnJS(handleCloseModal)();
                } else {
                    slideAnim.value = withSpring(0, { damping: 25, stiffness: 300 });
                    backdropOpacity.value = withSpring(1);
                }
            },
        })
    ).current;

    const requestLocation = async () => {
        setIsLoadingLocation(true);
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                showAlert({ title: "Permission Denied", message: "Please allow location access in your phone settings to use this feature." });
                setIsLoadingLocation(false);
                return;
            }

            // Close modal and open map instantly — GPS will be fetched ON the map screen
            dispatch(closeLocationModal());
            router.push({ pathname: '/search/map', params: { useGPS: 'true' } });
        } catch (error) {
            console.error("Error fetching location:", error);
            showAlert({ title: "Error", message: "Could not fetch your current location." });
        } finally {
            setIsLoadingLocation(false);
        }
    };

    const { categories, loading: categoriesLoading } = useSelector((state: any) => state.category);
    
    useEffect(() => {
        dispatch(fetchCategories() as any);
    }, [dispatch]);

    const fallbackEmojis: any = {
        'North Indian': { emoji: '🍛', color: '#FFF3E0' },
        'South Indian': { emoji: '🥘', color: '#FFEBEE' },
        'Chinese': { emoji: '🍜', color: '#E8F5E9' },
        'Healthy': { emoji: '🥗', color: '#FFF8E1' },
        'Desserts': { emoji: '🍰', color: '#F3E5F5' },
        'Nasta': { emoji: '🥨', color: '#FFF3E0' },
        'default': { emoji: '🍽️', color: '#F5F5F5' }
    };

    const filters = ['Filters', 'Pure Veg', 'Fast Delivery', 'Under ₹200', 'Rating 4.0+'];

    // Pulse animation for offers badge
    const pulseAnim = useSharedValue(1);
    
    useEffect(() => {
        pulseAnim.value = withRepeat(
            withSequence(
                withTiming(1.1, { duration: 800 }),
                withTiming(1, { duration: 800 })
            ),
            -1,
            false
        );
    }, []);

    const pulseStyle = useAnimatedStyle(() => ({
        transform: [{ scale: pulseAnim.value }],
    }));

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour >= 6 && hour < 11) return 'Good morning ☀️';
        if (hour >= 11 && hour < 15) return 'Lunch time? 🍱';
        if (hour >= 15 && hour < 19) return 'Evening cravings? 🌆';
        return 'Late night hunger? 🌙';
    };


    const [selectedCategory, setSelectedCategory] = useState(-1);
    const [selectedFilter, setSelectedFilter] = useState(null);
    const [bannerIndex, setBannerIndex] = useState(0);
    const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
    const isAutoScrollPaused = useRef(false);

    const BANNER_WIDTH = Dimensions.get('window').width;
    const bannerListRef = useRef<FlatList>(null);

    // TODO: Replace with API data
    const banners = [
        { id: '1', title: 'Daily Tiffin,\nDelivered Fresh', subtitle: 'SUBSCRIPTION PLANS', colors: ['#E8500A', '#C94200', '#FF6D3A'], cta: 'Explore Plans', link: '/tiffin', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&q=80' },
        { id: '2', title: 'Items at\n50% Off', subtitle: 'LATE NIGHT HUNGER?', colors: ['#FF6B00', '#FF9A00', '#FFB347'], cta: 'Order Now', link: '/search', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80' },
        { id: '3', title: 'Free Delivery\non First Order', subtitle: 'NEW USER OFFER', colors: ['#8B5CF6', '#A855F7', '#C084FC'], cta: 'Claim Now', link: '/search', image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=400&q=80' },
        { id: '4', title: 'New Restaurants\nNear You', subtitle: 'EXPLORE FLAVORS', colors: ['#059669', '#10B981', '#34D399'], cta: 'Explore', link: '/search', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80' },
    ];

    // Auto-scroll banners
    useEffect(() => {
        const timer = setInterval(() => {
            if (isAutoScrollPaused.current) return;
            setBannerIndex(prev => {
                const next = (prev + 1) % banners.length;
                bannerListRef.current?.scrollToIndex({ index: next, animated: true });
                return next;
            });
        }, 3000);
        return () => clearInterval(timer);
    }, []);

    const handleCategoryPress = (index: number, name: string) => {
        triggerHaptic('selection');
        if (selectedCategory === index) {
            setSelectedCategory(-1);
            onCategorySelect?.(null);
        } else {
            setSelectedCategory(index);
            onCategorySelect?.(name);
        }
    };

    const renderTop = () => (
        <LinearGradient
            colors={['#FF6B6B', '#FF8A00', '#FFA500']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.heroTopGradient, { paddingTop: Math.max(insets.top, 10) }]}
        >
            {/* Enhanced Header with Location */}
            <View style={styles.headerContent}>
                <View style={styles.headerTopRow}>
                    {/* Location Section */}
                    <TouchableOpacity 
                        style={styles.locationSelector}
                        onPress={() => {
                            triggerHaptic('light');
                            dispatch(openLocationModal());
                        }}
                        activeOpacity={0.7}
                    >
                        <MapPin size={24} color="#FFFFFF" strokeWidth={2.5} />
                        <View style={styles.locationTextContainer}>
                            <View style={styles.locationTitleRow}>
                                <Text style={styles.locationTitle} numberOfLines={1}>
                                    {selectedTitle}
                                </Text>
                                <ChevronDown size={18} color="#FFFFFF" strokeWidth={3} />
                            </View>
                            <Text style={styles.locationSubtitle} numberOfLines={1}>
                                {selectedSubtitle}
                            </Text>
                        </View>
                    </TouchableOpacity>
                    
                    {/* Profile Icon */}
                    <TouchableOpacity 
                        style={styles.profileButton}
                        onPress={() => {
                            triggerHaptic('light');
                            if (user) {
                                router.push('/profile' as any);
                            } else {
                                router.push('/auth' as any);
                            }
                        }}
                    >
                        {user ? (
                            <View style={styles.profileIconContainer}>
                                <User size={22} color="#FFFFFF" strokeWidth={2.5} />
                            </View>
                        ) : (
                            <User size={22} color="#FFFFFF" strokeWidth={2.5} />
                        )}
                    </TouchableOpacity>
                </View>


                {/* Search Bar */}
                <SearchBar
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    editable={false}
                    onPress={() => {
                        triggerHaptic('light');
                        router.push('/search' as any);
                    }}
                    onMicPress={() => {
                        triggerHaptic('selection');
                        setIsVoiceModalVisible(true);
                    }}
                    onClear={() => {
                        setSearchQuery('');
                        triggerHaptic('light');
                    }}
                    onSubmit={handleSearch}
                />

                <VoiceSearchModal
                    visible={isVoiceModalVisible}
                    onClose={() => setIsVoiceModalVisible(false)}
                    autoStart={true}
                    onResult={(text) => {
                        setSearchQuery(text);
                        // Navigate to search with voice result — use push (home→search is one level)
                        setTimeout(() => handleSearch(text), 800);
                    }}
                />
            </View>

            {/* Promotional Banners — Horizontal Auto-scroll */}
            <View style={{ paddingHorizontal: 16, marginBottom: 4 }}>
                <View style={{ borderRadius: 16, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 }}>
                    <FlatList
                        ref={(ref) => { bannerListRef.current = ref; }}
                        data={banners}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        keyExtractor={(item) => item.id}
                        onScrollBeginDrag={() => { isAutoScrollPaused.current = true; }}
                        onScrollEndDrag={() => { setTimeout(() => { isAutoScrollPaused.current = false; }, 3000); }}
                        onMomentumScrollEnd={(e) => {
                            const idx = Math.round(e.nativeEvent.contentOffset.x / (BANNER_WIDTH - 32));
                            setBannerIndex(idx);
                        }}
                        renderItem={({ item }) => (
                            <TouchableOpacity activeOpacity={0.95} onPress={() => { triggerHaptic('light'); router.push(item.link as any); }} style={{ width: BANNER_WIDTH - 32 }}>
                                <LinearGradient
                                    colors={item.colors as [string, string, ...string[]]}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                    style={{ height: 170, position: 'relative', overflow: 'hidden', flexDirection: 'row' }}
                                >
                                    {/* Subtly patterned background using absolute elements */}
                                    <View style={{ position: 'absolute', inset: 0, opacity: 0.05, flexDirection: 'row', flexWrap: 'wrap' }}>
                                        {[...Array(60)].map((_, i) => <View key={i} style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: '#FFF', margin: 10 }} />)}
                                    </View>

                                    {/* Radial Glow Setup */}
                                    <View style={{ position: 'absolute', right: -30, top: '5%', width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(255,255,255,0.15)' }} />

                                    {/* Left Content (60%) */}
                                    <View style={{ width: '60%', padding: 20, justifyContent: 'center', zIndex: 10 }}>
                                        <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 6 }}>
                                            {item.subtitle}
                                        </Text>
                                        <Text style={{ color: '#FFFFFF', fontSize: 24, fontWeight: '800', lineHeight: 28, marginBottom: 12 }} numberOfLines={2}>
                                            {item.title}
                                        </Text>
                                        <View style={{ backgroundColor: '#1A1A1A', borderRadius: 24, paddingVertical: 8, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start' }}>
                                            <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '800', marginRight: 6 }}>{item.cta}</Text>
                                            <ChevronDown size={14} color="#FFF" style={{ transform: [{ rotate: '-90deg' }] }} strokeWidth={3} />
                                        </View>
                                    </View>

                                    {/* Right Image (40% - overflowing bottom) */}
                                    <View style={{ width: '40%', position: 'relative', zIndex: 5, justifyContent: 'flex-end', paddingBottom: -20, paddingRight: -10 }}>
                                        <Image 
                                            source={{ uri: item.image }} 
                                            style={{ position: 'absolute', right: -25, bottom: -20, width: 160, height: 160, borderRadius: 80, resizeMode: 'cover', transform: [{ scale: 1.1 }] }} 
                                        />
                                    </View>
                                </LinearGradient>
                            </TouchableOpacity>
                        )}
                    />
                    {/* Animated Pagination indicators */}
                    <View style={{ position: 'absolute', bottom: 12, left: 20, flexDirection: 'row', gap: 6 }}>
                        {banners.map((_, i) => (
                            <RNAnimated.View 
                                key={i}
                                style={{
                                    height: 6,
                                    borderRadius: 3,
                                    backgroundColor: bannerIndex === i ? '#FFFFFF' : 'rgba(255,255,255,0.4)',
                                    width: bannerIndex === i ? 20 : 6
                                }}
                            />
                        ))}
                    </View>
                </View>
            </View>
        </LinearGradient>
    );

    const renderSearch = () => null; // Search has been restored above the banner in renderTop

    const renderBottom = () => (
        <View style={{ backgroundColor: '#FFFFFF', paddingTop: 16, paddingBottom: 4 }}>
            {/* Category Row */}
            <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false} 
                style={styles.categoryScroll}
                contentContainerStyle={styles.categoryContent}
            >
                {/* All Categories Chip */}
                <TouchableOpacity 
                    activeOpacity={0.8}
                    style={styles.allCategoryChip}
                >
                    <View style={styles.allCategoryIcon}>
                        <SlidersHorizontal size={24} color="#4B5563" />
                    </View>
                    <Text style={styles.allCategoryText}>All</Text>
                </TouchableOpacity>

                <View style={{ flexDirection: 'row', gap: 16 }}>
                    {categoriesLoading && categories?.length === 0 ? (
                        <ActivityIndicator size="small" color="#FF8A00" style={{ marginLeft: 20 }} />
                    ) : (Array.isArray(categories) ? categories : []).map((cat: any, i: number) => {
                        const isActive = i === selectedCategory;
                        const emojiData = fallbackEmojis[cat.name] || fallbackEmojis['default'];
                        return (
                            <TouchableOpacity 
                                key={cat.id || i} 
                                style={styles.categoryChip}
                                onPress={() => handleCategoryPress(i, cat.name)}
                                activeOpacity={0.8}
                            >
                                <View 
                                    style={[
                                        styles.categoryIcon,
                                        {
                                            backgroundColor: emojiData.color,
                                            borderWidth: isActive ? 2 : 0,
                                            borderColor: '#FF8A00'
                                        }
                                    ]}
                                >
                                    {cat.image ? (
                                        <Image source={{ uri: cat.image }} style={{ width: 32, height: 32 }} />
                                    ) : (
                                        <Text style={{ fontSize: 32 }}>{emojiData.emoji}</Text>
                                    )}
                                </View>
                                <Text style={[
                                    styles.categoryText,
                                    {
                                        fontWeight: isActive ? '800' : '600',
                                        color: isActive ? '#FF8A00' : '#1C1C2E'
                                    }
                                ]}>
                                    {cat.name}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </ScrollView>

            {/* Filter Chips */}
            <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false} 
                style={styles.filterScroll}
                contentContainerStyle={styles.filterContent}
            >
                <View style={styles.filterPillsContainer}>
                    {filters.map((filter, i) => {
                        const isActive = selectedFilter === i;
                        const isFilterBtn = i === 0;
                        return (
                            <TouchableOpacity 
                                key={i}
                                onPress={() => {
                                    if (i === 0) {
                                        triggerHaptic('light');
                                        setIsFilterModalVisible(true);
                                    } else {
                                        triggerHaptic('selection');
                                        const newFilter = isActive ? null : i;
                                        setSelectedFilter(newFilter);
                                        // Emit quick filter to parent
                                        if (onFiltersChange) {
                                            onFiltersChange({ 
                                                quickFilter: newFilter ? filters[newFilter] : null,
                                                sort: selectedSort,
                                                choices: selectedChoices,
                                                cuisineIndices: selectedCuisines,
                                            });
                                        }
                                    }
                                }}
                                activeOpacity={0.7}
                                style={[
                                    styles.filterPill,
                                    {
                                        backgroundColor: isFilterBtn ? '#1C1C2E' : (isActive ? '#FFF3EE' : '#F5F5F5'),
                                        borderWidth: isActive && !isFilterBtn ? 1.5 : 0,
                                        borderColor: '#E8500A',
                                        marginRight: 8,
                                    }
                                ]}
                            >
                                {isFilterBtn && (
                                    <SlidersHorizontal size={13} color="#FFFFFF" strokeWidth={2.5} style={{ marginRight: 6 }} />
                                )}
                                <Text style={[
                                    styles.filterPillText,
                                    {
                                        color: isFilterBtn ? '#FFFFFF' : (isActive ? '#E8500A' : '#555555')
                                    }
                                ]}>
                                    {filter}
                                </Text>
                                {isFilterBtn && (
                                    <ChevronDown size={13} color="#FFFFFF" strokeWidth={2.5} style={{ marginLeft: 6 }} />
                                )}
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </ScrollView>

        </View>
    );

    const renderModal = () => (
        <Modal
            animationType="none"
            transparent={true}
            visible={localVisible}
            onRequestClose={handleCloseModal}
            statusBarTranslucent
        >
            <Animated.View style={[backdropStyle, styles.modalBackdrop]}>
                <TouchableOpacity 
                    onPress={handleCloseModal} 
                    style={styles.modalOverlay} 
                    activeOpacity={1} 
                />
                
                <Animated.View 
                    style={[sheetStyle, styles.modalSheet]}
                >
                    {/* Drag Handle — swipe down to close */}
                    <View 
                        {...locationPanResponder.panHandlers} 
                        style={[
                            styles.dragHandleContainer,
                            { backgroundColor: '#FFFFFF', borderTopLeftRadius: 28, borderTopRightRadius: 28 }
                        ]}
                    >
                        <View style={styles.dragHandle} />
                    </View>

                    {/* Modal Header */}
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Select Your Location</Text>
                        <TouchableOpacity 
                            onPress={handleCloseModal} 
                            style={styles.closeButton}
                            activeOpacity={0.7}
                        >
                            <X size={20} color="#03081F" strokeWidth={2.5} />
                        </TouchableOpacity>
                    </View>

                    {/* Search Bar */}
                    <View style={styles.searchSectionOuter}>
                        <TouchableOpacity 
                            onPress={() => {
                                dispatch(closeLocationModal());
                                router.push('/search/manual');
                            }}
                            style={styles.searchContainer}
                            activeOpacity={0.7}
                        >
                            <View style={styles.searchInner}>
                                <SearchIcon size={20} color="#FF8A00" strokeWidth={2.5} />
                                <Text style={styles.searchText}>
                                    Search for area, street name...
                                </Text>
                            </View>
                        </TouchableOpacity>
                    </View>

                    <ScrollView 
                        style={styles.modalScroll}
                        showsVerticalScrollIndicator={false}
                        bounces={true}
                        contentContainerStyle={{ paddingBottom: 40, paddingTop: 12 }}
                    >


                        {/* Current Location Action */}
                        <TouchableOpacity 
                            onPress={() => {
                                triggerHaptic('light');
                                requestLocation();
                            }}
                            disabled={isLoadingLocation}
                            style={styles.currentLocationAction}
                            activeOpacity={0.7}
                        >
                            <View style={styles.currentLocationIcon}>
                                {isLoadingLocation ? (
                                    <ActivityIndicator size="small" color="#FFF" />
                                ) : (
                                    <Navigation size={20} color="#FFF" strokeWidth={2.5} />
                                )}
                            </View>
                            <View style={styles.currentLocationTextContent}>
                                <Text style={styles.currentLocationTitle}>
                                    {isLoadingLocation ? 'Locating...' : 'Use current location'}
                                </Text>
                                <Text style={styles.currentLocationSubtitle}>
                                    {isLoadingLocation ? 'Fetching GPS data' : 'Using GPS to find you'}
                                </Text>
                            </View>
                        </TouchableOpacity>

                        {/* Saved Addresses */}
                        {!user ? (
                            <View style={styles.loggedOutContainer}>
                                <View style={styles.loggedOutIconContainer}>
                                     <View style={styles.loggedOutIconOverlay}>
                                         <View style={styles.loggedOutIconPulse} />
                                     </View>
                                     <View style={{ position: 'relative' }}>
                                         <SearchIcon size={44} color="#9CA3AF" strokeWidth={2} />
                                         <View style={styles.lockBadge}>
                                             <Lock size={12} color="#4B5563" fill="#4B5563" />
                                         </View>
                                     </View>
                                </View>
                                <Text style={styles.loggedOutTopText}>Looks like you're logged out</Text>
                                <Text style={styles.loggedOutMainText}>Please log in to see{"\n"}saved addresses</Text>
                                <TouchableOpacity 
                                    onPress={() => {
                                        triggerHaptic('light');
                                        dispatch(closeLocationModal());
                                        router.push('/auth' as any);
                                    }}
                                    style={styles.loginButton}
                                >
                                    <Text style={styles.loginButtonText}>Login to BringBite</Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <React.Fragment>
                                {/* Saved Addresses */}
                                {locationState.savedAddresses && locationState.savedAddresses.length > 0 && (
                                    <View style={{ marginTop: 8 }}>
                                        <Text style={styles.sectionLabel}>
                                            Saved Addresses
                                        </Text>
                                        {locationState.savedAddresses.map((addr) => {
                                            const isActive = locationState.lat === addr.lat && locationState.lng === addr.lng;
                                            const IconComponent = addr.title === 'Work' ? Briefcase : addr.title === 'Other' ? MapPin : Home;
                                            
                                            return (
                                                <TouchableOpacity
                                                    key={addr.id}
                                                    onPress={() => {
                                                        triggerHaptic('light');
                                                        dispatch(setLocation({
                                                            address: addr.address,
                                                            lat: addr.lat,
                                                            lng: addr.lng,
                                                            title: addr.title,
                                                            subtitle: addr.subtitle
                                                        }));
                                                    }}
                                                    style={[
                                                        styles.savedAddressItem,
                                                        isActive && { backgroundColor: 'rgba(255, 122, 0, 0.05)' }
                                                    ]}
                                                >
                                                    <View style={[
                                                        styles.savedAddressIcon,
                                                        { backgroundColor: isActive ? 'rgba(255, 138, 0, 0.1)' : '#F9FAFB' }
                                                    ]}>
                                                        <IconComponent size={18} color={isActive ? '#FF8A00' : '#6B7280'} />
                                                    </View>
                                                    <View style={{ flex: 1 }}>
                                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                            <Text style={[
                                                                styles.addressTitle,
                                                                { color: isActive ? '#FF8A00' : '#03081F' }
                                                            ]}>
                                                                {addr.title}
                                                            </Text>
                                                            {isActive && (
                                                                <View style={styles.activeBadge}>
                                                                    <Text style={styles.activeBadgeText}>Active</Text>
                                                                </View>
                                                            )}
                                                        </View>
                                                        <Text style={styles.addressSubtitle} numberOfLines={1}>
                                                            {addr.subtitle || addr.address}
                                                        </Text>
                                                    </View>
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </View>
                                )}

                                {/* Add New Address */}
                                <TouchableOpacity 
                                    onPress={() => {
                                        triggerHaptic('light');
                                        dispatch(closeLocationModal());
                                        router.push('/search/manual');
                                    }}
                                    style={styles.addNewAddress}
                                >
                                    <View style={styles.addIcon}>
                                        <Text style={styles.addIconText}>+</Text>
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={[styles.addressTitle, { color: '#03081F' }]}>Add new address</Text>
                                        <Text style={[styles.addressSubtitle, { color: '#9CA3AF' }]}>Search manually</Text>
                                    </View>
                                </TouchableOpacity>
                            </React.Fragment>
                        )}
                    </ScrollView>
                </Animated.View>
            </Animated.View>
        </Modal>
    );

    // ========== SPLIT-PANEL FILTER MODAL STATE ==========
    const [selectedSort, setSelectedSort] = useState(0);
    const [selectedChoices, setSelectedChoices] = useState<number[]>([]);
    const [selectedCuisines, setSelectedCuisines] = useState<number[]>([]);
    const [activeFilterTab, setActiveFilterTab] = useState(0); // 0=Sort, 1=Price, 2=Delivery, 3=Veg/Non-Veg

    // Price range filter state
    const [priceRange, setPriceRange] = useState<string | null>(null); // null | 'under99' | 'under199' | 'under299' | 'above299'

    // Delivery time filter state
    const [deliveryTimeFilter, setDeliveryTimeFilter] = useState<string | null>(null); // null | 'fast' | 'medium' | 'standard'

    // Veg/Non-Veg filter state
    const [vegFilter, setVegFilter] = useState<string | null>(null); // null | 'pureVeg' | 'nonVeg' | 'both'

    const toggleChoice = (idx: number) => {
        setSelectedChoices(prev => prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]);
    };
    const toggleCuisine = (idx: number) => {
        setSelectedCuisines(prev => prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]);
    };

    const activeFilterCount = 
        (selectedSort !== 0 ? 1 : 0) + 
        (priceRange ? 1 : 0) + 
        (deliveryTimeFilter ? 1 : 0) + 
        (vegFilter ? 1 : 0);

    // Filter tab definitions
    const filterTabs = [
        { key: 'sort', label: 'Sort' },
        { key: 'price', label: 'Rs 99 and under' },
        { key: 'delivery', label: 'Delivery time' },
        { key: 'veg', label: 'Veg/Non-Veg' },
    ];

    // Check if a tab has active selections
    const tabHasSelection = (tabIndex: number) => {
        switch (tabIndex) {
            case 0: return selectedSort !== 0;
            case 1: return priceRange !== null;
            case 2: return deliveryTimeFilter !== null;
            case 3: return vegFilter !== null;
            default: return false;
        }
    };

    // Swipe-to-dismiss gesture for filter modal
    const filterTranslateY = useSharedValue(0);
    const filterBackdropOp = useSharedValue(1);

    useEffect(() => {
        if (isFilterModalVisible) {
            filterTranslateY.value = 0;
            filterBackdropOp.value = 1;
        }
    }, [isFilterModalVisible]);

    const filterPanResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, gs) => gs.dy > 8,
            onPanResponderMove: (_, gs) => {
                if (gs.dy > 0) {
                    filterTranslateY.value = gs.dy;
                    filterBackdropOp.value = Math.max(0, 1 - gs.dy / (SCREEN_HEIGHT * 0.5));
                }
            },
            onPanResponderRelease: (_, gs) => {
                 if (gs.dy > DISMISS_THRESHOLD || gs.vy > 0.5) {
                    triggerHaptic('light');
                    filterTranslateY.value = withTiming(SCREEN_HEIGHT, { duration: 250 }, () => {
                        runOnJS(setIsFilterModalVisible)(false);
                    });
                    filterBackdropOp.value = withTiming(0, { duration: 250 });
                } else {
                    filterTranslateY.value = withSpring(0, { damping: 25, stiffness: 300 });
                    filterBackdropOp.value = withSpring(1);
                }
            },
        })
    ).current;

    const filterSheetAnimStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: filterTranslateY.value }],
    }));

    const filterBackdropAnimStyle = useAnimatedStyle(() => ({
        opacity: filterBackdropOp.value,
    }));

    // Radio Button Component
    const RadioButton = ({ selected, label, onPress }: { selected: boolean; label: string; onPress: () => void }) => (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.7}
            style={filterStyles.radioRow}
        >
            <View style={[
                filterStyles.radioOuter,
                selected && { borderColor: '#2E7D32' }
            ]}>
                {selected && <View style={filterStyles.radioInner} />}
            </View>
            <Text style={[
                filterStyles.radioLabel,
                selected && { fontWeight: '600', color: '#1C1C2E' }
            ]}>
                {label}
            </Text>
        </TouchableOpacity>
    );

    // Checkbox Component
    const CheckboxButton = ({ selected, label, onPress }: { selected: boolean; label: string; onPress: () => void }) => (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.7}
            style={filterStyles.radioRow}
        >
            <View style={[
                filterStyles.checkboxOuter,
                selected && { backgroundColor: '#2E7D32', borderColor: '#2E7D32' }
            ]}>
                {selected && <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>✓</Text>}
            </View>
            <Text style={[
                filterStyles.radioLabel,
                selected && { fontWeight: '600', color: '#1C1C2E' }
            ]}>
                {label}
            </Text>
        </TouchableOpacity>
    );

    // Render right panel content based on active tab
    const renderFilterPanelContent = () => {
        switch (activeFilterTab) {
            case 0: // Sort
                return (
                    <View style={filterStyles.panelContent}>
                        <Text style={filterStyles.panelTitle}>SORT BY</Text>
                        <RadioButton
                            selected={selectedSort === 0}
                            label="Relevance (Default)"
                            onPress={() => { triggerHaptic('selection'); setSelectedSort(0); }}
                        />
                        <RadioButton
                            selected={selectedSort === 1}
                            label="Delivery Time"
                            onPress={() => { triggerHaptic('selection'); setSelectedSort(1); }}
                        />
                        <RadioButton
                            selected={selectedSort === 2}
                            label="Rating"
                            onPress={() => { triggerHaptic('selection'); setSelectedSort(2); }}
                        />
                        <RadioButton
                            selected={selectedSort === 3}
                            label="Cost: Low to High"
                            onPress={() => { triggerHaptic('selection'); setSelectedSort(3); }}
                        />
                        <RadioButton
                            selected={selectedSort === 4}
                            label="Cost: High to Low"
                            onPress={() => { triggerHaptic('selection'); setSelectedSort(4); }}
                        />
                    </View>
                );

            case 1: // Price Range
                return (
                    <View style={filterStyles.panelContent}>
                        <Text style={filterStyles.panelTitle}>PRICE RANGE</Text>
                        <RadioButton
                            selected={priceRange === 'under99'}
                            label="Rs 99 and under"
                            onPress={() => { triggerHaptic('selection'); setPriceRange(priceRange === 'under99' ? null : 'under99'); }}
                        />
                        <RadioButton
                            selected={priceRange === 'under199'}
                            label="Rs 100 to Rs 199"
                            onPress={() => { triggerHaptic('selection'); setPriceRange(priceRange === 'under199' ? null : 'under199'); }}
                        />
                        <RadioButton
                            selected={priceRange === 'under299'}
                            label="Rs 200 to Rs 299"
                            onPress={() => { triggerHaptic('selection'); setPriceRange(priceRange === 'under299' ? null : 'under299'); }}
                        />
                        <RadioButton
                            selected={priceRange === 'above299'}
                            label="Rs 300 and above"
                            onPress={() => { triggerHaptic('selection'); setPriceRange(priceRange === 'above299' ? null : 'above299'); }}
                        />
                    </View>
                );

            case 2: // Delivery Time
                return (
                    <View style={filterStyles.panelContent}>
                        <Text style={filterStyles.panelTitle}>DELIVERY TIME</Text>
                        <RadioButton
                            selected={deliveryTimeFilter === 'fast'}
                            label="Under 20 mins"
                            onPress={() => { triggerHaptic('selection'); setDeliveryTimeFilter(deliveryTimeFilter === 'fast' ? null : 'fast'); }}
                        />
                        <RadioButton
                            selected={deliveryTimeFilter === 'medium'}
                            label="20 - 30 mins"
                            onPress={() => { triggerHaptic('selection'); setDeliveryTimeFilter(deliveryTimeFilter === 'medium' ? null : 'medium'); }}
                        />
                        <RadioButton
                            selected={deliveryTimeFilter === 'standard'}
                            label="30 - 45 mins"
                            onPress={() => { triggerHaptic('selection'); setDeliveryTimeFilter(deliveryTimeFilter === 'standard' ? null : 'standard'); }}
                        />
                        <RadioButton
                            selected={deliveryTimeFilter === 'any'}
                            label="Any time"
                            onPress={() => { triggerHaptic('selection'); setDeliveryTimeFilter(deliveryTimeFilter === 'any' ? null : 'any'); }}
                        />
                    </View>
                );

            case 3: // Veg/Non-Veg
                return (
                    <View style={filterStyles.panelContent}>
                        <Text style={filterStyles.panelTitle}>DIETARY</Text>
                        <CheckboxButton
                            selected={vegFilter === 'pureVeg'}
                            label="Pure Veg"
                            onPress={() => { triggerHaptic('selection'); setVegFilter(vegFilter === 'pureVeg' ? null : 'pureVeg'); }}
                        />
                        <CheckboxButton
                            selected={vegFilter === 'nonVeg'}
                            label="Non Veg"
                            onPress={() => { triggerHaptic('selection'); setVegFilter(vegFilter === 'nonVeg' ? null : 'nonVeg'); }}
                        />
                        <CheckboxButton
                            selected={vegFilter === 'both'}
                            label="Both"
                            onPress={() => { triggerHaptic('selection'); setVegFilter(vegFilter === 'both' ? null : 'both'); }}
                        />
                    </View>
                );

            default:
                return null;
        }
    };

    const renderFilterModal = () => (
        <Modal
            animationType="slide"
            transparent={true}
            visible={isFilterModalVisible}
            onRequestClose={() => setIsFilterModalVisible(false)}
            statusBarTranslucent
        >
            <Animated.View style={[filterBackdropAnimStyle, styles.filterModalBackdrop]}>
                <TouchableOpacity 
                    onPress={() => setIsFilterModalVisible(false)} 
                    style={styles.modalOverlay} 
                    activeOpacity={1} 
                />
                <Animated.View style={[filterSheetAnimStyle, styles.filterSheet]}>
                    {/* Drag Handle */}
                    <View {...filterPanResponder.panHandlers} style={styles.filterDragHandleContainer}>
                        <View style={styles.filterDragHandle} />
                    </View>

                    {/* Header */}
                    <View style={filterStyles.header}>
                        <Text style={filterStyles.headerTitle}>Filter</Text>
                        <TouchableOpacity 
                            onPress={() => { triggerHaptic('light'); setIsFilterModalVisible(false); }} 
                            activeOpacity={0.7}
                            style={filterStyles.closeBtn}
                        >
                            <X size={18} color="#999999" strokeWidth={2.5} />
                        </TouchableOpacity>
                    </View>

                    {/* Split Panel Body */}
                    <View style={filterStyles.splitContainer}>
                        {/* Left Sidebar */}
                        <View style={filterStyles.sidebar}>
                            {filterTabs.map((tab, index) => {
                                const isActive = activeFilterTab === index;
                                const hasSelection = tabHasSelection(index);
                                return (
                                    <TouchableOpacity
                                        key={tab.key}
                                        onPress={() => {
                                            triggerHaptic('selection');
                                            setActiveFilterTab(index);
                                        }}
                                        activeOpacity={0.7}
                                        style={[
                                            filterStyles.sidebarItem,
                                            isActive && filterStyles.sidebarItemActive,
                                        ]}
                                    >
                                        {isActive && <View style={filterStyles.activeIndicator} />}
                                        <Text style={[
                                            filterStyles.sidebarText,
                                            isActive && filterStyles.sidebarTextActive,
                                        ]}>
                                            {tab.label}
                                        </Text>
                                        {hasSelection && (
                                            <View style={filterStyles.selectionDot} />
                                        )}
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        {/* Right Content Panel */}
                        <ScrollView 
                            style={filterStyles.rightPanel} 
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={{ paddingBottom: 40 }}
                        >
                            {renderFilterPanelContent()}
                        </ScrollView>
                    </View>

                    {/* Footer */}
                    <View style={[filterStyles.footer, { paddingBottom: Math.max(16, insets.bottom) }]}>
                        <TouchableOpacity 
                            onPress={() => {
                                triggerHaptic('medium');
                                setSelectedSort(0);
                                setPriceRange(null);
                                setDeliveryTimeFilter(null);
                                setVegFilter(null);
                                setSelectedChoices([]);
                                setSelectedCuisines([]);
                                setSelectedFilter(null);
                                if (onFiltersChange) {
                                    onFiltersChange({ quickFilter: null, sort: 0, choices: [], cuisines: [], priceRange: null, deliveryTime: null, vegFilter: null });
                                }
                            }}
                            activeOpacity={0.7}
                            style={filterStyles.clearBtn}
                        >
                            <Text style={filterStyles.clearBtnText}>Clear Filters</Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            onPress={() => {
                                triggerHaptic('medium');
                                setIsFilterModalVisible(false);

                                if (onFiltersChange) {
                                    onFiltersChange({
                                        quickFilter: selectedFilter ? filters[selectedFilter] : null,
                                        sort: selectedSort,
                                        choices: vegFilter === 'pureVeg' ? ['Pure Veg'] : vegFilter === 'nonVeg' ? ['Non Veg'] : [],
                                        cuisines: selectedCuisines.map(i => ['North Indian', 'South Indian', 'Chinese', 'Italian', 'Fast Food', 'Desserts', 'Beverages', 'Healthy', 'Street Food', 'Biryani', 'Pizza', 'Burgers'][i]),
                                        priceRange,
                                        deliveryTime: deliveryTimeFilter,
                                        vegFilter,
                                    });
                                }
                            }}
                            activeOpacity={0.8}
                            style={filterStyles.applyBtn}
                        >
                            <Text style={filterStyles.applyBtnText}>Apply</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </Animated.View>
        </Modal>
    );

    let content = null;
    if (section === 'top') {
        content = <>{renderTop()}{renderModal()}</>;
    } else if (section === 'search') {
        content = renderSearch();
    } else if (section === 'bottom') {
        content = <>{renderBottom()}{renderFilterModal()}</>;
    } else {
        content = (
            <View>
                {renderTop()}
                {renderSearch()}
                {renderBottom()}
                {renderModal()}
                {renderFilterModal()}
            </View>
        );
    }

    return content;
};

const styles = StyleSheet.create({
    heroTopGradient: {
        paddingBottom: 20,
    },
    headerContent: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 16,
    },
    headerTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    locationSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 24,
        marginRight: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    locationTextContainer: {
        flex: 1,
        marginLeft: 10,
    },
    locationTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    locationTitle: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '800',
        letterSpacing: -0.2,
        marginRight: 4,
    },
    locationSubtitle: {
        color: 'rgba(255,255,255,0.85)',
        fontSize: 12,
        fontWeight: '500',
        marginTop: 2,
    },
    profileButton: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 9999,
        padding: 10,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    profileIconContainer: {
        position: 'relative',
    },
    onlineIndicator: {
        position: 'absolute',
        top: -4,
        right: -4,
        width: 12,
        height: 12,
        backgroundColor: '#4ADE80',
        borderRadius: 6,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    categoryScroll: {
        marginBottom: 20,
    },
    categoryContent: {
        paddingHorizontal: 16,
        alignItems: 'center',
    },
    allCategoryChip: {
        alignItems: 'center',
        marginRight: 16,
    },
    allCategoryIcon: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#F3F4F6',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 6,
    },
    allCategoryText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#4B5563',
    },
    categoryChip: {
        alignItems: 'center',
    },
    categoryIcon: {
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 6,
    },
    categoryText: {
        fontSize: 12,
    },
    filterScroll: {
        marginBottom: 12,
    },
    filterContent: {
        paddingHorizontal: 16,
    },
    filterPillsContainer: {
        flexDirection: 'row',
    },
    filterPill: {
        height: 34,
        paddingHorizontal: 14,
        borderRadius: 100,
        flexDirection: 'row',
        alignItems: 'center',
    },
    filterPillText: {
        fontSize: 13,
        fontWeight: '600',
    },
    modalBackdrop: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalOverlay: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
    },
    modalSheet: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        position: 'relative',
        width: '100%',
        height: '75%',
    },
    dragHandleContainer: {
        alignItems: 'center',
        paddingTop: 12,
        paddingBottom: 8,
    },
    dragHandle: {
        width: 48,
        height: 6,
        backgroundColor: '#D1D5DB',
        borderRadius: 3,
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: '900',
        color: '#03081F',
    },
    closeButton: {
        backgroundColor: '#F3F4F6',
        padding: 10,
        borderRadius: 9999,
    },
    searchSectionOuter: {
        paddingHorizontal: 20,
        paddingBottom: 4,
    },
    searchContainer: {
        paddingVertical: 12,
    },
    searchInner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    searchText: {
        flex: 1,
        marginLeft: 12,
        fontSize: 15,
        fontWeight: '600',
        color: '#9CA3AF',
    },
    modalScroll: {
        flex: 1,
    },
    currentLocationAction: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 20,
        backgroundColor: 'rgba(255, 122, 0, 0.05)',
        marginHorizontal: 20,
        borderRadius: 16,
        marginBottom: 16,
    },
    currentLocationIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#FF8A00',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    currentLocationTextContent: {
        flex: 1,
    },
    currentLocationTitle: {
        fontSize: 16,
        fontWeight: '900',
        color: '#E8500A',
        marginBottom: 4,
    },
    currentLocationSubtitle: {
        fontSize: 13,
        fontWeight: '500',
        color: '#6B7280',
    },
    loggedOutContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 56,
        paddingHorizontal: 24,
        marginTop: 16,
    },
    loggedOutIconContainer: {
        width: 112,
        height: 112,
        backgroundColor: '#F9FAFB',
        borderRadius: 56,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#F3F4F6',
        position: 'relative',
        overflow: 'hidden',
    },
    loggedOutIconOverlay: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(229, 231, 235, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    loggedOutIconPulse: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderStyle: 'dashed',
        position: 'absolute',
    },
    lockBadge: {
        position: 'absolute',
        top: -4,
        right: -4,
        backgroundColor: '#FFFFFF',
        padding: 4,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    loggedOutTopText: {
        color: '#9CA3AF',
        fontWeight: '700',
        fontSize: 14,
        marginBottom: 4,
    },
    loggedOutMainText: {
        color: '#03081F',
        fontWeight: '900',
        fontSize: 20,
        marginBottom: 24,
        textAlign: 'center',
        letterSpacing: -0.5,
        lineHeight: 24,
    },
    loginButton: {
        backgroundColor: '#FF8A00',
        paddingHorizontal: 32,
        paddingVertical: 14,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loginButtonText: {
        color: '#FFFFFF',
        fontWeight: '900',
        fontSize: 12,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    sectionLabel: {
        fontSize: 11,
        fontWeight: '900',
        letterSpacing: 1.5,
        color: '#9CA3AF',
        textTransform: 'uppercase',
        paddingHorizontal: 20,
        paddingVertical: 12,
    },
    savedAddressItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F9FAFB',
    },
    savedAddressIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    addressTitle: {
        fontSize: 15,
        fontWeight: '700',
    },
    activeBadge: {
        backgroundColor: 'rgba(255, 138, 0, 0.15)',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 9999,
        marginLeft: 8,
    },
    activeBadgeText: {
        fontSize: 9,
        fontWeight: '900',
        color: '#FF8A00',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    addressSubtitle: {
        fontSize: 12,
        fontWeight: '500',
        color: '#6B7280',
        marginTop: 2,
    },
    addNewAddress: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        marginTop: 8,
    },
    addIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F9FAFB',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderStyle: 'dashed',
    },
    addIconText: {
        fontSize: 18,
        color: '#9CA3AF',
    },
    filterModalBackdrop: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    filterSheet: {
        height: '85%',
        width: '100%',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        backgroundColor: '#FFFFFF',
        position: 'relative',
    },
    filterDragHandleContainer: {
        alignItems: 'center',
        paddingTop: 12,
        paddingBottom: 4,
    },
    filterDragHandle: {
        width: 40,
        height: 4,
        backgroundColor: '#DDDDDD',
        borderRadius: 2,
    },
});

// ========== SPLIT-PANEL FILTER MODAL STYLES ==========
const filterStyles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1C1C2E',
    },
    closeBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#F5F5F5',
        alignItems: 'center',
        justifyContent: 'center',
    },
    splitContainer: {
        flex: 1,
        flexDirection: 'row',
    },
    sidebar: {
        width: 140,
        backgroundColor: '#F7F7F7',
        borderRightWidth: 1,
        borderRightColor: '#EEEEEE',
    },
    sidebarItem: {
        paddingVertical: 18,
        paddingHorizontal: 16,
        position: 'relative',
    },
    sidebarItemActive: {
        backgroundColor: '#FFFFFF',
    },
    activeIndicator: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 3,
        backgroundColor: '#E8500A',
        borderTopRightRadius: 2,
        borderBottomRightRadius: 2,
    },
    sidebarText: {
        fontSize: 13,
        fontWeight: '500',
        color: '#666666',
        lineHeight: 18,
    },
    sidebarTextActive: {
        fontWeight: '700',
        color: '#E8500A',
    },
    selectionDot: {
        position: 'absolute',
        top: 12,
        right: 12,
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#E8500A',
    },
    rightPanel: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    panelContent: {
        padding: 20,
    },
    panelTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#888888',
        letterSpacing: 1,
        marginBottom: 20,
    },
    radioRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
    },
    radioOuter: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        borderColor: '#CCCCCC',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
    },
    radioInner: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#2E7D32',
    },
    radioLabel: {
        fontSize: 15,
        fontWeight: '400',
        color: '#555555',
    },
    checkboxOuter: {
        width: 22,
        height: 22,
        borderRadius: 4,
        borderWidth: 2,
        borderColor: '#CCCCCC',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        backgroundColor: '#FFFFFF',
        gap: 12,
    },
    clearBtn: {
        flex: 1,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },
    clearBtnText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#666666',
    },
    applyBtn: {
        flex: 1.2,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#E8500A',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#E8500A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
    },
    applyBtnText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#FFFFFF',
    },
});

