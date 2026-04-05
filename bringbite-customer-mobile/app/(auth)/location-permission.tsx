import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, Alert, ActivityIndicator, Linking, AppState } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MapPin, Navigation } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { useDispatch } from 'react-redux';
import { setLocation } from '~/src/store/slices/locationSlice';
import triggerHaptic from '~/src/utils/haptics';

export default function LocationPermissionScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);

  const fetchAndSetLocation = async () => {
    try {
      let location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      
      let reverseGeocode = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude
      });

      if (reverseGeocode.length > 0) {
        const address = reverseGeocode[0];
        const mainArea = address.subregion || address.city || address.district || "Current Location";
        const detailedArea = [address.name, address.street, address.region].filter(Boolean).join(', ');
        
        router.push({
          pathname: '/search/map' as any,
          params: {
            lat: location.coords.latitude,
            lng: location.coords.longitude,
            title: mainArea,
            subtitle: detailedArea
          }
        });
      } else {
        Alert.alert("Error", "Could not fetch address details.");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Could not pinpoint location. Please search manually.");
      router.push('/search/manual' as any);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAllowLocation = async () => {
    setIsLoading(true);
    try {
      let { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();
      
      if (status === 'granted') {
        await fetchAndSetLocation();
      } else if (!canAskAgain) {
        // User checked "Don't ask again"
        setIsLoading(false);
        Alert.alert(
          "📍 Location access blocked",
          "To enable, go to Settings -> Apps -> BringBite -> Permissions",
          [
            { text: "Manual Search", onPress: () => router.push('/search/manual' as any) },
            { text: "Open Settings", onPress: () => Linking.openSettings() }
          ]
        );
      } else {
        // User just denied it once
        setIsLoading(false);
        router.push('/search/manual' as any);
      }
    } catch (e) {
      setIsLoading(false);
      console.warn(e);
      router.push('/search/manual' as any);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 justify-center items-center px-6">
        <View className="w-32 h-32 bg-orange-50 rounded-full items-center justify-center mb-8">
          <MapPin size={56} color="#FF8A00" strokeWidth={2} />
        </View>

        <Text className="text-3xl font-black text-dark text-center mb-4 tracking-tight">
          Let us find food{"\n"}near you
        </Text>
        <Text className="text-[15px] font-medium text-gray-500 text-center mb-10 leading-6 px-4">
          Enable location to see restaurants, delivery times, and accurate fees for your area.
        </Text>

        <View className="w-full gap-4 mt-auto mb-8">
          <TouchableOpacity 
            onPress={() => { triggerHaptic('medium'); handleAllowLocation(); }}
            disabled={isLoading}
            activeOpacity={0.8}
            className="w-full bg-primary py-4 rounded-full flex-row items-center justify-center shadow-md shadow-orange-200"
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Navigation size={20} color="white" style={{ marginRight: 8 }} />
                <Text className="text-white font-bold text-[16px] text-center ml-2">
                  Allow Location Access
                </Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => { triggerHaptic('light'); router.push('/search/manual' as any); }}
            disabled={isLoading}
            activeOpacity={0.8}
            className="w-full py-4 rounded-full"
          >
            <Text className="text-primary font-bold text-[16px] text-center">
              Enter location manually
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
