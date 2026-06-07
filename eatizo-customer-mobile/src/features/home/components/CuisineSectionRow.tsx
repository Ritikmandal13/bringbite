import React from "react";
import { View, Text, TouchableOpacity, FlatList } from "react-native";
import { RestaurantCard } from "~/src/features/restaurants/components/Cards";
import triggerHaptic from "~/src/utils/haptics";

interface CuisineSectionRowProps {
  title: string;
  restaurants: any[];
  tags: string[];
  router: any;
  onRestaurantClick: (id: string | number) => void;
}

const CUISINE_CARD_WIDTH = 170;

export const CuisineSectionRow: React.FC<CuisineSectionRowProps> = ({ title, restaurants: allRestaurants, tags, router, onRestaurantClick }) => {
  const filtered = allRestaurants.filter(r =>
    r.cuisines.some((c: string) => tags.some(t => c.toLowerCase().includes(t.toLowerCase())))
  );

  return (
    <>
      {filtered.length > 0 && (
        <View style={{ marginTop: 28 }}>
          {/* Header */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 12 }}>
            <Text style={{ fontSize: 17, fontWeight: '800', color: '#1C1C2E' }}>
              {title}
            </Text>
            <TouchableOpacity activeOpacity={0.7} onPress={() => triggerHaptic('light')}>
              <Text style={{ color: '#E8500A', fontSize: 13, fontWeight: '600' }}>See All →</Text>
            </TouchableOpacity>
          </View>

          {/* Horizontal List */}
          <FlatList
            data={filtered}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16 }}
            keyExtractor={(item) => String(item.id)}
            ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
            renderItem={({ item }) => (
              <RestaurantCard
                name={item.name}
                logo={item.logo}
                bannerImage={item.bannerImage}
                rating={item.rating}
                deliveryTime={item.deliveryTime}
                price={item.price}
                cuisines={item.cuisines}
                onClick={() => onRestaurantClick(item.id)}
                compact={true}
                cardWidth={CUISINE_CARD_WIDTH}
              />
            )}
          />
        </View>
      )}
    </>
  );
}
