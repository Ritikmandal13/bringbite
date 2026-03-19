import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput, ActivityIndicator, Alert, ImageBackground, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming, runOnJS, withRepeat, withSequence } from 'react-native-reanimated';
import { MapPin, Search as SearchIcon, ChevronDown, Navigation, X, Clock, Users, Star, User, Home, Briefcase, Lock, Zap, TrendingUp, Percent } from 'lucide-react-native';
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
    
    // Fallback if no location exists
    const selectedTitle = locationState?.title || "Set Location";
    const selectedSubtitle = locationState?.subtitle || "Choose your delivery area...";
    const isModalVisible = locationState?.isLocationModalOpen || false;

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

    // Bridge for JS thread
    const triggerCloseRedux = () => {
        dispatch(closeLocationModal());
        setLocalVisible(false);
    };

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
        backdropOpacity.value = withTiming(0, { duration: 250 });
        slideAnim.value = withTiming(800, { duration: 250 }, () => {
            runOnJS(triggerCloseRedux)();
        });
    };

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
        { name: 'Biryani', image: 'https://via.placeholder.com/100x100/FFE8CC/FF8A00?text=🥘' },
        { name: 'Pizza', image: 'https://via.placeholder.com/100x100/FFE0E0/FF6B6B?text=🍕' },
        { name: 'Burger', image: 'https://via.placeholder.com/100x100/FFF0CC/FFD700?text=🍔' },
        { name: 'Chinese', image: 'https://via.placeholder.com/100x100/FFE8F7/FF69B4?text=🥡' },
        { name: 'Rolls', image: 'https://via.placeholder.com/100x100/E6D5FF/9B59B6?text=🌯' },
        { name: 'Desserts', image: 'https://via.placeholder.com/100x100/FFD6F0/FF69B4?text=🍦' },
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
                        className="flex-row items-center gap-2 flex-1 bg-white rounded-xl px-3 py-3 mr-3"
                        onPress={() => {
                            setShowTooltip(false);
                            dispatch(openLocationModal());
                        }}
                        activeOpacity={0.8}
                        style={{
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 2 },
                            shadowOpacity: 0.1,
                            shadowRadius: 4,
                            elevation: 3,
                        }}
                    >
                        <MapPin size={20} color="#FF8A00" strokeWidth={2.5} />
                        <View className="flex-1">
                            <View className="flex-row items-center gap-1">
                                <Text className="text-dark text-[16px] font-black" numberOfLines={1}>
                                    {selectedTitle}
                                </Text>
                                <ChevronDown size={14} color="#03081F" strokeWidth={3} />
                            </View>
                            <Text className="text-gray-500 text-[11px] font-semibold" numberOfLines={1}>
                                {selectedSubtitle}
                            </Text>
                        </View>
                    </TouchableOpacity>
                    
                    {/* Profile Icon */}
                    <TouchableOpacity 
                        className="bg-white rounded-xl p-3"
                        style={{
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 2 },
                            shadowOpacity: 0.1,
                            shadowRadius: 4,
                            elevation: 3,
                        }}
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
                                <User size={22} color="#FF8A00" strokeWidth={2.5} />
                                {/* Online indicator */}
                                <View className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                            </View>
                        ) : (
                            <User size={22} color="#FF8A00" strokeWidth={2.5} />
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
                    className="flex-row items-center bg-white rounded-2xl px-4 py-3.5 shadow-lg"
                    style={{
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.15,
                        shadowRadius: 8,
                        elevation: 5,
                    }}
                >
                    <View className="bg-orange-50 p-2 rounded-xl mr-3">
                        <SearchIcon size={18} color="#FF8A00" strokeWidth={2.5} />
                    </View>
                    <Text className="flex-1 text-gray-400 font-semibold text-[15px]">
                        Search for dishes, restaurants...
                    </Text>
                    <TouchableOpacity className="p-1">
                        <Text className="text-2xl">🎤</Text>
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
        <View className="bg-white pt-4 pb-5">
            {/* Categories with Images */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-4 mb-5">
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
                                    className={`w-24 h-24 rounded-full items-center justify-center mb-2 overflow-hidden ${isActive ? 'border-[3px] border-orange-500' : ''}`}
                                    style={{
                                        backgroundColor: '#F5F5F5',
                                        shadowColor: '#000',
                                        shadowOffset: { width: 0, height: 2 },
                                        shadowOpacity: 0.1,
                                        shadowRadius: 4,
                                        elevation: 3,
                                    }}
                                >
                                    {/* Placeholder for actual images */}
                                    <Text className="text-5xl">{cat.name === 'Biryani' ? '🥘' : cat.name === 'Pizza' ? '🍕' : cat.name === 'Burger' ? '🍔' : cat.name === 'Chinese' ? '🥡' : cat.name === 'Rolls' ? '🌯' : '🍦'}</Text>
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
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-4 mb-5">
                <View className="flex-row gap-2">
                    {filters.map((filter, i) => {
                        const isActive = selectedFilter === i;
                        return (
                            <TouchableOpacity 
                                key={i}
                                onPress={() => setSelectedFilter(isActive ? null : i)}
                                className={`px-4 py-2 rounded-full border flex-row items-center gap-1.5 ${
                                    isActive ? 'bg-orange-50 border-orange-500' : 'bg-white border-gray-300'
                                }`}
                                activeOpacity={0.7}
                            >
                                {i === 0 && (
                                    <View className="mr-0.5">
                                        <Text className="text-sm">⚙️</Text>
                                    </View>
                                )}
                                <Text className={`text-[13px] font-bold ${isActive ? 'text-orange-600' : 'text-gray-700'}`}>
                                    {filter}
                                </Text>
                                {i === 0 && !isActive && (
                                    <ChevronDown size={14} color="#6B7280" strokeWidth={2.5} />
                                )}
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </ScrollView>

            {/* Section Header */}
            <View className="px-4 mb-3">
                <Text className="text-gray-400 text-[11px] font-bold uppercase tracking-widest mb-1">
                    Recommended with deals
                </Text>
            </View>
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
                    className="bg-white rounded-t-[28px] shadow-2xl relative"
                    pointerEvents="box-none"
                >
                    {/* Drag Handle */}
                    <View className="items-center pt-3 pb-2">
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

    if (section === 'top') return <>{renderTop()}{renderModal()}</>;
    if (section === 'search') return renderSearch();
    if (section === 'bottom') return renderBottom();

    return (
        <View>
            {renderTop()}
            {renderSearch()}
            {renderBottom()}
            {renderModal()}
        </View>
    );
};
