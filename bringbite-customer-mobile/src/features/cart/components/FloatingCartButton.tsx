import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Dimensions, Image, Alert, Modal } from 'react-native';
import { ShoppingCart, Trash2 } from 'lucide-react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '~/src/store/store';
import { setIsCartOpen, clearCart } from '~/src/store/slices/cartSlice';
import { usePathname, useRouter } from 'expo-router';
import Animated, { 
    useSharedValue, 
    useAnimatedStyle, 
    withSpring, 
    withTiming,
    Easing
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import triggerHaptic from '~/src/utils/haptics';

const SCREEN_WIDTH = Dimensions.get('window').width;

let globalNavLock = false;
const safelyNavigateToRestaurant = (router: any, id: string | number) => {
  if (globalNavLock) return;
  globalNavLock = true;
  router.push(`/restaurant/${id}` as any);
  setTimeout(() => { globalNavLock = false; }, 250);
};const FloatingCartButton = () => {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    
    const { cart, currentRestaurantId, currentRestaurantName, isScrollingDown } = useSelector((state: RootState) => state.cart);
    const locationState = useSelector((state: RootState) => state.location);
    const dispatch = useDispatch();
    const pathname = usePathname();
    const router = useRouter();
    const insets = useSafeAreaInsets();

    const bannerHeight = locationState?.locationBannerHeight || 0;
    const isBannerVisible = locationState?.locationBannerVisible || false;
    const isChecking = locationState?.isCheckingLocationPermission ?? true;

    const itemCount = cart.reduce((sum, i) => sum + i.qty, 0);
    const cartTotal = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const prevCount = useRef(itemCount);

    const translateY = useSharedValue(0);
    const opacity = useSharedValue(1);
    const bottomAnim = useSharedValue(20);
    const buttonScale = useSharedValue(1);
    const deleteScale = useSharedValue(1);

    const hadItems = useRef(cart.length > 0);

    useEffect(() => {
        if (cart.length > 0) {
            const justAdded = !hadItems.current;
            hadItems.current = true;

            if (justAdded || !isScrollingDown) {
                // Always show when cart first gets items, or when scrolling up
                translateY.value = withTiming(0, { duration: 500, easing: Easing.bezier(0.25, 1, 0.5, 1) });
                opacity.value = withTiming(1, { duration: 400 });
            } else {
                // Hide only on scroll-down when cart already had items
                translateY.value = withTiming(90, { duration: 500, easing: Easing.bezier(0.25, 1, 0.5, 1) });
                opacity.value = withTiming(0, { duration: 400 });
            }
        } else {
            hadItems.current = false;
            translateY.value = withTiming(70, { duration: 300, easing: Easing.in(Easing.ease) });
            opacity.value = withTiming(0, { duration: 300 });
        }
    }, [cart.length > 0, isScrollingDown]);

    useEffect(() => {
        const bottomOffset = 0;
        const targetBottom = isBannerVisible ? bannerHeight : bottomOffset;
        bottomAnim.value = withTiming(targetBottom, { duration: 250, easing: Easing.out(Easing.ease) });
    }, [isBannerVisible, bannerHeight]);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }],
        bottom: bottomAnim.value,
        opacity: opacity.value,
    }));

    const animatedButton = useAnimatedStyle(() => ({
        transform: [{ scale: buttonScale.value }],
    }));

    const animatedDeleteButton = useAnimatedStyle(() => ({
        transform: [{ scale: deleteScale.value }],
    }));

    const onPressIn = () => {
        buttonScale.value = withTiming(0.96, { duration: 150, easing: Easing.out(Easing.ease) });
    };

    const onPressOut = () => {
        buttonScale.value = withTiming(1, { duration: 150, easing: Easing.out(Easing.ease) });
    };

    const handlePress = () => {
        triggerHaptic('medium');
        dispatch(setIsCartOpen(true));
    };

    const onDeleteIn = () => {
        deleteScale.value = withTiming(0.92, { duration: 150, easing: Easing.out(Easing.ease) });
    };

    const onDeleteOut = () => {
        deleteScale.value = withTiming(1, { duration: 150, easing: Easing.out(Easing.ease) });
    };

    const handleDelete = () => {
        triggerHaptic('heavy');
        setShowDeleteModal(true);
    };

    const isHomeScreen = ['/', '/index', '/(tabs)', '/(tabs)/index', '/(main)/(tabs)', '/(main)/(tabs)/index'].includes(pathname);
    const isRestaurantMenu = pathname.startsWith('/restaurant') || pathname.startsWith('/(main)/restaurant');
    const shouldShow = isHomeScreen || isRestaurantMenu;
    
    const isHidden = cart.length === 0 || !shouldShow || isBannerVisible || isChecking;

    const restaurantName = currentRestaurantName || "Restaurant";
    const restaurantImage = cart[0]?.image || 'https://via.placeholder.com/46'; // Fallback

    return (
        <View style={[
            { position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 999 },
            { display: isHidden ? 'none' : 'flex' }
        ]}>
            <Modal
                visible={showDeleteModal && !isHidden}
                transparent
                animationType="fade"
                statusBarTranslucent
                onRequestClose={() => setShowDeleteModal(false)}
            >
                <View style={{ 
                    flex: 1, 
                    backgroundColor: 'rgba(0,0,0,0.45)', 
                    justifyContent: 'center', 
                    alignItems: 'center', 
                    padding: 24 
                }}>
                    <View style={{ 
                        backgroundColor: '#FFFFFF', 
                        borderRadius: 24, 
                        padding: 24, 
                        width: '100%', 
                        maxWidth: 320,
                        alignItems: 'center',
                        shadowColor: '#000', 
                        shadowOffset: { width: 0, height: 12 }, 
                        shadowOpacity: 0.15, 
                        shadowRadius: 24, 
                        elevation: 10 
                    }}>
                        <View style={{
                            width: 56, height: 56, borderRadius: 28,
                            backgroundColor: 'rgba(232,80,10,0.08)',
                            alignItems: 'center', justifyContent: 'center',
                            marginBottom: 16
                        }}>
                            <Trash2 size={26} color="#E8500A" strokeWidth={2.5} />
                        </View>

                        <Text style={{ color: '#1C1C2E', fontSize: 18, fontWeight: '800', textAlign: 'center' }}>
                            Clear your cart?
                        </Text>
                        <Text style={{ color: '#666666', fontSize: 14, fontWeight: '500', textAlign: 'center', marginTop: 8, lineHeight: 20 }}>
                            This will remove all items from list from {restaurantName}
                        </Text>
                        
                        <View style={{ flexDirection: 'row', gap: 12, marginTop: 28, width: '100%' }}>
                            <TouchableOpacity 
                                onPress={() => { triggerHaptic('light'); setShowDeleteModal(false); }}
                                activeOpacity={0.8}
                                style={{ flex: 1, height: 46, borderRadius: 100, backgroundColor: '#F5F5F7', alignItems: 'center', justifyContent: 'center' }}
                            >
                                <Text style={{ color: '#4A4A65', fontSize: 14, fontWeight: '700' }}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                onPress={() => {
                                    triggerHaptic('heavy');
                                    setShowDeleteModal(false);
                                    dispatch(clearCart());
                                }}
                                activeOpacity={0.9}
                                style={{ flex: 1, height: 46, borderRadius: 100, backgroundColor: '#E8500A', alignItems: 'center', justifyContent: 'center' }}
                            >
                                <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '700' }}>Clear</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            <Animated.View style={[
            {
                position: 'relative', // Changed from absolute to relative since parent is now absolute
                left: 0,
                right: 0,
                zIndex: 999,
            },
            animatedStyle
        ]}>
            {/* MAIN WHITE BAR */}
            <View style={{
                height: 72,
                backgroundColor: '#FFFFFF',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: 16,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: -4 },
                shadowOpacity: 0.08,
                shadowRadius: 16,
                elevation: 8,
            }}>
                {/* Left Section — Restaurant Info */}
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    <Image 
                        source={{ uri: restaurantImage }} 
                        style={{ width: 50, height: 50, borderRadius: 12, resizeMode: 'cover' }} 
                    />
                    <View style={{ marginLeft: 10, flex: 1 }}>
                        <Text numberOfLines={1} style={{ color: '#1C1C2E', fontSize: 15, fontWeight: '800' }}>
                            {restaurantName}
                        </Text>
                        <TouchableOpacity onPress={() => safelyNavigateToRestaurant(router, currentRestaurantId)}>
                            <Text style={{ color: '#E8500A', fontSize: 13, fontWeight: '600', marginTop: 1 }}>
                                View Menu
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Right Group: Cart Button + Delete Button */}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    {/* View Cart Button */}
                    <TouchableOpacity
                        activeOpacity={1}
                        onPressIn={onPressIn}
                        onPressOut={onPressOut}
                        onPress={handlePress}
                    >
                        <Animated.View style={[
                            {
                                height: 48,
                                backgroundColor: '#E8500A',
                                borderRadius: 100,
                                paddingHorizontal: 16,
                                flexDirection: 'row',
                                alignItems: 'center',
                            },
                            animatedButton
                        ]}>
                            <View style={{ alignItems: 'flex-start' }}>
                                <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '600', marginBottom: -2 }}>
                                    {itemCount} {itemCount === 1 ? 'item' : 'items'} | ₹{cartTotal}
                                </Text>
                                <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '600' }}>
                                    VIEW CART
                                </Text>
                            </View>
                            <ShoppingCart size={18} color="#FFFFFF" strokeWidth={2.5} style={{ marginLeft: 6 }} />
                        </Animated.View>
                    </TouchableOpacity>

                    {/* DELETE BUTTON */}
                    <TouchableOpacity
                        activeOpacity={1}
                        onPressIn={onDeleteIn}
                        onPressOut={onDeleteOut}
                        onPress={handleDelete}
                    >
                        <Animated.View style={[
                            {
                                width: 52,
                                height: 52,
                                borderRadius: 26,
                                backgroundColor: 'rgba(255,80,80,0.10)',
                                alignItems: 'center',
                                justifyContent: 'center',
                            },
                            animatedDeleteButton
                        ]}>
                            <Trash2 size={20} color="#E05555" strokeWidth={2.5} />
                        </Animated.View>
                    </TouchableOpacity>
                </View>
            </View>
            
            {/* White Bottom Spacer for continuous footer effect */}
            <View style={{ height: insets?.bottom || 0, backgroundColor: '#FFFFFF' }} />
        </Animated.View>
        </View>
    );
};

export default FloatingCartButton;
