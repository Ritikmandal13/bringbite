import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput, ActivityIndicator, Alert, ImageBackground, Image, PanResponder, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming, runOnJS, withRepeat, withSequence } from 'react-native-reanimated';
import { MapPin, Search as SearchIcon, ChevronDown, Navigation, X, Clock, Users, Star, User, Home, Briefcase, Lock, Zap, TrendingUp, Percent, SlidersHorizontal, Mic } from 'lucide-react-native';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { Input } from './Input';
import { useSelector, useDispatch } from 'react-redux';
import { setLocation, openLocationModal, closeLocationModal } from '../store/slices/locationSlice';

export const Hero = ({ section = 'all' }) => {
    const dispatch = useDispatch();
    const router = useRouter();
    const [isLoadingLocation, setIsLoadingLocation] = useState(false);
    const locationState = useSelector((state) => state.location);
    const { user } = useSelector((state) => state.user);
    const insets = useSafeAreaInsets();
    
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
    const categories = [
        { name: 'North Indian', image: require('../../assets/images/cat_north_indian_round.png') },
        { name: 'South Indian', image: require('../../assets/images/cat_south_indian_round.png') },
        { name: 'Biryani', image: require('../../assets/images/cat_biryani_round.png') },
        { name: 'Street Food', image: require('../../assets/images/cat_street_food_round.png') },
        { name: 'Burger', image: require('../../assets/images/cat_burger_round.png') },
        { name: 'Pizza', image: require('../../assets/images/cat_pizza_round.png') },
        { name: 'Chinese', image: require('../../assets/images/cat_chinese_round.png') },
        { name: 'Healthy', image: require('../../assets/images/cat_healthy_round.png') },
        { name: 'Beverages', image: require('../../assets/images/cat_coffee_round.png') },
        { name: 'Desserts', image: require('../../assets/images/cat_sweets_round.png') },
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

    const [showTooltip, setShowTooltip] = useState(selectedTitle === 'Set Location');
    const [selectedCategory, setSelectedCategory] = useState(0);
    const [selectedFilter, setSelectedFilter] = useState(null);
    const [bannerIndex, setBannerIndex] = useState(0);
    const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);

    const renderTop = () => (
        <LinearGradient
            colors={['#FF6B6B', '#FF8A00', '#FFA500']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="pb-5"
        >
            {/* Enhanced Header with Location */}
            <View className="px-4 pt-3 pb-4">
                <View className="flex-row items-center justify-between mb-4">
                    {/* Location Section */}
                    <TouchableOpacity 
                        className="flex-row items-center gap-2 flex-1 px-1 py-2 mr-3"
                        onPress={() => {
                            setShowTooltip(false);
                            dispatch(openLocationModal());
                        }}
                        activeOpacity={0.8}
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

                {/* Tooltip for first-time users */}
                {showTooltip && selectedTitle === 'Set Location' && (
                    <View className="absolute top-[72px] left-4 right-16 bg-[#03081F] px-4 py-3 rounded-2xl shadow-xl flex-row items-center z-50"
                        style={{
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 8 },
                            shadowOpacity: 0.3,
                            shadowRadius: 12,
                            elevation: 10,
                        }}
                    >
                        <View className="absolute top-[-8px] left-8 w-4 h-4 bg-[#03081F] transform rotate-45" />
                        <View className="bg-orange-500 p-1.5 rounded-lg mr-2">
                            <MapPin size={14} color="#FFF" strokeWidth={2.5} />
                        </View>
                        <Text className="text-white font-bold text-[12px] flex-1">
                            👋 Tap here to set your delivery location
                        </Text>
                        <TouchableOpacity onPress={() => setShowTooltip(false)} className="ml-2 p-1">
                            <X size={16} color="white" strokeWidth={2.5} />
                        </TouchableOpacity>
                    </View>
                )}

                {/* Search Bar */}
                <TouchableOpacity 
                    onPress={() => router.push('/search')}
                    activeOpacity={0.9}
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: '#FFFFFF',
                        borderRadius: 14,
                        height: 50,
                        borderWidth: 1,
                        borderColor: '#EEEEEE',
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.07,
                        shadowRadius: 10,
                        elevation: 3,
                    }}
                >
                    <View style={{ paddingLeft: 14 }}>
                        <SearchIcon size={18} color="#E8500A" strokeWidth={2.5} />
                    </View>
                    <Text style={{ flex: 1, color: '#BBBBBB', fontSize: 15, fontWeight: '400', marginLeft: 10 }}>
                        Search dishes, restaurants...
                    </Text>
                    <TouchableOpacity style={{ paddingRight: 14 }} activeOpacity={0.7}>
                        <Mic size={18} color="#BBBBBB" strokeWidth={2} />
                    </TouchableOpacity>
                </TouchableOpacity>
            </View>

            {/* Promotional Banner */}
            <View className="px-4">
                <View className="rounded-3xl overflow-hidden bg-gradient-to-br from-yellow-400 to-orange-500 relative" style={{
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 8 },
                    shadowOpacity: 0.3,
                    shadowRadius: 16,
                    elevation: 10,
                }}>
                    <LinearGradient
                        colors={['#FCD34D', '#F59E0B', '#DC2626']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        className="p-6 relative overflow-hidden"
                    >
                        {/* Decorative elements */}
                        <View className="absolute -right-10 top-0 w-32 h-32 rounded-full bg-white/10" />
                        <View className="absolute left-0 -bottom-10 w-24 h-24 rounded-full bg-black/10" />
                        <Text className="absolute top-2 right-4 text-6xl opacity-20">⚡</Text>
                        <Text className="absolute bottom-2 left-4 text-5xl opacity-20">🍕</Text>
                        
                        <View className="relative z-10">
                            <Text className="text-white/90 text-[11px] font-bold uppercase tracking-widest mb-2">
                                {getGreeting().replace(' 🌙', '').replace(' ☀️', '').replace(' 🍱', '').replace(' 🌆', '')}
                            </Text>
                            <Text className="text-white text-[28px] font-black leading-8 mb-3">
                                ITEMS AT{'\n'}
                                <Text className="text-[36px]">50% OFF</Text>
                            </Text>
                            <TouchableOpacity className="bg-black px-5 py-2.5 rounded-full self-start flex-row items-center gap-2">
                                <Text className="text-white font-black text-[12px] uppercase tracking-wider">Order now</Text>
                                <ChevronDown size={14} color="#FFF" className="rotate-[-90deg]" strokeWidth={3} />
                            </TouchableOpacity>
                        </View>
                    </LinearGradient>
                    
                    {/* Pagination dots */}
                    <View className="absolute bottom-3 left-0 right-0 flex-row justify-center gap-1.5">
                        {[0, 1, 2].map((i) => (
                            <View 
                                key={i}
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ backgroundColor: i === bannerIndex ? '#FFF' : 'rgba(255,255,255,0.4)' }}
                            />
                        ))}
                    </View>
                </View>
            </View>
        </LinearGradient>
    );

    const renderSearch = () => null; // Search is now integrated in renderTop

    const renderBottom = () => (
        <View className="bg-white pt-4 pb-1">
            {/* Categories with Images */}
            <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false} 
                className="mb-5"
                contentContainerStyle={{ paddingHorizontal: 16 }}
            >
                <View className="flex-row gap-4">
                    {categories.map((cat, i) => {
                        const isActive = i === selectedCategory;
                        return (
                            <TouchableOpacity 
                                key={i} 
                                className="items-center"
                                onPress={() => setSelectedCategory(i)}
                                activeOpacity={0.8}
                            >
                                <View 
                                    className={`w-20 h-20 rounded-full items-center justify-center mb-2 overflow-hidden ${isActive ? 'border-[3px] border-orange-500' : 'border border-gray-100'}`}
                                    style={{
                                        backgroundColor: '#FFFFFF',
                                        shadowColor: '#000',
                                        shadowOffset: { width: 0, height: 2 },
                                        shadowOpacity: 0.1,
                                        shadowRadius: 3,
                                        elevation: 2,
                                    }}
                                >
                                    <Image
                                        source={typeof cat.image === 'string' ? { uri: cat.image } : cat.image}
                                        className="w-full h-full"
                                        resizeMode="cover"
                                    />
                                </View>
                                <Text className={`text-[13px] font-bold ${isActive ? 'text-orange-600' : 'text-gray-700'}`}>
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
                                        setIsFilterModalVisible(true);
                                    } else {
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
                        <Text className="text-[22px] font-black text-dark">Select a location</Text>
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
                        contentContainerStyle={{ paddingBottom: 40 }}
                    >
                        {/* Current Location Action */}
                        <TouchableOpacity 
                            onPress={requestLocation}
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
                                        onPress={() => setSelectedSort(idx)}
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
                                            onPress={() => toggleChoice(idx)}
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
                                            onPress={() => toggleCuisine(idx)}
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
                                onPress={() => setIsFilterModalVisible(false)}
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
