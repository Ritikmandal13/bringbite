import React, { useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, Dimensions, Animated as RNAnimated, StyleSheet } from 'react-native';
import { AlertTriangle } from 'lucide-react-native';
import { useSelector, useDispatch } from 'react-redux';
import { closeErrorModal, replaceCart } from '~/src/store/slices/cartSlice';
import { RootState } from '~/src/store/store';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePathname } from 'expo-router';

const SCREEN_HEIGHT = Dimensions.get('window').height;

const CartConflictSheet = () => {
    const { errorModalOpen, currentRestaurantName, pendingItem } = useSelector((state: RootState) => state.cart);
    const dispatch = useDispatch();
    const pathname = usePathname();
    const insets = useSafeAreaInsets();

    const slideAnim = useRef(new RNAnimated.Value(SCREEN_HEIGHT)).current;
    const backdropAnim = useRef(new RNAnimated.Value(0)).current;

    useEffect(() => {
        if (errorModalOpen) {
            RNAnimated.parallel([
                RNAnimated.spring(slideAnim, { toValue: 0, damping: 22, stiffness: 200, useNativeDriver: true }),
                RNAnimated.timing(backdropAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
            ]).start();
        } else {
            RNAnimated.parallel([
                RNAnimated.timing(slideAnim, { toValue: SCREEN_HEIGHT, duration: 250, useNativeDriver: true }),
                RNAnimated.timing(backdropAnim, { toValue: 0, duration: 250, useNativeDriver: true }),
            ]).start();
        }
    }, [errorModalOpen]);

    const pendingRestaurantName = pendingItem?.restaurantName || 'another restaurant';

    const isHidden = pathname === '/cart';

    return (
        <Modal 
            transparent 
            visible={errorModalOpen && !isHidden} 
            onRequestClose={() => dispatch(closeErrorModal())} 
            statusBarTranslucent
        >
            <View style={{ flex: 1, justifyContent: 'flex-end' }}>
                {/* Backdrop */}
                <RNAnimated.View style={{
                    ...StyleSheet.absoluteFillObject,
                    backgroundColor: 'rgba(0,0,0,0.4)',
                    opacity: backdropAnim,
                }}>
                    <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => dispatch(closeErrorModal())} />
                </RNAnimated.View>

                {/* Sheet */}
                <RNAnimated.View style={{
                    backgroundColor: '#FFFFFF',
                    borderTopLeftRadius: 24,
                    borderTopRightRadius: 24,
                    paddingHorizontal: 24,
                    paddingTop: 28,
                    paddingBottom: Math.max(insets.bottom, 24),
                    transform: [{ translateY: slideAnim }],
                }}>
                    {/* Warning Icon */}
                    <View style={{ alignItems: 'center', marginBottom: 16 }}>
                        <View style={{
                            width: 56, height: 56, borderRadius: 28,
                            backgroundColor: '#FFF3EE', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <AlertTriangle size={28} color="#E8500A" strokeWidth={2} />
                        </View>
                    </View>

                    {/* Heading */}
                    <Text style={{ fontSize: 17, fontWeight: '700', color: '#1C1C2E', textAlign: 'center', marginBottom: 8 }}>
                        Start a new cart?
                    </Text>

                    {/* Body */}
                    <Text style={{ fontSize: 14, color: '#888888', textAlign: 'center', lineHeight: 20, marginBottom: 24 }}>
                        Your cart has items from {currentRestaurantName || 'another restaurant'}. Adding items from {pendingRestaurantName} will clear your current cart.
                    </Text>

                    {/* Buttons */}
                    <TouchableOpacity
                        onPress={() => dispatch(replaceCart())}
                        activeOpacity={0.9}
                        style={{
                            height: 50, borderRadius: 100, backgroundColor: '#E8500A',
                            alignItems: 'center', justifyContent: 'center', marginBottom: 10,
                        }}
                    >
                        <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '700' }}>Start New Cart</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => dispatch(closeErrorModal())}
                        activeOpacity={0.9}
                        style={{
                            height: 50, borderRadius: 100,
                            borderWidth: 1.5, borderColor: '#DDDDDD',
                            alignItems: 'center', justifyContent: 'center',
                        }}
                    >
                        <Text style={{ color: '#1C1C2E', fontSize: 15, fontWeight: '600' }}>
                            Keep {currentRestaurantName || 'Current Cart'}
                        </Text>
                    </TouchableOpacity>
                </RNAnimated.View>
            </View>
        </Modal>
    );
};

export default CartConflictSheet;
