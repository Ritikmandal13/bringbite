import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronLeft } from "lucide-react-native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import triggerHaptic from "../src/utils/haptics";
import { useSelector } from "react-redux";
import { RootState } from "../src/store/store";
import { restaurants } from "../src/data/mockData";
import { RestaurantCard } from "../src/components/Cards";

export default function FavoritesScreen() {
  const router = useRouter();
  
  const favoriteIds = useSelector((state: RootState) => state.favorites.restaurantIds);
  const favoriteRestaurants = restaurants.filter(r => favoriteIds.includes(r.id));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => {
            triggerHaptic('light');
            router.back();
          }} 
          style={styles.backButton}
        >
          <ChevronLeft size={24} color="#1C1C2E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Favorites</Text>
        <View style={{ width: 40 }} />
      </View>

      {favoriteRestaurants.length === 0 ? (
        <View style={styles.content}>
          <View style={styles.emojiContainer}>
            <Text style={styles.emoji}>❤️</Text>
          </View>
          <Text style={styles.title}>No Favorites Yet</Text>
          <Text style={styles.subtitle}>You haven't saved any restaurants to your favorites. Start browsing to find your new go-to spots!</Text>
          
          <TouchableOpacity 
            style={styles.ctaButton}
            activeOpacity={0.8}
            onPress={() => {
              triggerHaptic('selection');
              router.push('/(tabs)');
            }}
          >
            <Text style={styles.ctaText}>Browse Restaurants</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={favoriteRestaurants}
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
                onClick={() => {
                  triggerHaptic('light');
                  router.push(`/restaurant/${item.id}`);
                }}
              />
            </View>
          )}
        />
      )}

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1C1C2E',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  emojiContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FFF4ED',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emoji: {
    fontSize: 64,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: '#111827',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  ctaButton: {
    backgroundColor: '#E8500A',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#E8500A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  }
});
