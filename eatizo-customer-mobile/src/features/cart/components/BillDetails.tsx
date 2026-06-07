import React from 'react';
import { View, Text } from 'react-native';
import { Info } from 'lucide-react-native';

interface BillDetailsProps {
    itemTotal: number;
    deliveryFee: number;
    platformFee: number;
    coupon: any;
    grandTotal: number;
}

export const BillDetails: React.FC<BillDetailsProps> = ({ 
    itemTotal, 
    deliveryFee, 
    platformFee, 
    coupon, 
    grandTotal 
}) => {
    const couponDiscount = coupon ? coupon.discount : 0;
    
    return (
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
    );
};
