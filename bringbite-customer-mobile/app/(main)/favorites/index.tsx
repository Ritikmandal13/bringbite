import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import triggerHaptic from "~/src/utils/haptics";
import { useSelector } from "react-redux";
import { RootState } from "~/src/store/store";
import { restaurants } from "~/src/data/mockData";

import { FavoritesHeader } from "~/src/features/favorites/components/FavoritesHeader";
import { EmptyFavorites } from "~/src/features/favorites/components/EmptyFavorites";
import { FavoriteList } from "~/src/features/favorites/components/FavoriteList";

export default function FavoritesScreen() {
  const router = useRouter();
  
  const favoriteIds = useSelector((state: RootState) => state.favorites.restaurantIds);
  const favoriteRestaurants = restaurants.filter(r => favoriteIds.includes(r.id));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }} edges={['top']}>
      <StatusBar style="dark" />
      
      <FavoritesHeader 
          title="Favorites"
          onBack={() => { triggerHaptic('light'); router.back(); }} 
      />

      {favoriteRestaurants.length === 0 ? (
        <EmptyFavorites 
            onBrowse={() => { triggerHaptic('selection'); router.push('/(main)/(tabs)' as any); }} 
        />
      ) : (
        <FavoriteList 
            data={favoriteRestaurants}
            onRestaurantClick={(id) => { triggerHaptic('light'); router.push(`/restaurant/${id}`); }}
        />
      )}
    </SafeAreaView>
  );
}
