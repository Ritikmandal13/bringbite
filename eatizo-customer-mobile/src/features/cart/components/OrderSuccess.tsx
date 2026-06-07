import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle } from 'lucide-react-native';

export const OrderSuccess = () => {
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
};
