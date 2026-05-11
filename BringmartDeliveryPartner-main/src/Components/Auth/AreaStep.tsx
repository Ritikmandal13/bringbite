import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
} from 'react-native';
import { moderateScale, verticalScale } from 'react-native-size-matters';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../../Constants/constants';
import { useTheme } from '../../Contexts/ThemeContext';
import { useToast } from '../../Contexts/ToastContext';
import { locationAPI } from '../../Api/api';
import AreaModal from './AreaModal';

interface AreaStepProps {
  city: string;
  area: string;
  isAreaLoading: boolean;
  onDetectArea: (selectedArea?: string, coordinates?: { latitude: number; longitude: number }) => void;
}

const extractAreaFromDetails = (details: any, fallbackAddress?: string) => {
  if (!details) return fallbackAddress || '';
  // Prefer sublocality levels as "area"
  if (details.sublocality_level_2) return details.sublocality_level_2;
  if (details.sublocality_level_1) return details.sublocality_level_1;
  if (details.locality) return details.locality; // fallback to city if nothing else
  if (fallbackAddress) {
    const parts = fallbackAddress.split(',').map(p => p.trim()).filter(Boolean);
    if (parts.length >= 1) return parts[0];
  }
  return '';
};

const AreaStep: React.FC<AreaStepProps> = ({ city, area, isAreaLoading, onDetectArea }) => {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);

  const openAreaModal = () => setIsModalVisible(true);
  const closeAreaModal = () => setIsModalVisible(false);

  const handleAreaSelect = (selected: string, coordinates?: { latitude: number; longitude: number }) => {
    if (coordinates) {
      // Prefer reverse geocoding via coordinates to format area consistently
      onDetectArea(undefined, coordinates);
    } else {
      onDetectArea(selected, coordinates);
    }
  };

  const detectAreaByGPS = async (latitude: number, longitude: number) => {
    try {
      setIsDetecting(true);
      const result = await locationAPI.getCityFromCoordinates(latitude, longitude);
      
      if (result && result.fullAddress) {
        const areaOnly = extractAreaFromDetails(result.details, result.fullAddress);
        if (areaOnly) {
          onDetectArea(areaOnly, { latitude, longitude });
          showToast('Area detected', 'success');
        } else {
          showToast('Unable to detect area. Please select manually.', 'error');
        }
      } else {
        showToast('Unable to detect area. Please select manually.', 'error');
      }
    } catch (e) {
      showToast('Unable to detect area. Please try again.', 'error');
    } finally {
      setIsDetecting(false);
    }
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
        {isAreaLoading || isDetecting ? 'Detecting your area...' : 'Select your working area within the city.'}
      </Text>
      <Text style={[styles.cityName, { color: theme.colors.primary }]}>
        {isAreaLoading || isDetecting ? 'Getting area...' : (area || 'Area not selected')}
      </Text>
      <TouchableOpacity
        style={styles.changeCityButton}
        onPress={openAreaModal}
        disabled={isAreaLoading || isDetecting}
      >
        <Text style={[styles.changeCityText, { color: theme.colors.primary }]}>
          {isAreaLoading || isDetecting ? 'Detecting...' : 'Change Area'}
        </Text>
      </TouchableOpacity>

      <AreaModal
        visible={isModalVisible}
        onClose={closeAreaModal}
        onAreaSelect={handleAreaSelect}
        city={city}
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
    width: '100%',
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

export default AreaStep;


