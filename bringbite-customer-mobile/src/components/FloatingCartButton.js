import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Dimensions, Animated as RNAnimated } from 'react-native';
import { ShoppingBag, ChevronRight } from 'lucide-react-native';
import { useSelector, useDispatch } from 'react-redux';
import { setIsCartOpen } from '../store/slices/cartSlice';

const SCREEN_WIDTH = Dimensions.get('window').width;

const FloatingCartButton = () => {
    const { cart } = useSelector(state => state.cart);
    const dispatch = useDispatch();
    const translateY = useRef(new RNAnimated.Value(80)).current;
    const scaleAnim = useRef(new RNAnimated.Value(1)).current;
    const prevCount = useRef(0);

    const itemCount = cart.reduce((sum, i) => sum + i.qty, 0);
    const cartTotal = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);

    useEffect(() => {
        if (cart.length > 0) {
            RNAnimated.spring(translateY, { toValue: 0, damping: 18, stiffness: 120, useNativeDriver: true }).start();
        } else {
            RNAnimated.spring(translateY, { toValue: 80, damping: 18, stiffness: 120, useNativeDriver: true }).start();
        }
    }, [cart.length > 0]);

    // Pulse animation when item count increases
    useEffect(() => {
        if (itemCount > prevCount.current && prevCount.current > 0) {
            RNAnimated.sequence([
                RNAnimated.timing(scaleAnim, { toValue: 1.05, duration: 120, useNativeDriver: true }),
                RNAnimated.timing(scaleAnim, { toValue: 1, duration: 120, useNativeDriver: true }),
            ]).start();
        }
        prevCount.current = itemCount;
    }, [itemCount]);

    if (cart.length === 0) return null;

    return (
        <RNAnimated.View style={{
            position: 'absolute',
            bottom: 24,
            left: 16,
            right: 16,
            transform: [{ translateY }, { scale: scaleAnim }],
            zIndex: 999,
        }}>
            <TouchableOpacity
                activeOpacity={0.95}
                onPress={() => dispatch(setIsCartOpen(true))}
                style={{
                    height: 56,
                    borderRadius: 100,
                    backgroundColor: '#E8500A',
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: 20,
                    shadowColor: '#E8500A',
                    shadowOffset: { width: 0, height: 8 },
                    shadowOpacity: 0.35,
                    shadowRadius: 24,
                    elevation: 12,
                }}
            >
                {/* Left: bag icon */}
                <ShoppingBag size={20} color="#FFFFFF" strokeWidth={2.5} />

                {/* Center: items + price */}
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', marginLeft: 12 }}>
                    <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '600' }}>
                        {itemCount} {itemCount === 1 ? 'item' : 'items'}
                    </Text>
                    <View style={{ width: 1, height: 16, backgroundColor: 'rgba(255,255,255,0.4)', marginHorizontal: 10 }} />
                    <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '700' }}>₹{cartTotal}</Text>
                </View>

                {/* Right: view cart */}
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '600', marginRight: 2 }}>View Cart</Text>
                    <ChevronRight size={16} color="#FFFFFF" strokeWidth={2.5} />
                </View>
            </TouchableOpacity>
        </RNAnimated.View>
    );
};

export default FloatingCartButton;
