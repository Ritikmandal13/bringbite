import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface EmptyCartProps {
    onBrowse: () => void;
}

export const EmptyCart: React.FC<EmptyCartProps> = ({ onBrowse }) => {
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
                onPress={onBrowse}
                activeOpacity={0.9}
                style={{ height: 48, paddingHorizontal: 32, borderRadius: 100, backgroundColor: '#E8500A', alignItems: 'center', justifyContent: 'center' }}
            >
                <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '700' }}>Browse Restaurants</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
};
