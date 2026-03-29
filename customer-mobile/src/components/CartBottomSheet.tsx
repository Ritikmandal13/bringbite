import React, { useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, Image, Dimensions, PanResponder, Animated as RNAnimated } from 'react-native';
import { X, Minus, Plus, Zap, Clock } from 'lucide-react-native';
import { useSelector, useDispatch } from 'react-redux';
import { updateQty, setIsCartOpen } from '../store/slices/cartSlice';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, usePathname } from 'expo-router';
import { RootState } from '../store/store';

const SCREEN_HEIGHT = Dimensions.get('window').height;

const CartBottomSheet = () => {
    const { cart, isCartOpen, currentRestaurantName } = useSelector((state: RootState) => state.cart);
    const dispatch = useDispatch();
    const router = useRouter();
    const pathname = usePathname();
    const insets = useSafeAreaInsets();

    const slideAnim = useRef(new RNAnimated.Value(SCREEN_HEIGHT)).current;
    const backdropAnim = useRef(new RNAnimated.Value(0)).current;

    useEffect(() => {
        if (isCartOpen) {
            RNAnimated.parallel([
                RNAnimated.spring(slideAnim, { toValue: 0, damping: 22, stiffness: 200, useNativeDriver: true }),
                RNAnimated.timing(backdropAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
            ]).start();
        }
    }, [isCartOpen]);

    useEffect(() => {
        if (isCartOpen && cart.length === 0) {
            close();
        }
    }, [cart.length, isCartOpen]);

    const close = () => {
        RNAnimated.parallel([
            RNAnimated.timing(slideAnim, { toValue: SCREEN_HEIGHT, duration: 220, useNativeDriver: true }),
            RNAnimated.timing(backdropAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
        ]).start(() => {
            dispatch(setIsCartOpen(false));
        });
    };

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, gs) => gs.dy > 8,
            onPanResponderMove: (_, gs) => {
                if (gs.dy > 0) slideAnim.setValue(gs.dy);
            },
            onPanResponderRelease: (_, gs) => {
                if (gs.dy > 100 || gs.vy > 0.5) {
                    close();
                } else {
                    RNAnimated.spring(slideAnim, { toValue: 0, damping: 25, stiffness: 300, useNativeDriver: true }).start();
                }
            },
        })
    ).current;

    const itemTotal = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const deliveryFee = itemTotal > 500 ? 0 : 30;
    const platformFee = 5;
    const grandTotal = itemTotal + deliveryFee + platformFee;
    const itemCount = cart.reduce((sum, i) => sum + i.qty, 0);

    const handleProceed = () => {
        close();
        setTimeout(() => router.push('/cart'), 200);
    };

    // Quantity Stepper
    const QuantityStepper = ({ item }) => {
        const numScale = useRef(new RNAnimated.Value(1)).current;
        const handleQty = (delta) => {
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
                <TouchableOpacity
                    onPress={() => handleQty(-1)}
                    activeOpacity={0.7}
                    style={{
                        width: 28, height: 28, borderRadius: 8,
                        backgroundColor: '#F5F5F5', alignItems: 'center', justifyContent: 'center',
                    }}
                >
                    <Minus size={14} color="#1C1C2E" strokeWidth={2.5} />
                </TouchableOpacity>
                <RNAnimated.Text style={{
                    minWidth: 24, textAlign: 'center', fontSize: 14,
                    fontWeight: '700', color: '#1C1C2E', transform: [{ scale: numScale }],
                }}>
                    {item.qty}
                </RNAnimated.Text>
                <TouchableOpacity
                    onPress={() => handleQty(1)}
                    activeOpacity={0.7}
                    style={{
                        width: 28, height: 28, borderRadius: 8,
                        backgroundColor: '#E8500A', alignItems: 'center', justifyContent: 'center',
                    }}
                >
                    <Plus size={14} color="#FFFFFF" strokeWidth={2.5} />
                </TouchableOpacity>
            </View>
        );
    };

    if (!isCartOpen || pathname === '/cart') return null;

    return (
        <View style={{ 
            ...StyleSheet.absoluteFillObject, 
            zIndex: 9999, 
            justifyContent: 'flex-end' 
        }}>
            {/* Backdrop */}
            <RNAnimated.View style={{
                ...StyleSheet.absoluteFillObject,
                backgroundColor: 'rgba(0,0,0,0.4)',
                opacity: backdropAnim,
            }}>
                <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={close} />
            </RNAnimated.View>

            {/* Sheet */}
            <RNAnimated.View style={{
                maxHeight: SCREEN_HEIGHT * 0.7,
                backgroundColor: '#FFFFFF',
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
                transform: [{ translateY: slideAnim }],
                paddingBottom: Math.max(insets.bottom, 16),
                shadowColor: '#000',
                shadowOffset: { width: 0, height: -4 },
                shadowOpacity: 0.1,
                shadowRadius: 12,
                elevation: 24,
            }}>
                {/* Drag Handle */}
                <View {...panResponder.panHandlers} style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 16 }}>
                    <View style={{ width: 40, height: 4, backgroundColor: '#DDDDDD', borderRadius: 2 }} />
                </View>

                {/* Header */}
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 16 }}>
                    <View>
                        <Text style={{ fontSize: 18, fontWeight: '800', color: '#1C1C2E' }}>Your Cart</Text>
                        {currentRestaurantName && (
                            <Text style={{ fontSize: 13, color: '#888888', marginTop: 2 }}>From {currentRestaurantName}</Text>
                        )}
                    </View>
                    <TouchableOpacity onPress={close} style={{ padding: 4 }}>
                        <X size={24} color="#888888" strokeWidth={2} />
                    </TouchableOpacity>
                </View>

                {/* Items */}
                <ScrollView style={{ paddingHorizontal: 20 }} showsVerticalScrollIndicator={false}>
                    {cart.map((item) => (
                        <View key={item.id} style={{
                            flexDirection: 'row', alignItems: 'center', marginBottom: 16,
                        }}>
                            <Image
                                source={{ uri: item.image }}
                                style={{ width: 50, height: 50, borderRadius: 10 }}
                                resizeMode="cover"
                            />
                            <View style={{ flex: 1, marginLeft: 12 }}>
                                <Text numberOfLines={1} style={{ fontSize: 14, fontWeight: '600', color: '#1C1C2E' }}>{item.name}</Text>
                                {item.note ? (
                                    <Text numberOfLines={1} style={{ fontSize: 11, color: '#888888', marginTop: 2 }}>{item.note}</Text>
                                ) : null}
                                <Text style={{ fontSize: 13, fontWeight: '600', color: '#1C1C2E', marginTop: 2 }}>₹{item.price * item.qty}</Text>
                            </View>
                            <QuantityStepper item={item} />
                        </View>
                    ))}

                    {/* Bill Summary */}
                    <View style={{ borderTopWidth: 1, borderTopColor: '#F5F5F5', paddingTop: 16, marginTop: 4 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text style={{ fontSize: 13, color: '#888888' }}>Item Total</Text>
                            <Text style={{ fontSize: 13, fontWeight: '600', color: '#1C1C2E' }}>₹{itemTotal}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text style={{ fontSize: 13, color: '#888888' }}>Delivery Fee</Text>
                            {deliveryFee === 0 ? (
                                <Text style={{ fontSize: 13, fontWeight: '600', color: '#16A34A' }}>FREE</Text>
                            ) : (
                                <Text style={{ fontSize: 13, fontWeight: '600', color: '#1C1C2E' }}>₹{deliveryFee}</Text>
                            )}
                        </View>
                        <View style={{ borderTopWidth: 1, borderTopColor: '#F5F5F5', paddingTop: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
                            <Text style={{ fontSize: 16, fontWeight: '700', color: '#1C1C2E' }}>To Pay</Text>
                            <Text style={{ fontSize: 16, fontWeight: '700', color: '#1C1C2E' }}>₹{grandTotal}</Text>
                        </View>
                    </View>

                    {/* Delivery estimate */}
                    <View style={{ alignItems: 'center', marginTop: 16, marginBottom: 8 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                            <Zap size={12} color="#888888" />
                            <Text style={{ fontSize: 12, color: '#888888' }}>Estimated delivery: 30–40 min</Text>
                        </View>
                    </View>

                    {/* CTA */}
                    <TouchableOpacity
                        onPress={handleProceed}
                        activeOpacity={0.9}
                        style={{
                            height: 52, borderRadius: 16, backgroundColor: '#E8500A',
                            alignItems: 'center', justifyContent: 'center', marginBottom: 8,
                        }}
                    >
                        <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '700' }}>
                            Proceed to Checkout — ₹{grandTotal}
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </RNAnimated.View>
        </View>
    );
};

import { StyleSheet } from 'react-native';
export default CartBottomSheet;
