import React, { useState, useRef, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, TextInput, Alert, Animated as RNAnimated, ActivityIndicator, InteractionManager, Modal } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../src/store/store';
import { ChevronLeft, MapPin, Minus, Plus, Tag, X, ChevronRight, Zap, Info, ShieldCheck, CheckCircle, FileText, Lock } from 'lucide-react-native';
import { updateQty, clearCart, applyCoupon, removeCoupon, setDeliveryInstructions } from '../src/store/slices/cartSlice';
import { restaurants } from '../src/data/mockData';
import triggerHaptic from '../src/utils/haptics';
import { useIsFocused } from '@react-navigation/native';
import { CartSkeleton } from '../src/components/SkeletonLoader';

export default function CartScreen() {
    const { cart, currentRestaurantId, currentRestaurantName, coupon, deliveryInstructions } = useSelector((state: RootState) => state.cart);
    const locationState = useSelector((state: RootState) => state.location);
    const user = useSelector((state: RootState) => state.user.user);
    const isLoggedIn = !!user; // TODO: Replace with real auth token check
    const [showLoginModal, setShowLoginModal] = useState(false);
    const router = useRouter();
    const dispatch = useDispatch();
    const insets = useSafeAreaInsets();
    const isFocused = useIsFocused();

    const [isPlacing, setIsPlacing] = useState(false);
    const [isPlaced, setIsPlaced] = useState(false);
    const [showCouponInput, setShowCouponInput] = useState(false);
    const [couponCode, setCouponCode] = useState('');
    const [showInstructions, setShowInstructions] = useState(!!deliveryInstructions);
    const [instructions, setInstructions] = useState(deliveryInstructions || '');

    const [isReady, setIsReady] = useState(false);
    useEffect(() => {
        const task = InteractionManager.runAfterInteractions(() => setIsReady(true));
        return () => task.cancel();
    }, []);

    const itemTotal = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const deliveryFee = itemTotal > 500 ? 0 : 30;
    const platformFee = 5;
    const couponDiscount = coupon ? coupon.discount : 0;
    const grandTotal = itemTotal + deliveryFee + platformFee - couponDiscount;
    const itemCount = cart.reduce((sum, i) => sum + i.qty, 0);

    const handleClearCart = () => {
        triggerHaptic('medium');
        Alert.alert('Clear Cart', 'Are you sure you want to remove all items?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Clear', style: 'destructive', onPress: () => { triggerHaptic('medium'); dispatch(clearCart()); } },
        ]);
    };

    const handleApplyCoupon = () => {
        if (!couponCode.trim()) return;
        // Mock coupon validation
        const code = couponCode.trim().toUpperCase();
        if (code === 'ORDER5' || code === 'SAVE50' || code === 'FIRST') {
            const discount = code === 'SAVE50' ? 50 : code === 'ORDER5' ? Math.round(itemTotal * 0.05) : 100;
            dispatch(applyCoupon({ code, discount }));
            setShowCouponInput(false);
            setCouponCode('');
        } else {
            Alert.alert('Invalid Coupon', 'This coupon code is not valid or has expired.');
        }
    };

    const handlePlaceOrder = () => {
        triggerHaptic('medium');
        if (instructions) dispatch(setDeliveryInstructions(instructions));
        setIsPlacing(true);
        setTimeout(() => {
            setIsPlacing(false);
            setIsPlaced(true);
            triggerHaptic('success');
            setTimeout(() => {
                dispatch(clearCart());
                router.replace('/(tabs)');
            }, 1000);
        }, 600);
    };

    // Quantity stepper
    const QuantityStepper = ({ item }) => {
        const numScale = useRef(new RNAnimated.Value(1)).current;
        const handleQty = (delta) => {
            triggerHaptic('light');
            if (delta > 0) {
                RNAnimated.sequence([
                    RNAnimated.timing(numScale, { toValue: 1.3, duration: 80, useNativeDriver: true }),
                    RNAnimated.timing(numScale, { toValue: 1, duration: 80, useNativeDriver: true }),
                ]).start();
            }
            dispatch(updateQty({ itemId: item.id, delta }));
        };
        return (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <TouchableOpacity onPress={() => handleQty(-1)} activeOpacity={0.7}
                    style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: '#F5F5F5', alignItems: 'center', justifyContent: 'center' }}>
                    <Minus size={14} color="#1C1C2E" strokeWidth={2.5} />
                </TouchableOpacity>
                <RNAnimated.Text style={{ minWidth: 28, textAlign: 'center', fontSize: 14, fontWeight: '700', color: '#1C1C2E', transform: [{ scale: numScale }] }}>
                    {item.qty}
                </RNAnimated.Text>
                <TouchableOpacity onPress={() => handleQty(1)} activeOpacity={0.7}
                    style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: '#E8500A', alignItems: 'center', justifyContent: 'center' }}>
                    <Plus size={14} color="#FFFFFF" strokeWidth={2.5} />
                </TouchableOpacity>
            </View>
        );
    };

    // Order placed success
    if (isPlaced) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 }}>
                <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#E8F5E9', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                    <CheckCircle size={40} color="#2E7D32" strokeWidth={2} />
                </View>
                <Text style={{ fontSize: 22, fontWeight: '800', color: '#1C1C2E', marginBottom: 8 }}>Order Placed!</Text>
                <Text style={{ fontSize: 14, color: '#888888', textAlign: 'center', lineHeight: 20 }}>
                    Your delicious meal is being prepared. Get ready!
                </Text>
            </SafeAreaView>
        );
    }

    // Empty cart
    if (cart.length === 0) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 }}>
                <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: '#FFF3EE', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                    <Text style={{ fontSize: 48, opacity: 0.6 }}>🛒</Text>
                </View>
                <Text style={{ fontSize: 20, fontWeight: '800', color: '#1C1C2E', marginBottom: 8 }}>Your cart is empty</Text>
                <Text style={{ fontSize: 14, color: '#888888', textAlign: 'center', lineHeight: 20, marginBottom: 24 }}>
                    Looks like you haven't added anything yet
                </Text>
                <TouchableOpacity
                    onPress={() => router.push('/(tabs)')}
                    activeOpacity={0.9}
                    style={{ height: 48, paddingHorizontal: 32, borderRadius: 100, backgroundColor: '#E8500A', alignItems: 'center', justifyContent: 'center' }}
                >
                    <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '700' }}>Browse Restaurants</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    const selectedAddress = locationState?.title || 'Set Location';
    const selectedSubtitle = locationState?.subtitle || 'Choose your delivery area...';

    return (
        <View style={{ flex: 1, backgroundColor: '#FAF9F7' }}>
            {/* Header */}
            <SafeAreaView style={{ backgroundColor: '#FFFFFF' }} edges={['top']}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}>
                    <TouchableOpacity onPress={() => router.back()} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
                        <ChevronLeft size={24} color="#1C1C2E" strokeWidth={2} />
                    </TouchableOpacity>
                    <Text style={{ fontSize: 18, fontWeight: '800', color: '#1C1C2E' }}>My Cart</Text>
                    <TouchableOpacity onPress={handleClearCart}>
                        <Text style={{ fontSize: 13, fontWeight: '500', color: '#888888' }}>Clear All</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>

            {!isReady ? (
                <CartSkeleton />
            ) : (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 160 }}>
                {/* Delivery Address */}
                <View style={{ margin: 16, padding: 16, backgroundColor: '#FFFFFF', borderRadius: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <MapPin size={18} color="#E8500A" strokeWidth={2} />
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={{ fontSize: 11, color: '#888888' }}>Delivering to</Text>
                            <Text numberOfLines={1} style={{ fontSize: 13, fontWeight: '600', color: '#1C1C2E', marginTop: 2 }}>{selectedAddress}</Text>
                        </View>
                        <TouchableOpacity activeOpacity={0.7}>
                            <Text style={{ fontSize: 13, color: '#E8500A', fontWeight: '600' }}>Change</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Items Section */}
                <View style={{ marginHorizontal: 16, marginBottom: 16 }}>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: '#888888', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 12 }}>
                        ITEMS FROM {(currentRestaurantName || 'RESTAURANT').toUpperCase()}
                    </Text>

                    {cart.map((item) => (
                        <View key={item.id} style={{
                            flexDirection: 'row', alignItems: 'center', padding: 14, marginBottom: 10,
                            backgroundColor: '#FFFFFF', borderRadius: 14,
                            shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
                        }}>
                            <Image source={{ uri: item.image }} style={{ width: 70, height: 70, borderRadius: 10 }} resizeMode="cover" />
                            <View style={{ flex: 1, marginLeft: 12 }}>
                                <Text numberOfLines={1} style={{ fontSize: 15, fontWeight: '700', color: '#1C1C2E' }}>{item.name}</Text>
                                {item.note ? (
                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                                        {item.note.split(',').map((tag, i) => (
                                            <View key={i} style={{ backgroundColor: '#F5F5F5', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 }}>
                                                <Text style={{ fontSize: 10, color: '#1C1C2E' }}>{tag.trim()}</Text>
                                            </View>
                                        ))}
                                    </View>
                                ) : null}
                                <Text style={{ fontSize: 14, fontWeight: '600', color: '#1C1C2E', marginTop: 4 }}>₹{item.price * item.qty}</Text>
                            </View>
                            <QuantityStepper item={item} />
                        </View>
                    ))}
                </View>

                {/* Coupon Section */}
                <View style={{ marginHorizontal: 16, marginBottom: 16 }}>
                    {coupon ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', padding: 14, backgroundColor: '#E8F5E9', borderRadius: 14, borderWidth: 1.5, borderColor: '#C8E6C9' }}>
                            <CheckCircle size={18} color="#2E7D32" />
                            <Text style={{ flex: 1, marginLeft: 10, fontSize: 14, fontWeight: '600', color: '#2E7D32' }}>
                                {coupon.code} applied — You save ₹{coupon.discount}!
                            </Text>
                            <TouchableOpacity onPress={() => dispatch(removeCoupon())}>
                                <X size={18} color="#2E7D32" strokeWidth={2} />
                            </TouchableOpacity>
                        </View>
                    ) : showCouponInput ? (
                        <View style={{ padding: 14, backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#E8500A' }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                                <TextInput
                                    value={couponCode}
                                    onChangeText={setCouponCode}
                                    placeholder="Enter coupon code"
                                    placeholderTextColor="#BBBBBB"
                                    autoCapitalize="characters"
                                    style={{ flex: 1, fontSize: 14, fontWeight: '600', color: '#1C1C2E', padding: 0 }}
                                />
                                <TouchableOpacity onPress={handleApplyCoupon} style={{ backgroundColor: '#E8500A', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 }}>
                                    <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>Apply</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => setShowCouponInput(false)}>
                                    <X size={18} color="#888888" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    ) : (
                        <TouchableOpacity
                            onPress={() => setShowCouponInput(true)}
                            activeOpacity={0.8}
                            style={{
                                flexDirection: 'row', alignItems: 'center', padding: 14,
                                borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#E8500A',
                            }}
                        >
                            <Tag size={18} color="#E8500A" />
                            <Text style={{ flex: 1, marginLeft: 10, fontSize: 14, fontWeight: '600', color: '#1C1C2E' }}>Apply Coupon or Promo Code</Text>
                            <ChevronRight size={18} color="#E8500A" />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Delivery Instructions */}
                <View style={{ marginHorizontal: 16, marginBottom: 16 }}>
                    {showInstructions ? (
                        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 }}>
                            <Text style={{ fontSize: 12, fontWeight: '600', color: '#888888', marginBottom: 8 }}>Delivery Instructions</Text>
                            <TextInput
                                value={instructions}
                                onChangeText={(t) => t.length <= 100 && setInstructions(t)}
                                placeholder="Leave it at door / Call on arrival..."
                                placeholderTextColor="#BBBBBB"
                                multiline
                                style={{ fontSize: 14, color: '#1C1C2E', padding: 0, minHeight: 40 }}
                            />
                            <Text style={{ fontSize: 10, color: '#BBBBBB', textAlign: 'right', marginTop: 4 }}>{instructions.length}/100</Text>
                        </View>
                    ) : (
                        <TouchableOpacity onPress={() => setShowInstructions(true)} style={{ flexDirection: 'row', alignItems: 'center', padding: 14 }}>
                            <Plus size={14} color="#888888" />
                            <Text style={{ marginLeft: 8, fontSize: 13, color: '#888888' }}>Add delivery instructions</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Bill Details */}
                <View style={{ marginHorizontal: 16, marginBottom: 16, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 }}>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: '#888888', letterSpacing: 0.8, marginBottom: 14 }}>BILL DETAILS</Text>

                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
                        <Text style={{ fontSize: 13, color: '#888888' }}>Item Total</Text>
                        <Text style={{ fontSize: 13, fontWeight: '600', color: '#1C1C2E' }}>₹{itemTotal}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
                        <Text style={{ fontSize: 13, color: '#888888' }}>Delivery Fee</Text>
                        {deliveryFee === 0 ? (
                            <Text style={{ fontSize: 13, fontWeight: '600', color: '#16A34A' }}>FREE</Text>
                        ) : (
                            <Text style={{ fontSize: 13, fontWeight: '600', color: '#1C1C2E' }}>₹{deliveryFee}</Text>
                        )}
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                            <Text style={{ fontSize: 13, color: '#888888' }}>Platform Fee</Text>
                            <Info size={12} color="#BBBBBB" />
                        </View>
                        <Text style={{ fontSize: 13, fontWeight: '600', color: '#1C1C2E' }}>₹{platformFee}</Text>
                    </View>
                    {coupon && (
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
                            <Text style={{ fontSize: 13, color: '#888888' }}>Coupon Discount</Text>
                            <Text style={{ fontSize: 13, fontWeight: '600', color: '#16A34A' }}>-₹{couponDiscount}</Text>
                        </View>
                    )}
                    <View style={{ borderTopWidth: 1, borderTopColor: '#F5F5F5', paddingTop: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ fontSize: 16, fontWeight: '700', color: '#1C1C2E' }}>To Pay</Text>
                        <Text style={{ fontSize: 16, fontWeight: '700', color: '#1C1C2E' }}>₹{grandTotal}</Text>
                    </View>
                    {coupon && (
                        <Text style={{ fontSize: 12, color: '#16A34A', marginTop: 10 }}>
                            You're saving ₹{couponDiscount} on this order!
                        </Text>
                    )}
                </View>

                {/* Trust Strip */}
                <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 16, marginHorizontal: 16, marginBottom: 16, paddingVertical: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <ShieldCheck size={12} color="#16A34A" />
                        <Text style={{ fontSize: 11, color: '#888888' }}>Secure Payment</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <CheckCircle size={12} color="#16A34A" />
                        <Text style={{ fontSize: 11, color: '#888888' }}>FSSAI Certified</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Zap size={12} color="#E8500A" />
                        <Text style={{ fontSize: 11, color: '#888888' }}>Fast Delivery</Text>
                    </View>
                </View>
            </ScrollView>
            )}

            {/* Bottom Checkout Bar */}
            <View style={{
                position: 'absolute', bottom: 0, left: 0, right: 0,
                backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#F0F0F0',
                paddingHorizontal: 16, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 16),
            }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, marginBottom: 10 }}>
                    <Zap size={12} color="#888888" />
                    <Text style={{ fontSize: 12, color: '#888888' }}>Estimated delivery: 30–40 min</Text>
                </View>
                <TouchableOpacity
                    onPress={() => {
                        if (!isLoggedIn) {
                            triggerHaptic('medium');
                            setShowLoginModal(true);
                        } else {
                            handlePlaceOrder();
                        }
                    }}
                    activeOpacity={0.9}
                    disabled={isPlacing}
                    style={{
                        height: 56, borderRadius: 16, backgroundColor: '#E8500A',
                        alignItems: 'center', justifyContent: 'center',
                        opacity: isPlacing ? 0.8 : 1,
                    }}
                >
                    {isPlacing ? (
                        <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                        <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '700' }}>Place Order — ₹{grandTotal}</Text>
                    )}
                </TouchableOpacity>
            </View>

            {/* Login Required Bottom Sheet Modal */}
            <Modal
                visible={showLoginModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowLoginModal(false)}
            >
                <TouchableOpacity 
                    style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }} 
                    activeOpacity={1} 
                    onPress={() => setShowLoginModal(false)}
                >
                    <TouchableOpacity 
                        activeOpacity={1} 
                        style={{ 
                            backgroundColor: '#FFFFFF', 
                            borderTopLeftRadius: 32, 
                            borderTopRightRadius: 32,
                            padding: 24,
                            paddingBottom: Math.max(insets.bottom + 24, 40)
                        }}
                    >
                        <View style={{ alignItems: 'center', marginBottom: 20 }}>
                            <View style={{ width: 48, height: 5, backgroundColor: '#E5E7EB', borderRadius: 3, marginBottom: 24 }} />
                            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: '#FFF3EE', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                                <Lock size={28} color="#E8500A" strokeWidth={2.5} />
                            </View>
                            <Text style={{ fontSize: 22, fontWeight: '800', color: '#1C1C2E', marginBottom: 10 }}>Login to Place Your Order</Text>
                            <Text style={{ fontSize: 15, color: '#6B7280', textAlign: 'center', lineHeight: 22, paddingHorizontal: 16 }}>
                                Your cart items are saved! Login quickly with your mobile number to complete your order.
                            </Text>
                        </View>
                        
                        <TouchableOpacity 
                            onPress={() => {
                                setShowLoginModal(false);
                                router.push('/auth');
                            }}
                            activeOpacity={0.9}
                            style={{ backgroundColor: '#E8500A', height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: '#E8500A', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 }}
                        >
                            <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '700' }}>Login with Mobile</Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            onPress={() => setShowLoginModal(false)}
                            style={{ height: 48, alignItems: 'center', justifyContent: 'center' }}
                        >
                            <Text style={{ color: '#6B7280', fontSize: 15, fontWeight: '600' }}>Continue Browsing</Text>
                        </TouchableOpacity>
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>
        </View>
    );
}
