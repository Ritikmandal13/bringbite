import { View, Text, TextInput, ScrollView, TouchableOpacity, FlatList, Image } from "react-native";
import { Search as SearchIcon, SlidersHorizontal, ChevronRight } from "lucide-react-native";
import { categories, restaurants } from "../src/data/mockData";
import { useState } from "react";
import { CategoryCard, RestaurantCard } from "../src/components/Cards";
import { useRouter } from "expo-router";
import triggerHaptic from "../src/utils/haptics";

export default function SearchScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  const filteredRestaurants = restaurants.filter(r => 
    r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.cuisines.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <View className="flex-1 bg-white px-4 pt-14">
      {/* Search Header */}
      <View className="flex-row items-center gap-3 mb-6">
        <View className="flex-1 flex-row items-center bg-white rounded-2xl px-4 py-3 shadow-sm border border-gray-100">
          <SearchIcon size={20} color="#6B7280" />
          <TextInput 
            placeholder="Search for restaurants or dishes..."
            className="flex-1 ml-2 text-dark font-semibold text-sm"
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9CA3AF"
            autoFocus={true}
          />
        </View>
        <TouchableOpacity className="w-12 h-12 bg-dark rounded-2xl items-center justify-center">
          <SlidersHorizontal size={20} color="white" />
        </TouchableOpacity>
      </View>

      {searchQuery.length === 0 ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Recent Searches / Popular Categories */}
          <Text className="text-dark font-black text-lg mb-4">Popular Categories</Text>
          <View className="flex-row flex-wrap justify-between">
            {categories.map(cat => (
              <View key={cat.id} style={{ width: "100%" }}>
                <CategoryCard 
                   name={cat.name}
                   image={cat.image}
                   count={cat.count}
                   bgColor={cat.bgColor}
                />
              </View>
            ))}
          </View>
          
          <Text className="text-dark font-black text-lg mt-6 mb-4">Featured Restaurants</Text>
          <View className="flex-row flex-wrap justify-between">
            {restaurants.slice(0, 2).map(res => (
              <RestaurantCard 
                key={res.id}
                name={res.name}
                logo={res.logo}
                bgColor={res.bgColor}
                onClick={() => router.push(`/restaurant/${res.id}`)}
              />
            ))}
          </View>
        </ScrollView>
      ) : (
        <View className="flex-1">
          <Text className="text-muted font-bold text-xs mb-4 uppercase tracking-widest">
            Showing results for "{searchQuery}"
          </Text>
          <FlatList 
            data={filteredRestaurants}
            keyExtractor={item => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity 
                onPress={() => { triggerHaptic('light'); router.push(`/restaurant/${item.id}`); }}
                className="bg-white rounded-3xl p-4 mb-4 flex-row items-center shadow-sm border border-gray-100"
              >
                 <View className="w-16 h-16 bg-gray-50 rounded-2xl items-center justify-center mr-4 p-2">
                   <Image source={{ uri: item.logo }} className="w-full h-full" resizeMode="contain" />
                 </View>
                 <View className="flex-1">
                    <Text className="text-dark font-black text-base">{item.name}</Text>
                    <Text className="text-muted text-xs">{item.cuisines.join(", ")}</Text>
                 </View>
                 <ChevronRight size={20} color="#E5E7EB" />
              </TouchableOpacity>
            )}
            ListEmptyComponent={() => (
              <View className="items-center justify-center py-20">
                <Text className="text-muted font-bold">No restaurants found :(</Text>
              </View>
            )}
          />
        </View>
      )}
    </View>
  );
}
