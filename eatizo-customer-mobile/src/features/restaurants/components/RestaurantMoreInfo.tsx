import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ChevronLeft, Clock, MapPin, Phone } from 'lucide-react-native';

interface RestaurantMoreInfoProps {
    restaurant: any;
    expanded: boolean;
    onToggle: () => void;
}

export const RestaurantMoreInfo: React.FC<RestaurantMoreInfoProps> = ({
    restaurant,
    expanded,
    onToggle
}) => {
    return (
        <View style={{ borderTopWidth: 1, borderTopColor: '#F0F0F0', marginTop: 40, paddingVertical: 20 }}>
            <TouchableOpacity onPress={onToggle} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#1C1C2E' }}>Restaurant Info & Safety</Text>
                <ChevronLeft size={16} color="#888888" style={{ transform: [{ rotate: expanded ? '90deg' : '-90deg' }] }} />
            </TouchableOpacity>
            
            {expanded && (
                <View style={{ marginTop: 16 }}>
                    <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                        <Clock size={16} color="#888888" />
                        <View>
                            <Text style={{ fontSize: 13, fontWeight: '600', color: restaurant.moreInfo?.openNow ? '#2E7D32' : '#D32F2F' }}>
                                {restaurant.moreInfo?.openNow ? 'Open Now' : 'Closed'}
                                {restaurant.moreInfo?.closesAt && ` • Closes at ${restaurant.moreInfo.closesAt}`}
                            </Text>
                        </View>
                    </View>

                    {restaurant.moreInfo?.address && (
                        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                            <MapPin size={16} color="#888888" />
                            <Text style={{ flex: 1, fontSize: 13, color: '#444444' }}>{restaurant.moreInfo.address}</Text>
                        </View>
                    )}

                    {restaurant.moreInfo?.phone && (
                        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                            <Phone size={16} color="#888888" />
                            <Text style={{ fontSize: 13, color: '#444444' }}>{restaurant.moreInfo.phone}</Text>
                        </View>
                    )}

                    {restaurant.moreInfo?.fssai && (
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                            <Text style={{ fontSize: 12, fontWeight: '700', color: '#888888' }}>FSSAI LIC NO:</Text>
                            <Text style={{ fontSize: 12, color: '#444444' }}>{restaurant.moreInfo.fssai}</Text>
                        </View>
                    )}
                </View>
            )}
        </View>
    );
};
