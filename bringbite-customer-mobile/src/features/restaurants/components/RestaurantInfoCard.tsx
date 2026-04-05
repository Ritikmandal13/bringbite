import React from 'react';
import { View, Text, Image, ScrollView, StyleSheet } from 'react-native';
import { Star, Clock, Check } from 'lucide-react-native';

interface RestaurantInfoCardProps {
    restaurant: any;
}

export const RestaurantInfoCard: React.FC<RestaurantInfoCardProps> = ({ restaurant }) => {
    return (
        <View style={{ backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: 16, marginTop: -20, zIndex: 2 }}>
            <View style={{ padding: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={{ fontSize: 24, fontWeight: '800', color: '#1C1C2E' }}>{restaurant.name}</Text>
                            {restaurant.isPureVeg && (
                                <View style={{ width: 14, height: 14, borderWidth: 1.5, borderColor: '#2E7D32', borderRadius: 3, alignItems: 'center', justifyContent: 'center' }}>
                                    <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#2E7D32' }} />
                                </View>
                            )}
                            {restaurant.isVerified && <View style={styles.verifiedBadge}><Check size={10} color="#FFFFFF" /></View>}
                        </View>
                        <Text style={{ fontSize: 13, color: '#888888', marginTop: 4 }}>{restaurant.cuisines.join(' • ')}</Text>
                    </View>
                    <View style={{ width: 50, height: 50, borderRadius: 12, overflow: 'hidden', backgroundColor: restaurant.bgColor || '#FFFFFF', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 }}>
                        <Image 
                            source={typeof restaurant.logo === 'string' ? { uri: restaurant.logo } : restaurant.logo} 
                            style={{ width: '80%', height: '80%' }} 
                            resizeMode="contain" 
                        />
                    </View>
                </View>

                {/* Stats Row */}
                <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                            <Star size={14} color="#E8500A" fill="#E8500A" />
                            <Text style={{ fontSize: 15, fontWeight: '700', color: '#1C1C2E' }}>{restaurant.rating}</Text>
                        </View>
                        <Text style={{ fontSize: 11, color: '#888888', marginTop: 2 }}>{restaurant.reviews} Reviews</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.statItem}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                            <Clock size={14} color="#E8500A" />
                            <Text style={{ fontSize: 15, fontWeight: '700', color: '#1C1C2E' }}>{restaurant.deliveryTime}m</Text>
                        </View>
                        <Text style={{ fontSize: 11, color: '#888888', marginTop: 2 }}>Delivery</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.statItem}>
                        <Text style={{ fontSize: 15, fontWeight: '700', color: '#1C1C2E' }}>{(restaurant.price || '₹0').split(' ')[0]}</Text>
                        <Text style={{ fontSize: 11, color: '#888888', marginTop: 2 }}>Min Order</Text>
                    </View>
                </View>

                {/* Offers Strip */}
                {restaurant.offers && restaurant.offers.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14 }}>
                        {restaurant.offers.map((o: any) => (
                            <View key={o.id} style={styles.offerPill}>
                                <Text style={{ fontSize: 11, fontWeight: '700', color: '#E8500A' }}>% {o.text}</Text>
                            </View>
                        ))}
                    </ScrollView>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    verifiedBadge: {
        width: 14, height: 14, borderRadius: 7,
        backgroundColor: '#1E3A8A', alignItems: 'center', justifyContent: 'center',
    },
    statsContainer: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#F8F8F8', borderRadius: 14,
        paddingVertical: 12, paddingHorizontal: 16, marginTop: 14,
    },
    statItem: { flex: 1, alignItems: 'center' },
    divider: { width: 1, height: 24, backgroundColor: '#EEEEEE' },
    offerPill: {
        borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#E8500A',
        backgroundColor: '#FFF3EE', borderRadius: 100,
        paddingHorizontal: 12, paddingVertical: 6, marginRight: 8,
    },
});
