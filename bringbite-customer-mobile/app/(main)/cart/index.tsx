import React, { useState, useRef, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, TextInput, Animated as RNAnimated, ActivityIndicator, Keyboard, StyleSheet, TouchableWithoutFeedback, Dimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import { CartItemCard } from '~/src/features/cart/components/CartItemCard';
import { BillDetails } from '~/src/features/cart/components/BillDetails';
import { EmptyCart } from '~/src/features/cart/components/EmptyCart';
import { OrderSuccess } from '~/src/features/cart/components/OrderSuccess';
import { LoginModal } from '~/src/features/cart/components/LoginModal';
import { RootState } from '~/src/store/store';
import { ChevronLeft, MapPin, Tag, X, ChevronRight, Zap, ShieldCheck, CheckCircle, Plus, Navigation, ChevronDown } from 'lucide-react-native';
import { updateQty, clearCart, applyCoupon, removeCoupon, setDeliveryInstructions } from '~/src/store/slices/cartSlice';
import { setLocation } from '~/src/store/slices/locationSlice';
import { restaurants } from '~/src/data/mockData';
import triggerHaptic from '~/src/utils/haptics';
import { useAppUI } from '~/src/context/AppUIProvider';


export default function CartScreen() {
    const { cart, currentRestaurantId, currentRestaurantName, coupon, deliveryInstructions } = useSelector((state: RootState) => state.cart);
    const locationState = useSelector((state: RootState) => state.location);
    const user = useSelector((state: RootState) => state.user.user);
    const isLoggedIn = !!user; // TODO: Replace with real auth token check
    const [showLoginModal, setShowLoginModal] = useState(false);
    const router = useRouter();
    const dispatch = useDispatch();
    const insets = useSafeAreaInsets();
    const { showAlert, showToast } = useAppUI();


    const [isPlacing, setIsPlacing] = useState(false);
    const [isPlaced, setIsPlaced] = useState(false);
    const [showCouponInput, setShowCouponInput] = useState(false);
    const [couponCode, setCouponCode] = useState('');
    const [showInstructions, setShowInstructions] = useState(!!deliveryInstructions);
    const [instructions, setInstructions] = useState(deliveryInstructions || '');

    // Cooking Request State
    const [cookingRequest, setCookingRequest] = useState('');
    const [showCookingInput, setShowCookingInput] = useState(false);

    // Location Bottom Sheet State
    const [showLocationSheet, setShowLocationSheet] = useState(false);
    const locationSheetAnim = useRef(new RNAnimated.Value(0)).current;

    const toggleLocationSheet = (show: boolean) => {
        if (show) {
            setShowLocationSheet(true);
            Keyboard.dismiss();
            RNAnimated.timing(locationSheetAnim, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }).start();
        } else {
            RNAnimated.timing(locationSheetAnim, {
                toValue: 0,
                duration: 250,
                useNativeDriver: true,
            }).start(() => setShowLocationSheet(false));
        }
    };


    const itemTotal = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const deliveryFee = itemTotal > 500 ? 0 : 30;
    const platformFee = 5;
    const couponDiscount = coupon ? coupon.discount : 0;
    const grandTotal = itemTotal + deliveryFee + platformFee - couponDiscount;
    const itemCount = cart.reduce((sum, i) => sum + i.qty, 0);

    const handleClearCart = () => {
        triggerHaptic('medium');
        showAlert({
            title: 'Clear Cart',
            message: 'Are you sure you want to remove all items?',
            buttons: [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Clear', style: 'destructive', onPress: () => { triggerHaptic('medium'); dispatch(clearCart()); } }
            ]
        });
    };

    const handleApplyCoupon = () => {
        Keyboard.dismiss();
        if (!couponCode.trim()) return;
        // Mock coupon validation
        const code = couponCode.trim().toUpperCase();
        if (code === 'ORDER5' || code === 'SAVE50' || code === 'FIRST') {
            const discount = code === 'SAVE50' ? 50 : code === 'ORDER5' ? Math.round(itemTotal * 0.05) : 100;
            dispatch(applyCoupon({ code, discount }));
            setShowCouponInput(false);
            setCouponCode('');
            showToast({ type: 'success', message: 'Coupon applied successfully!' });
        } else {
            showAlert({ title: 'Invalid Coupon', message: 'This coupon code is not valid or has expired.' });
        }
    };

    const handlePlaceOrder = () => {
        triggerHaptic('heavy');
        if (instructions) dispatch(setDeliveryInstructions(instructions));
        // Note: cookingRequest can be added to the order payload here
        console.log('Cooking request attached:', cookingRequest);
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

    const handleUpdateQty = (itemId: string | number, delta: number, note?: string) => {
        dispatch(updateQty({ itemId, delta, note }));
    };

    const selectedAddress = locationState?.title || 'Set Location';
    const selectedSubtitle = locationState?.subtitle || 'Choose your delivery area...';

    return (
        <View style={{ flex: 1, backgroundColor: '#E8500A' }}>
            {isPlaced ? (
                <View style={{ flex: 1, backgroundColor: '#FAF9F7' }}>
                    <OrderSuccess />
                </View>
            ) : cart.length === 0 ? (
                <View style={{ flex: 1, backgroundColor: '#FAF9F7' }}>
                    <EmptyCart onBrowse={() => router.push('/(tabs)' as any)} />
                </View>
            ) : (
                <>
                    {/* Header */}
                    <SafeAreaView style={{ backgroundColor: '#E8500A' }} edges={['top']}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, paddingBottom: 14 }}>
                            <TouchableOpacity onPress={() => router.back()} style={{ width: 36, height: 36, justifyContent: 'center' }}>
                                <ChevronLeft size={26} color="#FFFFFF" strokeWidth={2.5} />
                            </TouchableOpacity>
                            <View style={{ flex: 1, marginLeft: 6 }}>
                                <Text style={{ fontSize: 15, fontWeight: '700', color: '#FFFFFF', marginBottom: 2 }}>{currentRestaurantName || 'Restaurant'}</Text>
                                <TouchableOpacity 
                                    activeOpacity={0.8}
                                    onPress={() => { triggerHaptic('light'); toggleLocationSheet(true); }} 
                                    style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}
                                >
                                    <View style={{ transform: [{ rotate: '45deg' }], marginRight: 6 }}>
                                        <Navigation size={12} color="#FFFFFF" fill="#FFFFFF" />
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text numberOfLines={1} ellipsizeMode="tail" style={{ fontSize: 13, color: '#FFFFFF', fontWeight: '500' }}>
                                            {selectedSubtitle}
                                        </Text>
                                    </View>
                                    <ChevronDown size={14} color="#FFFFFF" strokeWidth={2.5} style={{ marginLeft: 4 }} />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </SafeAreaView>

                    <ScrollView 
                        showsVerticalScrollIndicator={false} 
                        style={{ backgroundColor: '#FAF9F7', borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' }}
                        contentContainerStyle={{ paddingBottom: 160, paddingTop: 16 }}
                        keyboardShouldPersistTaps="handled"    
                    >
                        {/* Items Section */}
                        <View style={{ marginHorizontal: 16, marginBottom: 16, marginTop: 8 }}>
                            <Text style={{ fontSize: 11, fontWeight: '700', color: '#888888', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 12, marginLeft: 4 }}>
                                ITEMS FROM {(currentRestaurantName || 'RESTAURANT').toUpperCase()}
                            </Text>

                            {cart.map((item, index) => (
                                <CartItemCard 
                                    key={`${item.id}_${item.note || ''}_${index}`} 
                                    item={item} 
                                    onUpdateQty={handleUpdateQty} 
                                />
                            ))}
                        </View>

                        {/* Cooking Request */}
                        <View style={{ marginHorizontal: 16, marginBottom: 16 }}>
                            {showCookingInput || cookingRequest ? (
                                <View style={{ backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 }}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                        <Text style={{ fontSize: 12, fontWeight: '600', color: '#888888' }}>Cooking Request</Text>
                                        {cookingRequest && !showCookingInput && (
                                            <TouchableOpacity onPress={() => setShowCookingInput(true)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                                                <Text style={{ fontSize: 12, color: '#E8500A', fontWeight: '600' }}>Edit</Text>
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                    {showCookingInput ? (
                                        <>
                                            <TextInput
                                                value={cookingRequest}
                                                onChangeText={(t) => t.length <= 200 && setCookingRequest(t)}
                                                placeholder="e.g. less spicy, no onion..."
                                                placeholderTextColor="#BBBBBB"
                                                multiline
                                                style={{ fontSize: 14, color: '#1C1C2E', padding: 0, minHeight: 40, borderBottomWidth: 1, borderBottomColor: '#F0F0F0', paddingBottom: 8 }}
                                                autoFocus
                                            />
                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                                                <Text style={{ fontSize: 10, color: '#BBBBBB' }}>{cookingRequest.length}/200</Text>
                                                <TouchableOpacity onPress={() => { setShowCookingInput(false); Keyboard.dismiss(); }} style={{ backgroundColor: '#E8500A', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 8 }}>
                                                    <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '600' }}>Done</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </>
                                    ) : (
                                        <Text style={{ fontSize: 14, color: '#1C1C2E' }}>{cookingRequest}</Text>
                                    )}
                                </View>
                            ) : (
                                <TouchableOpacity onPress={() => setShowCookingInput(true)} style={{ backgroundColor: '#FFFFFF', borderRadius: 14, flexDirection: 'row', alignItems: 'center', padding: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 }}>
                                    <Plus size={16} color="#888888" />
                                    <Text style={{ marginLeft: 8, fontSize: 13, color: '#888888', fontWeight: '500' }}>Add cooking request</Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        {/* Coupon Section */}
                        <View style={{ marginHorizontal: 16, marginBottom: 16 }}>
                            {coupon ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', padding: 14, backgroundColor: '#E8F5E9', borderRadius: 14, borderWidth: 1.5, borderColor: '#C8E6C9' }}>
                                    <CheckCircle size={18} color="#2E7D32" />
                                    <Text style={{ flex: 1, marginLeft: 10, fontSize: 14, fontWeight: '600', color: '#2E7D32' }}>
                                        {coupon.code} applied — You save ₹{coupon.discount}!
                                    </Text>
                                    <TouchableOpacity 
                                        onPress={() => { triggerHaptic('light'); dispatch(removeCoupon()); }} 
                                        hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }} 
                                        style={{ padding: 8 }}
                                    >
                                        <X size={20} color="#2E7D32" strokeWidth={2.5} />
                                    </TouchableOpacity>
                                </View>
                            ) : showCouponInput ? (
                                <View style={{ padding: 14, backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#E8500A' }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <TextInput
                                            value={couponCode}
                                            onChangeText={setCouponCode}
                                            placeholder="Enter coupon code"
                                            placeholderTextColor="#BBBBBB"
                                            autoCapitalize="characters"
                                            autoFocus
                                            onSubmitEditing={() => { triggerHaptic('medium'); handleApplyCoupon(); }}
                                            returnKeyType="done"
                                            style={{ flex: 1, fontSize: 14, fontWeight: '600', color: '#1C1C2E', height: 44, paddingVertical: 0, paddingRight: 8 }}
                                        />
                                        <TouchableOpacity 
                                            onPress={() => { triggerHaptic('medium'); handleApplyCoupon(); }} 
                                            activeOpacity={0.6}
                                            style={{ backgroundColor: '#E8500A', borderRadius: 10, paddingHorizontal: 18, height: 40, justifyContent: 'center', alignItems: 'center', marginLeft: 8, zIndex: 5 }}
                                        >
                                            <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '700' }}>Apply</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity 
                                            onPress={() => { triggerHaptic('light'); setShowCouponInput(false); setCouponCode(''); Keyboard.dismiss(); }} 
                                            activeOpacity={0.5}
                                            style={{ width: 40, height: 40, justifyContent: 'center', alignItems: 'center', marginLeft: 4, zIndex: 5 }}
                                        >
                                            <X size={20} color="#888888" strokeWidth={2.5} />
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

            {/* Location Bottom Sheet */}
            {showLocationSheet && (
                <View style={[StyleSheet.absoluteFillObject, { zIndex: 1000 }]}>
                    <TouchableWithoutFeedback onPress={() => toggleLocationSheet(false)}>
                        <RNAnimated.View style={[
                            StyleSheet.absoluteFillObject, 
                            { backgroundColor: 'rgba(0,0,0,0.5)', opacity: locationSheetAnim }
                        ]} />
                    </TouchableWithoutFeedback>
                    <RNAnimated.View style={{
                        position: 'absolute', bottom: 0, left: 0, right: 0,
                        backgroundColor: '#FFFFFF',
                        borderTopLeftRadius: 24, borderTopRightRadius: 24,
                        paddingBottom: Math.max(insets.bottom, 16),
                        maxHeight: Dimensions.get('window').height * 0.7,
                        transform: [{
                            translateY: locationSheetAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [Dimensions.get('window').height * 0.7, 0]
                            })
                        }]
                    }}>
                        <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#F0F0F0', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text style={{ fontSize: 16, fontWeight: '700', color: '#1C1C2E' }}>Choose a delivery address</Text>
                            <TouchableOpacity onPress={() => toggleLocationSheet(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                                <X size={20} color="#888888" />
                            </TouchableOpacity>
                        </View>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            <TouchableOpacity 
                                onPress={() => {
                                    toggleLocationSheet(false);
                                    router.push('/addresses' as any);
                                }}
                                style={{ flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}
                            >
                                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(232, 80, 10, 0.1)', alignItems: 'center', justifyContent: 'center' }}>
                                    <Plus size={20} color="#E8500A" strokeWidth={2.5} />
                                </View>
                                <Text style={{ flex: 1, marginLeft: 16, fontSize: 15, fontWeight: '600', color: '#E8500A' }}>Add new address</Text>
                                <ChevronRight size={18} color="#E8500A" />
                            </TouchableOpacity>
                            <View style={{ padding: 16 }}>
                                <Text style={{ fontSize: 11, fontWeight: '700', color: '#888888', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 12 }}>Saved Addresses</Text>
                                {locationState?.savedAddresses?.map((addr: any) => {
                                    const isSelected = locationState?.address === addr.address;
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
                                                toggleLocationSheet(false);
                                            }}
                                            style={{ flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F8F8F8' }}
                                        >
                                            <MapPin size={20} color={isSelected ? "#E8500A" : "#BBBBBB"} style={{ marginTop: 2 }} />
                                            <View style={{ flex: 1, marginLeft: 12 }}>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                                    <Text style={{ fontSize: 15, fontWeight: '700', color: '#1C1C2E' }}>{addr.title}</Text>
                                                    {isSelected && (
                                                        <View style={{ backgroundColor: 'rgba(232, 80, 10, 0.1)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                                                            <Text style={{ fontSize: 9, fontWeight: '700', color: '#E8500A', letterSpacing: 0.5 }}>SELECTED</Text>
                                                        </View>
                                                    )}
                                                </View>
                                                <Text style={{ fontSize: 13, color: '#888888', marginTop: 4, lineHeight: 18 }} numberOfLines={2}>{addr.subtitle}</Text>
                                            </View>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </ScrollView>
                    </RNAnimated.View>
                </View>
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
