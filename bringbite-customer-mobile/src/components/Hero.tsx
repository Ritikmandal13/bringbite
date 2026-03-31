import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, FlatList, TouchableOpacity, Modal, TextInput, ActivityIndicator, Alert, ImageBackground, Image, PanResponder, Dimensions, AppState, Linking, Animated as RNAnimated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming, runOnJS, withRepeat, withSequence, interpolateColor } from 'react-native-reanimated';
import { MapPin, Search as SearchIcon, ChevronDown, Navigation, X, Clock, Users, Star, User, Home, Briefcase, Lock, Zap, TrendingUp, Percent, SlidersHorizontal, Mic } from 'lucide-react-native';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { Input } from './Input';
import { useSelector, useDispatch } from 'react-redux';
import { setLocation, openLocationModal, closeLocationModal, setHasInitiatedLocationFlow } from '../store/slices/locationSlice';
import triggerHaptic from '../utils/haptics';
import { SearchBar } from './Search/SearchBar';
import { VoiceSearchModal } from './Search/VoiceSearchModal';

const LocationToggleRow = ({ onRequestLocation }) => {
    const locationState = useSelector((state: any) => state.location);
    const isSplashAnimationComplete = locationState?.isSplashAnimationComplete || false;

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
            Alert.alert(
                "Permission Required", 
                "You have denied location access. Please enable it in your phone's Settings to continue.",
                [
                    { text: "Cancel", style: "cancel" },
                    { text: "Open Settings", onPress: () => Linking.openSettings() }
                ]
            );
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

    if (toggleState === 'on' || !isSplashAnimationComplete) return null;

    return (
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

export const Hero = ({ section = 'all', onCategorySelect = null }: { section?: string, onCategorySelect?: ((name: string | null) => void) | null }) => {
    const dispatch = useDispatch();
    const router = useRouter();
    const [isLoadingLocation, setIsLoadingLocation] = useState(false);
    const locationState = useSelector((state: any) => state.location);
    const { user } = useSelector((state: any) => state.user);
    const insets = useSafeAreaInsets();
    
    // Voice Search State
    const [searchQuery, setSearchQuery] = useState('');
    const [isVoiceModalVisible, setIsVoiceModalVisible] = useState(false);

    const handleSearch = (query: string) => {
        if (query.trim()) {
            triggerHaptic('medium');
            router.push({ pathname: '/search', params: { query: query.trim() } });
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
                Alert.alert("Permission Denied", "Please allow location access in your phone settings to use this feature.");
                setIsLoadingLocation(false);
                return;
            }

            // Close modal and open map instantly — GPS will be fetched ON the map screen
            dispatch(closeLocationModal());
            router.push({ pathname: '/map-location', params: { useGPS: 'true' } });
        } catch (error) {
            console.error("Error fetching location:", error);
            Alert.alert("Error", "Could not fetch your current location.");
        } finally {
            setIsLoadingLocation(false);
        }
    };

    // Quick action buttons
    // TODO: Replace with API data
    const categories = [
        { name: 'Burgers', image: require('../../assets/images/cat_burger_round.png'), color: '#FFF3E0' },
        { name: 'Pizza', image: require('../../assets/images/cat_pizza_round.png'), color: '#FFEBEE' },
        { name: 'Biryani', image: require('../../assets/images/cat_biryani_round.png'), color: '#E8F5E9' },
        { name: 'Rolls', image: require('../../assets/images/cat_street_food_round.png'), color: '#FFF8E1' },
        { name: 'Desserts', image: require('../../assets/images/cat_sweets_round.png'), color: '#F3E5F5' },
        { name: 'Drinks', image: require('../../assets/images/cat_coffee_round.png'), color: '#E3F2FD' },
    ];

    const filters = ['Filters', 'New to you', 'Schedule', 'Under ₹200', 'Rating 4.0+'];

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
            className="pb-5"
            style={{ paddingTop: Math.max(insets.top, 10) }}
        >
            {/* Enhanced Header with Location */}
            <View className="px-4 pt-3 pb-4">
                <View className="flex-row items-center justify-between mb-4">
                    {/* Location Section */}
                    <TouchableOpacity 
                        className="flex-row items-center gap-2 flex-1 px-1 py-2 mr-3"
                        onPress={() => {
                            triggerHaptic('light');
                            dispatch(openLocationModal());
                        }}
                        activeOpacity={0.7}
                    >
                        <MapPin size={24} color="#FFFFFF" strokeWidth={2.5} />
                        <View className="flex-1">
                            <View className="flex-row items-center gap-1.5">
                                <Text className="text-white text-[18px] font-black tracking-tight" numberOfLines={1}>
                                    {selectedTitle}
                                </Text>
                                <ChevronDown size={18} color="#FFFFFF" strokeWidth={3} />
                            </View>
                            <Text className="text-white/90 text-[13px] font-medium mt-0.5" numberOfLines={1}>
                                {selectedSubtitle}
                            </Text>
                        </View>
                    </TouchableOpacity>
                    
                    {/* Profile Icon */}
                    <TouchableOpacity 
                        className="bg-white/20 rounded-full p-2.5 border border-white/30"
                        onPress={() => {
                            triggerHaptic('light');
                            if (user) {
                                router.push('/profile');
                            } else {
                                router.push('/auth');
                            }
                        }}
                    >
                        {user ? (
                            <View className="relative">
                                <User size={22} color="#FFFFFF" strokeWidth={2.5} />
                                {/* Online indicator */}
                                <View className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-transparent" />
                            </View>
                        ) : (
                            <User size={22} color="#FFFFFF" strokeWidth={2.5} />
                        )}
                    </TouchableOpacity>
                </View>


                {/* Search Bar & Voice Search */}
                <SearchBar
                    value={searchQuery}
                    onChangeText={setSearchQuery}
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
                    onResult={(text) => {
                        setSearchQuery(text);
                        // TODO: Connect to backend search API with recognized text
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
        <View className="bg-white pt-4 pb-1">
            {/* Category Row */}
            <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false} 
                className="mb-5"
                contentContainerStyle={{ paddingHorizontal: 16, alignItems: 'center' }}
            >
                {/* All Categories Chip */}
                <TouchableOpacity 
                    activeOpacity={0.8}
                    style={{ alignItems: 'center', marginRight: 16 }}
                >
                    <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
                        <SlidersHorizontal size={24} color="#4B5563" />
                    </View>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#4B5563' }}>All</Text>
                </TouchableOpacity>

                <View className="flex-row gap-4">
                    {categories.map((cat, i) => {
                        const isActive = i === selectedCategory;
                        return (
                            <TouchableOpacity 
                                key={i} 
                                style={{ alignItems: 'center' }}
                                onPress={() => handleCategoryPress(i, cat.name)}
                                activeOpacity={0.8}
                            >
                                <View 
                                    style={{
                                        width: 60, height: 60, borderRadius: 30, 
                                        backgroundColor: cat.color, alignItems: 'center', justifyContent: 'center',
                                        marginBottom: 6,
                                        borderWidth: isActive ? 2 : 0,
                                        borderColor: '#FF8A00'
                                    }}
                                >
                                    <Image
                                        source={typeof cat.image === 'string' ? { uri: cat.image } : cat.image}
                                        style={{ width: 40, height: 40, borderRadius: 20 }}
                                        resizeMode="cover"
                                    />
                                </View>
                                <Text style={{ fontSize: 12, fontWeight: isActive ? '800' : '600', color: isActive ? '#FF8A00' : '#1C1C2E' }}>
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
                className="mb-3"
                contentContainerStyle={{ paddingHorizontal: 16 }}
            >
                <View className="flex-row gap-2">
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
                                        setSelectedFilter(isActive ? null : i);
                                    }
                                }}
                                activeOpacity={0.7}
                                style={{
                                    height: 34,
                                    paddingHorizontal: 14,
                                    borderRadius: 100,
                                    backgroundColor: isFilterBtn ? '#1C1C2E' : (isActive ? '#FFF3EE' : '#F5F5F5'),
                                    borderWidth: isActive && !isFilterBtn ? 1.5 : 0,
                                    borderColor: '#E8500A',
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    gap: 6,
                                }}
                            >
                                {isFilterBtn && (
                                    <SlidersHorizontal size={13} color="#FFFFFF" strokeWidth={2.5} />
                                )}
                                <Text style={{ 
                                    fontSize: 13, 
                                    fontWeight: '600', 
                                    color: isFilterBtn ? '#FFFFFF' : (isActive ? '#E8500A' : '#555555')
                                }}>
                                    {filter}
                                </Text>
                                {isFilterBtn && (
                                    <ChevronDown size={13} color="#FFFFFF" strokeWidth={2.5} />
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
            <Animated.View style={[backdropStyle]} className="flex-1 justify-end bg-black/50">
                <TouchableOpacity 
                    onPress={handleCloseModal} 
                    className="absolute inset-0" 
                    activeOpacity={1} 
                />
                
                <Animated.View 
                    style={[sheetStyle]} 
                    className="bg-white rounded-t-[28px] shadow-2xl relative w-full h-[75%]"
                >
                    {/* Drag Handle — swipe down to close */}
                    <View {...locationPanResponder.panHandlers} className="items-center pt-3 pb-2">
                        <View className="w-12 h-1.5 bg-gray-300 rounded-full" />
                    </View>

                    {/* Modal Header */}
                    <View className="flex-row items-center justify-between px-5 pt-2 pb-4 border-b border-gray-100">
                        <Text className="text-[22px] font-black text-dark">Select Your Location</Text>
                        <TouchableOpacity 
                            onPress={handleCloseModal} 
                            className="bg-gray-100 p-2.5 rounded-full"
                            activeOpacity={0.7}
                        >
                            <X size={20} color="#03081F" strokeWidth={2.5} />
                        </TouchableOpacity>
                    </View>

                    {/* Search Bar */}
                    <TouchableOpacity 
                        onPress={() => {
                            dispatch(closeLocationModal());
                            router.push('/manual-search');
                        }}
                        className="px-5 py-4"
                        activeOpacity={0.7}
                    >
                        <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-2xl px-4 py-4">
                            <SearchIcon size={20} color="#FF8A00" strokeWidth={2} />
                            <Text className="flex-1 ml-3 text-[15px] font-medium text-gray-400">
                                Search for area, street name...
                            </Text>
                        </View>
                    </TouchableOpacity>

                    <ScrollView 
                        className="flex-1"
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
                            className="flex-row items-center px-5 py-5 bg-orange-50/50 mx-5 rounded-2xl mb-4"
                            activeOpacity={0.7}
                        >
                            <View className="w-12 h-12 rounded-full bg-orange-500 items-center justify-center mr-4 flex-shrink-0">
                                {isLoadingLocation ? (
                                    <ActivityIndicator size="small" color="#FFF" />
                                ) : (
                                    <Navigation size={20} color="#FFF" strokeWidth={2.5} />
                                )}
                            </View>
                            <View className="flex-1">
                                <Text className="text-[16px] font-black text-orange-600 mb-1">
                                    {isLoadingLocation ? 'Locating...' : 'Use current location'}
                                </Text>
                                <Text className="text-[13px] font-medium text-gray-500">
                                    {isLoadingLocation ? 'Fetching GPS data' : 'Using GPS to find you'}
                                </Text>
                            </View>
                        </TouchableOpacity>

                        {/* Saved Addresses */}
                        {!user ? (
                            <View className="flex-1 items-center justify-center py-14 px-6 mt-4">
                                <View className="w-28 h-28 bg-gray-50 rounded-full items-center justify-center mb-5 border border-gray-100 shadow-inner relative overflow-hidden">
                                     <View className="absolute inset-0 bg-gray-200/20 items-center justify-center">
                                         {/* Map texture emulation or grid lines can be skipped, but overlapping looks good */}
                                         <View className="w-20 h-20 rounded-full border border-gray-200 border-dashed absolute" />
                                     </View>
                                     <View className="relative">
                                         <SearchIcon size={44} color="#9CA3AF" strokeWidth={2} />
                                         <View className="absolute -top-1 right-[-4px] bg-white p-1 rounded-md border border-gray-200 shadow-sm">
                                             <Lock size={12} color="#4B5563" fill="#4B5563" />
                                         </View>
                                     </View>
                                </View>
                                <Text className="text-gray-400 font-bold text-sm mb-1">Looks like you're logged out</Text>
                                <Text className="text-dark font-black text-xl mb-6 text-center tracking-tight leading-6">Please log in to see{"\n"}saved addresses</Text>
                                <TouchableOpacity 
                                    onPress={() => {
                                        triggerHaptic('light');
                                        dispatch(closeLocationModal());
                                        router.push('/auth');
                                    }}
                                    className="bg-[#FF8A00] px-8 py-3.5 rounded-2xl shadow-md shadow-orange-100 items-center justify-center"
                                >
                                    <Text className="text-white font-extrabold text-xs uppercase tracking-widest">Login to BringBite</Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <React.Fragment>
                                {/* Saved Addresses */}
                                {locationState.savedAddresses && locationState.savedAddresses.length > 0 && (
                                    <View className="mt-2">
                                        <Text className="text-[11px] font-black tracking-widest text-gray-400 uppercase px-5 py-3">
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
                                                    className={`flex-row items-center px-5 py-4 border-b border-gray-50 ${isActive ? 'bg-orange-50/50' : ''}`}
                                                >
                                                    <View className={`w-10 h-10 rounded-full items-center justify-center mr-4 flex-shrink-0 ${isActive ? 'bg-primary/10' : 'bg-gray-50'}`}>
                                                        <IconComponent size={18} color={isActive ? '#FF8A00' : '#6B7280'} />
                                                    </View>
                                                    <View className="flex-1">
                                                        <View className="flex-row items-center gap-2">
                                                            <Text className={`text-[15px] font-bold ${isActive ? 'text-primary' : 'text-dark'}`}>
                                                                {addr.title}
                                                            </Text>
                                                            {isActive && (
                                                                <View className="bg-primary/15 px-2 py-0.5 rounded-full">
                                                                    <Text className="text-[9px] font-black text-primary uppercase tracking-wider">Active</Text>
                                                                </View>
                                                            )}
                                                        </View>
                                                        <Text className="text-[12px] font-medium text-gray-500 mt-0.5" numberOfLines={1}>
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
                                        router.push('/manual-search');
                                    }}
                                    className="flex-row items-center px-5 py-4 mt-2"
                                >
                                    <View className="w-10 h-10 rounded-full bg-gray-50 items-center justify-center mr-4 flex-shrink-0 border border-dashed border-gray-300">
                                        <Text className="text-lg text-gray-400">+</Text>
                                    </View>
                                    <View className="flex-1">
                                        <Text className="text-[15px] font-bold text-dark">Add new address</Text>
                                        <Text className="text-[12px] font-medium text-gray-400">Search manually</Text>
                                    </View>
                                </TouchableOpacity>
                            </React.Fragment>
                        )}
                    </ScrollView>
                </Animated.View>
            </Animated.View>
        </Modal>
    );

    // State exactly local to the modal (simulate selected states for UI demo)
    const [selectedSort, setSelectedSort] = useState(0);
    const [selectedChoices, setSelectedChoices] = useState([0]); // Pure Veg Active
    const [selectedCuisines, setSelectedCuisines] = useState([0, 10]); // North Indian, Pizza Active

    const toggleChoice = (idx) => {
        setSelectedChoices(prev => prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]);
    };
    const toggleCuisine = (idx) => {
        setSelectedCuisines(prev => prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]);
    };

    const activeFilterCount = (selectedSort !== 0 ? 1 : 0) + selectedChoices.length + selectedCuisines.length;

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

    const renderFilterModal = () => (
        <Modal
            animationType="slide"
            transparent={true}
            visible={isFilterModalVisible}
            onRequestClose={() => setIsFilterModalVisible(false)}
            statusBarTranslucent
        >
            <Animated.View style={[filterBackdropAnimStyle]} className="flex-1 justify-end bg-black/50">
                <TouchableOpacity 
                    onPress={() => setIsFilterModalVisible(false)} 
                    className="absolute inset-0" 
                    activeOpacity={1} 
                />
                <Animated.View style={[filterSheetAnimStyle, { height: '85%', width: '100%', borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: '#FFFFFF', overflow: 'hidden' }]} className="shadow-2xl relative">
                    {/* Drag Handle — swipe down to close */}
                    <View {...filterPanResponder.panHandlers} className="items-center pt-3 pb-4">
                        <View className="w-[40px] h-[4px] bg-[#DDDDDD] rounded-full" />
                    </View>

                    {/* Header */}
                    <View className="flex-row items-center justify-between px-5 pb-4 border-b border-[#F0F0F0]">
                        <Text style={{ color: '#1C1C2E', fontSize: 18, fontWeight: '700' }}>Filters</Text>
                        <TouchableOpacity 
                            onPress={() => setIsFilterModalVisible(false)} 
                            className="w-[24px] h-[24px] items-center justify-center"
                            activeOpacity={0.7}
                        >
                            <X size={20} color="#888888" strokeWidth={2.5} />
                        </TouchableOpacity>
                    </View>

                    {/* Body */}
                    <ScrollView className="flex-1 bg-[#FFFFFF]" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                        
                        {/* Sort SECTION */}
                        <View className="px-5 pt-6 pb-5 border-b border-[#F5F5F5]">
                            <Text style={{ fontSize: 13, fontWeight: '700', color: '#888888', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 12 }}>
                                Sort By
                            </Text>
                            {['Recommended', 'Delivery Time', 'Rating', 'Cost: Low to High', 'Cost: High to Low'].map((opt, idx) => {
                                const isSelected = selectedSort === idx;
                                return (
                                    <TouchableOpacity 
                                        key={idx} 
                                        onPress={() => {
                                            triggerHaptic('selection');
                                            setSelectedSort(idx);
                                        }}
                                        activeOpacity={0.7}
                                        style={{ 
                                            height: 48, 
                                            borderRadius: 12,
                                            backgroundColor: isSelected ? '#FFF3EE' : '#FFFFFF',
                                            borderLeftWidth: isSelected ? 3 : 0,
                                            borderLeftColor: '#E8500A',
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            paddingHorizontal: 16,
                                            marginBottom: 4
                                        }}
                                    >
                                        <Text style={{ 
                                            flex: 1, 
                                            fontSize: 15, 
                                            fontWeight: isSelected ? '700' : '400', 
                                            color: isSelected ? '#1C1C2E' : '#555555' 
                                        }}>
                                            {opt}
                                        </Text>
                                        {isSelected && (
                                            <View className="w-5 h-5 rounded-full items-center justify-center">
                                                <View className="w-3 h-3 bg-[#E8500A] rounded-full" />
                                            </View>
                                        )}
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        {/* Additional Choices SECTION */}
                        <View className="px-5 pt-6 pb-5 border-b border-[#F5F5F5]">
                            <Text style={{ fontSize: 13, fontWeight: '700', color: '#888888', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 12 }}>
                                Additional Choices
                            </Text>
                            <View className="flex-row flex-wrap gap-[8px]">
                                {['Pure Veg', 'Non Veg', 'Award Winning', 'Great Offers', 'Fast Delivery', 'New Arrivals'].map((choice, idx) => {
                                    const isSelected = selectedChoices.includes(idx);
                                    return (
                                        <TouchableOpacity 
                                            key={idx}
                                            onPress={() => {
                                                triggerHaptic('selection');
                                                toggleChoice(idx);
                                            }}
                                            activeOpacity={0.7}
                                            style={{
                                                height: 36,
                                                paddingHorizontal: 14,
                                                borderRadius: 100,
                                                backgroundColor: isSelected ? '#FFF3EE' : '#F5F5F5',
                                                borderWidth: isSelected ? 1.5 : 0,
                                                borderColor: '#E8500A',
                                                justifyContent: 'center',
                                                alignItems: 'center'
                                            }}
                                        >
                                            <Text style={{ 
                                                fontSize: 13, 
                                                fontWeight: isSelected ? '700' : '600', 
                                                color: isSelected ? '#E8500A' : '#555555' 
                                            }}>
                                                {choice}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>

                        {/* Cuisines SECTION */}
                        <View className="px-5 pt-6 pb-8">
                            <Text style={{ fontSize: 13, fontWeight: '700', color: '#888888', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 12 }}>
                                Cuisines
                            </Text>
                            <View className="flex-row flex-wrap gap-[8px]">
                                {['North Indian', 'South Indian', 'Chinese', 'Italian', 'Fast Food', 'Desserts', 'Beverages', 'Healthy', 'Street Food', 'Biryani', 'Pizza', 'Burgers'].map((cuisine, idx) => {
                                    const isSelected = selectedCuisines.includes(idx);
                                    return (
                                        <TouchableOpacity 
                                            key={idx}
                                            onPress={() => {
                                                triggerHaptic('selection');
                                                toggleCuisine(idx);
                                            }}
                                            activeOpacity={0.7}
                                            style={{
                                                height: 36,
                                                paddingHorizontal: 14,
                                                borderRadius: 100,
                                                backgroundColor: isSelected ? '#FFF3EE' : '#F5F5F5',
                                                borderWidth: isSelected ? 1.5 : 0,
                                                borderColor: '#E8500A',
                                                justifyContent: 'center',
                                                alignItems: 'center'
                                            }}
                                        >
                                            <Text style={{ 
                                                fontSize: 13, 
                                                fontWeight: isSelected ? '700' : '600', 
                                                color: isSelected ? '#E8500A' : '#555555' 
                                            }}>
                                                {cuisine}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>
                    </ScrollView>

                    {/* Subtle Gradient Fade Indicator at bottom of scroll */}
                    <LinearGradient
                        colors={['rgba(255,255,255,0)', '#FFFFFF']}
                        style={{ position: 'absolute', bottom: 62 + Math.max(12, insets.bottom), left: 0, right: 0, height: 40 }}
                        pointerEvents="none"
                    />

                    {/* Footer - Fixed at Bottom */}
                    <View style={{ borderTopWidth: 1, borderTopColor: '#F0F0F0', backgroundColor: '#FFFFFF', paddingHorizontal: 16, paddingTop: 12, paddingBottom: Math.max(12, insets.bottom) }}>
                        <View className="flex-row items-center justify-between gap-4">
                            {/* Clear All Button */}
                            <TouchableOpacity 
                                onPress={() => {
                                    triggerHaptic('medium');
                                    setSelectedSort(0);
                                    setSelectedChoices([]);
                                    setSelectedCuisines([]);
                                }}
                                style={{ flex: 1, height: 50, borderRadius: 100, backgroundColor: '#F5F5F5', alignItems: 'center', justifyContent: 'center' }}
                                activeOpacity={0.7}
                            >
                                <Text style={{ color: '#1C1C2E', fontSize: 14, fontWeight: '600' }}>Clear All</Text>
                            </TouchableOpacity>

                            {/* Apply Filters Button */}
                            <TouchableOpacity 
                                onPress={() => {
                                    triggerHaptic('medium');
                                    setIsFilterModalVisible(false);
                                }}
                                style={{ flex: 2, height: 50, borderRadius: 100, backgroundColor: '#E8500A', alignItems: 'center', justifyContent: 'center', position: 'relative' }}
                                activeOpacity={0.8}
                            >
                                <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '700' }}>Apply Filters</Text>
                                
                                {/* Badge */}
                                {activeFilterCount > 0 && (
                                    <View style={{ 
                                        position: 'absolute', top: -5, right: -5, 
                                        width: 22, height: 22, borderRadius: 11, 
                                        backgroundColor: '#FFFFFF', 
                                        alignItems: 'center', justifyContent: 'center',
                                        borderWidth: 1.5, borderColor: '#E8500A'
                                    }}>
                                        <Text style={{ color: '#E8500A', fontSize: 11, fontWeight: '900' }}>{activeFilterCount}</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </Animated.View>
            </Animated.View>
        </Modal>
    );

    if (section === 'top') return <>{renderTop()}{renderModal()}</>;
    if (section === 'search') return renderSearch();
    if (section === 'bottom') return <>{renderBottom()}{renderFilterModal()}</>;

    return (
        <View>
            {renderTop()}
            {renderSearch()}
            {renderBottom()}
            {renderModal()}
            {renderFilterModal()}
        </View>
    );
};
