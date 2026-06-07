import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, Image, Animated as RNAnimated } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';
import triggerHaptic from '~/src/utils/haptics';

interface CartItemCardProps {
    item: any;
    onUpdateQty: (itemId: string | number, delta: number, note?: string) => void;
}

const QuantityStepper = ({ item, onUpdateQty }: any) => {
    const numScale = useRef(new RNAnimated.Value(1)).current;
    
    const handleQty = (delta: number) => {
        if (item.qty === 1 && delta === -1) {
            triggerHaptic('medium');
        } else {
            triggerHaptic('light');
        }
        onUpdateQty(item.id, delta, item.note);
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

export const CartItemCard: React.FC<CartItemCardProps> = ({ item, onUpdateQty }) => {
    return (
        <View style={{
            flexDirection: 'row', alignItems: 'center', padding: 14, marginBottom: 10,
            backgroundColor: '#FFFFFF', borderRadius: 14,
            shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
        }}>
            <Image source={{ uri: item.image }} style={{ width: 70, height: 70, borderRadius: 10 }} resizeMode="cover" />
            <View style={{ flex: 1, marginLeft: 12 }}>
                <Text numberOfLines={1} style={{ fontSize: 15, fontWeight: '700', color: '#1C1C2E' }}>{item.name}</Text>
                {item.note ? (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                        {item.note.split(',').map((tag: string, i: number) => (
                            <View key={i} style={{ backgroundColor: '#FFF5F0', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2, borderWidth: 1, borderColor: '#FF762220' }}>
                                <Text style={{ fontSize: 10, color: '#E8500A', fontWeight: '600' }}>{tag.trim()}</Text>
                            </View>
                        ))}
                    </View>
                ) : null}
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#1C1C2E', marginTop: 6 }}>₹{item.price * item.qty}</Text>
            </View>
            <QuantityStepper item={item} onUpdateQty={onUpdateQty} />
        </View>
    );
};
