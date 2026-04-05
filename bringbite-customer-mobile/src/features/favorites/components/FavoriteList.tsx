import React from 'react';
import { View, FlatList } from 'react-native';
import { RestaurantCard } from "~/src/features/restaurants/components/Cards";

interface FavoriteListProps {
    data: any[];
    onRestaurantClick: (id: number) => void;
}

export const FavoriteList: React.FC<FavoriteListProps> = ({ data, onRestaurantClick }) => {
    return (
        <FlatList
            data={data}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
                <View style={{ marginBottom: 20, shadowColor: '#000', shadowOffset: {width: 0, height: 6}, shadowOpacity: 0.1, shadowRadius: 10, elevation: 4 }}>
                    <RestaurantCard
                        name={item.name}
                        bannerImage={item.bannerImage}
                        logo={item.logo}
                        rating={item.rating}
                        deliveryTime={item.deliveryTime}
                        price={item.price || "200"}
                        cuisines={item.cuisines}
                        promoted={false}
                        onClick={() => onRestaurantClick(item.id)}
                    />
                </View>
            )}
        />
    );
};
