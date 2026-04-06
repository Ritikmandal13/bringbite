import React, { useState, useRef, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, TextInput, Alert, Animated as RNAnimated, ActivityIndicator } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import { CartItemCard } from '~/src/features/cart/components/CartItemCard';
import { BillDetails } from '~/src/features/cart/components/BillDetails';
import { EmptyCart } from '~/src/features/cart/components/EmptyCart';
import { OrderSuccess } from '~/src/features/cart/components/OrderSuccess';
import { LoginModal } from '~/src/features/cart/components/LoginModal';
import { RootState } from '~/src/store/store';
import { ChevronLeft, MapPin, Tag, X, ChevronRight, Zap, ShieldCheck, CheckCircle, Plus } from 'lucide-react-native';
import { updateQty, clearCart, applyCoupon, removeCoupon, setDeliveryInstructions } from '~/src/store/slices/cartSlice';
import { restaurants } from '~/src/data/mockData';
import triggerHaptic from '~/src/utils/haptics';


export default function CartScreen() {
    const { cart, currentRestaurantId, currentRestaurantName, coupon, deliveryInstructions } = useSelector((state: RootState) => state.cart);
    const locationState = useSelector((state: RootState) => state.location);
    const user = useSelector((state: RootState) => state.user.user);
    const isLoggedIn = !!user; // TODO: Replace with real auth token check
    const [showLoginModal, setShowLoginModal] = useState(false);
    const router = useRouter();
    const dispatch = useDispatch();
    const insets = useSafeAreaInsets();


    const [isPlacing, setIsPlacing] = useState(false);
    const [isPlaced, setIsPlaced] = useState(false);
    const [showCouponInput, setShowCouponInput] = useState(false);
    const [couponCode, setCouponCode] = useState('');
    const [showInstructions, setShowInstructions] = useState(!!deliveryInstructions);
    const [instructions, setInstructions] = useState(deliveryInstructions || '');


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
        triggerHaptic('heavy');
        if (instructions) dispatch(setDeliveryInstructions(instructions));
        setIsPlacing(true);
        setTimeout(() => {
            setIsPlacing(false);
            setIsPlaced(true);
            triggerHaptic('success');
            setTimeout(() => {
                dispatch(clearCart());
                router.replace('/(tabs)' as any);
            }, 1000);
        }, 600);
    };

    const handleUpdateQty = (itemId: string | number, delta: number) => {
        dispatch(updateQty({ itemId, delta }));
    };

    const selectedAddress = locationState?.title || 'Set Location';
    const selectedSubtitle = locationState?.subtitle || 'Choose your delivery area...';

    return (
        <View style={{ flex: 1, backgroundColor: '#FAF9F7' }}>
            {isPlaced ? (
                <OrderSuccess />
            ) : cart.length === 0 ? (
                <EmptyCart onBrowse={() => router.push('/(tabs)' as any)} />
            ) : (
                <>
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

                    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 160 }}>
                        {/* Delivery Address */}
                        <View style={{ margin: 16, padding: 16, backgroundColor: '#FFFFFF', borderRadius: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <MapPin size={18} color="#E8500A" strokeWidth={2} />
                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <Text style={{ fontSize: 11, color: '#888888' }}>Delivering to</Text>
                                    <Text numberOfLines={1} style={{ fontSize: 13, fontWeight: '600', color: '#1C1C2E', marginTop: 2 }}>{selectedAddress}</Text>
                                </View>
                                <TouchableOpacity activeOpacity={0.7} onPress={() => { triggerHaptic('light'); router.push('/addresses' as any); }}>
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
                                <CartItemCard 
                                    key={item.id} 
                                    item={item} 
                                    onUpdateQty={handleUpdateQty} 
                                />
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
                        <BillDetails 
                            itemTotal={itemTotal}
                            deliveryFee={deliveryFee}
                            platformFee={platformFee}
                            coupon={coupon}
                            grandTotal={grandTotal}
                        />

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
                </>
            )}

            {/* Login Required Bottom Sheet Modal */}
            <LoginModal 
                visible={showLoginModal} 
                onClose={() => setShowLoginModal(false)}
                onLogin={() => {
                    setShowLoginModal(false);
                    router.push('/auth');
                }}
                insets={insets}
            />
        </View>
    );
}
