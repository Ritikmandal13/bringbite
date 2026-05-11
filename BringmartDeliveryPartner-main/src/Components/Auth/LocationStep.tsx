import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../Constants/constants';
import LocationModal from './LocationModal';
import { locationAPI } from '../../Api/api';
import { useToast } from '../../Contexts/ToastContext';
import { useTheme } from '../../Contexts/ThemeContext';

interface LocationStepProps {
  city: string;
  isLocationLoading: boolean;
  onDetectLocation: (selectedLocation?: string, coordinates?: { latitude: number; longitude: number }) => void;
}

const LocationStep: React.FC<LocationStepProps> = ({
  city,
  isLocationLoading,
  onDetectLocation,
}) => {

  const { theme, isDark } = useTheme();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [availableCities, setAvailableCities] = useState([]);
  const [isValidatingLocation, setIsValidatingLocation] = useState(false);
  const { showToast } = useToast();

  // Extract probable city from a full address string like
  // "TRF Colony, Birsanagar, Jamshedpur, Jharkhand" -> "Jamshedpur"
  const extractCityFromAddress = (value?: string) => {
    if (!value) return '';
    const parts = value.split(',').map(p => p.trim()).filter(Boolean);
    if (parts.length >= 2) {
      // Heuristic: city is second last component before state/country
      return parts[parts.length - 2];
    }
    return parts[0] || '';
  };

  // Validate GPS location against service areas
  const validateLocation = async (latitude: number, longitude: number) => {

    try {
      setIsValidatingLocation(true);
      const result = await locationAPI.checkLocationAvailability(latitude, longitude);

      if (result.success && result.isAvailable) {
        // Location is available, update with city info (only city)
        const cityName = extractCityFromAddress(`${result.city.name}`);
        onDetectLocation(cityName, { latitude, longitude });
        showToast(result.message, 'success');
      } else {
        // Location not available, show available cities
        if (result.availableCities) {
          setAvailableCities(result.availableCities);
          showToast(result.message, 'error');
          Alert.alert(
            'Service Not Available',
            result.message,
            [
              {
                text: 'Select Different City',
                onPress: () => setIsModalVisible(true)
              },
              {
                text: 'Cancel',
                style: 'cancel'
              }
            ]
          );
        } else {
          showToast(result.message, 'error');
        }
      }
    } catch (error) {
      showToast('Error validating location', 'error');
      showToast('Unable to validate location. Please try again.', 'error');
    } finally {
      setIsValidatingLocation(false);
    }
  };

  const handleLocationSelect = (location: string, coordinates?: { latitude: number; longitude: number }) => {
    if (coordinates) {
      // Validate the selected location
      validateLocation(coordinates.latitude, coordinates.longitude);
    } else {
      // Update the city in the parent component without validation
      const cityOnly = extractCityFromAddress(location);
      if (onDetectLocation) {
        onDetectLocation(cityOnly, coordinates);
      }
    }
  };

  const openLocationModal = () => {
    setIsModalVisible(true);
  };

  const closeLocationModal = () => {
    setIsModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.locationIconContainer}>
        <Image
          source={require('../../../assets/icons/location.png')}
          style={styles.locationImage}
          resizeMode="cover"
        />
      </View>
      <Text style={[styles.stepTitle, { color: theme.colors.onSurface }]}>
        {isLocationLoading ? 'Detecting your location...' : 'We\'ve auto detected your location. This is where you will work.'}
      </Text>
      <Text style={[styles.cityName, { color: theme.colors.primary }]}>
        {isLocationLoading ? 'Getting location...' : (extractCityFromAddress(city) || 'Location not detected')}
      </Text>
      <TouchableOpacity
        style={styles.changeCityButton}
        onPress={openLocationModal}
        disabled={isLocationLoading}
      >
        <Text style={[styles.changeCityText, { color: theme.colors.primary }]}>
          {isLocationLoading ? 'Detecting...' : 'Change City'}
        </Text>
      </TouchableOpacity>

      {/* Location Modal */}
      <LocationModal
        visible={isModalVisible}
        onClose={closeLocationModal}
        onLocationSelect={handleLocationSelect}
        availableCities={availableCities}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: verticalScale(SPACING.lg),
  },
  stepTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.md),
  },
  locationIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationImage: {
    width: "100%",
    height: verticalScale(350),
  },
  cityName: {
    fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
    fontWeight: TYPOGRAPHY.h2.fontWeight,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.lg),
  },
  changeCityButton: {
    alignItems: 'center',
  },
  changeCityText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: '500',
  },
});

export default LocationStep;
