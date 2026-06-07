import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Star } from 'lucide-react-native';

interface TiffinInfoCardProps {
    provider: any;
}

export const TiffinInfoCard: React.FC<TiffinInfoCardProps> = ({ provider }) => {
    return (
        <View style={{ backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: 16, marginTop: -20, zIndex: 2 }}>
            <View style={{ padding: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={{ fontSize: 24, fontWeight: '800', color: '#1C1C2E' }}>{provider.name}</Text>
                        </View>
                        <Text style={{ fontSize: 13, color: '#888888', marginTop: 4 }}>{provider.cuisines.join(' • ')}</Text>
                    </View>
                </View>

                <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Star size={16} color="#E8500A" fill="#E8500A" />
                            <Text style={{ fontSize: 16, fontWeight: '800', color: '#1C1C2E' }}>{provider.rating}</Text>
                        </View>
                        <Text style={{ fontSize: 11, color: '#888888', marginTop: 2 }}>{provider.reviews} ratings</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.statItem}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: '#FFF3EE', alignItems: 'center', justifyContent: 'center' }}>
                                <Text style={{ color: '#E8500A', fontSize: 10, fontWeight: '900' }}>₹</Text>
                            </View>
                            <Text style={{ fontSize: 16, fontWeight: '800', color: '#1C1C2E' }}>{provider.pricePerMeal}</Text>
                        </View>
                        <Text style={{ fontSize: 11, color: '#888888', marginTop: 2 }}>Per Meal</Text>
                    </View>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    statsContainer: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#F8F8F8', borderRadius: 14,
        paddingVertical: 12, paddingHorizontal: 16, marginTop: 14,
    },
    statItem: { flex: 1, alignItems: 'center' },
    divider: { width: 1, height: 24, backgroundColor: '#EEEEEE' },
});
