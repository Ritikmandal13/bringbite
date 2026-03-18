import { View, ScrollView, Text, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { Hero } from "../../src/components/Hero";
import { RestaurantCard, CategoryCard } from "../../src/components/Cards";
import { restaurants, categories } from "../../src/data/mockData";
import { ChevronRight } from "lucide-react-native";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-[#FFF5EC]" edges={['top', 'bottom']}>
      <StatusBar style="dark" backgroundColor="#FFF5EC" />
      <ScrollView 
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[1]}
      >
        <Hero section="top" />
        <Hero section="search" />
        <Hero section="bottom" />
        
        {/* Featured Categories */}
        <View className="px-4 py-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-dark font-black text-xl">What's on your mind?</Text>
            <TouchableOpacity className="flex-row items-center">
              <Text className="text-primary font-bold text-xs mr-1">See All</Text>
              <ChevronRight size={14} color="#FF8A00" />
            </TouchableOpacity>
          </View>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: 16 }}
            className="flex-row"
          >
            {categories.map((cat) => (
              <CategoryCard 
                key={cat.id}
                name={cat.name} 
                image={cat.image} 
                count={cat.count} 
                bgColor={cat.bgColor}
              />
            ))}
          </ScrollView>
        </View>

        {/* Popular Restaurants */}
        <View className="px-4 py-4 bg-white/50 rounded-t-[40px] shadow-sm">
          <View className="flex-row items-center justify-between mb-6 pt-4">
            <View>
              <View className="flex-row items-center mb-1">
                <View className="w-8 h-1 bg-primary rounded-full mr-2" />
                <Text className="text-primary font-black text-[10px] uppercase tracking-widest">Top Rated</Text>
              </View>
              <Text className="text-dark font-black text-2xl">Popular Restaurants</Text>
            </View>
          </View>
          
          <View className="flex-col pb-4">
            {restaurants.map((res) => (
              <RestaurantCard 
                key={res.id}
                name={res.name}
                logo={res.logo}
                bannerImage={res.bannerImage}
                rating={res.rating}
                deliveryTime={res.deliveryTime}
                price={res.price}
                cuisines={res.cuisines}
                onClick={() => router.push(`/restaurant/${res.id}`)}
              />
            ))}
          </View>
        </View>

        {/* Extra Bottom Spacing for Tab Bar visibility */}
        <View className="h-20" />
      </ScrollView>
    </SafeAreaView>
  );
}
