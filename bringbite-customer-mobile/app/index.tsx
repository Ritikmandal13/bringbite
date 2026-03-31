import { ScrollView, View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Hero } from "../src/components/Hero";

export default function Home() {
  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        <Hero />
        
        {/* Additional sections can be added here */}
        <View className="p-4">
          <Text className="text-xl font-display text-dark font-bold mb-4">Popular Near You</Text>
          {/* Restaurants list will go here */}
          <View className="h-40 bg-gray-50 rounded-2xl border border-gray-100 items-center justify-center">
            <Text className="text-muted italic">Restaurant cards coming soon...</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

