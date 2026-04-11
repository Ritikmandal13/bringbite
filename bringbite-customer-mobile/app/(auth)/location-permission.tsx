import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, ActivityIndicator, Linking, AppState, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MapPin, Navigation } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { useDispatch } from 'react-redux';
import { setLocation } from '~/src/store/slices/locationSlice';
import triggerHaptic from '~/src/utils/haptics';
import { useAppUI } from '~/src/context/AppUIProvider';

export default function LocationPermissionScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const { showAlert } = useAppUI();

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
        showAlert({ title: "Error", message: "Could not fetch address details." });
      }
    } catch (error) {
      console.error(error);
      showAlert({ title: "Error", message: "Could not pinpoint location. Please search manually." });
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
        showAlert({
          title: "📍 Location access blocked",
          message: "To enable, go to Settings -> Apps -> BringBite -> Permissions",
          buttons: [
            { text: "Manual Search", onPress: () => router.push('/search/manual' as any) },
            { text: "Open Settings", onPress: () => Linking.openSettings() }
          ]
        });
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
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <MapPin size={56} color="#FF8A00" strokeWidth={2} />
        </View>

        <Text style={styles.titleText}>
          Let us find food{"\n"}near you
        </Text>
        <Text style={styles.subtitleText}>
          Enable location to see restaurants, delivery times, and accurate fees for your area.
        </Text>

        <View style={styles.buttonGroup}>
          <TouchableOpacity 
            onPress={() => { triggerHaptic('medium'); handleAllowLocation(); }}
            disabled={isLoading}
            activeOpacity={0.8}
            style={styles.primaryButton}
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Navigation size={20} color="white" style={{ marginRight: 8 }} />
                <Text style={styles.primaryButtonText}>
                  Allow Location Access
                </Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => { triggerHaptic('light'); router.push('/search/manual' as any); }}
            disabled={isLoading}
            activeOpacity={0.8}
            style={styles.secondaryButton}
          >
            <Text style={styles.secondaryButtonText}>
              Enter location manually
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  iconContainer: {
    width: 128,
    height: 128,
    backgroundColor: '#FFF7ED', // orange-50 equivalent
    borderRadius: 64,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  titleText: {
    fontSize: 30,
    fontWeight: '900',
    color: '#03081F', // dark
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  subtitleText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#6B7280', // gray-500
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 24,
    paddingHorizontal: 16,
  },
  buttonGroup: {
    width: '100%',
    gap: 16,
    marginTop: 'auto',
    marginBottom: 32,
  },
  primaryButton: {
    width: '100%',
    backgroundColor: '#FF8A00', // primary
    paddingVertical: 16,
    borderRadius: 9999, // full
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FED7AA', // orange-200
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 4,
  },
  primaryButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
    marginLeft: 8,
  },
  secondaryButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 9999, // full
  },
  secondaryButtonText: {
    color: '#FF8A00', // primary
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
  },
});
