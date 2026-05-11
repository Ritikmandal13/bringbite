import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../Constants/constants';
import { useTheme } from '../../Contexts/ThemeContext';

interface VehicleStepProps {
  selectedVehicle: string;
  updateFormData: (field: 'vehicle', value: string) => void;
  onValidationChange?: (isValid: boolean) => void;
}

const VehicleStep: React.FC<VehicleStepProps> = ({
  selectedVehicle,
  updateFormData,
  onValidationChange,
}) => {
  const { theme, isDark } = useTheme();
  const vehicles = [
    { id: 'cycle', name: 'Cycle', icon: '🚲' },
    { id: 'bike', name: 'Bike', icon: '🏍️' },
    { id: 'electric_bike', name: 'Electric bike', icon: '🛵' },
    { id: 'electric_cycle', name: 'Electric cycle', icon: '🚲' },   
  ];

  // Use ref to avoid dependency issues
  const onValidationChangeRef = useRef(onValidationChange);
  onValidationChangeRef.current = onValidationChange;

  // Validation function
  const validateForm = () => {
    const isValid = selectedVehicle !== '';
    onValidationChangeRef.current?.(isValid);
    return isValid;
  };

  // Validate form whenever selectedVehicle changes
  useEffect(() => {
    validateForm();
  }, [selectedVehicle]);

  return (
    <View style={styles.container}>
      <Text style={[styles.stepTitle, { color: theme.colors.onSurface }]}>Choose Your Preferred Delivery Vehicle</Text>
      <Text style={[styles.stepSubtitle, { color: theme.colors.onSurfaceVariant }]}>Select the vehicle you own and feel comfortable using for delivering orders.</Text>

      {vehicles.map((vehicle) => (
        <TouchableOpacity
          key={vehicle.id}
          style={[
            styles.vehicleCard,
            { 
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outline
            },
            selectedVehicle === vehicle.id && [
              styles.vehicleCardActive,
              { 
                backgroundColor: theme.colors.primary + '20',
                borderColor: theme.colors.primary
              }
            ]
          ]}
          onPress={() => updateFormData('vehicle', vehicle.id)}
        >
          <View style={styles.vehicleRadio}>
            <View style={[
              styles.radioButton,
              { borderColor: theme.colors.outline },
              selectedVehicle === vehicle.id && [
                styles.radioButtonActive,
                { borderColor: theme.colors.primary }
              ]
            ]}>
              {selectedVehicle === vehicle.id && <View style={[styles.radioButtonInner, { backgroundColor: theme.colors.primary }]} />}
            </View>
          </View>
          <View style={styles.vehicleInfo}>
            <Text style={[styles.vehicleName, { color: theme.colors.onSurface }]}>{vehicle.name}</Text>
          </View>
          {vehicle.icon && (
            <View style={styles.vehicleIcon}>
              <Text style={styles.vehicleIconText}>{vehicle.icon}</Text>
            </View>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,    
  },
  stepTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  stepSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    textAlign: 'center',
    marginBottom: verticalScale(SPACING['lg']),
  },
  vehicleCard: {
    flexDirection: 'row',
    alignItems: 'center',    
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: scale(SPACING.sm),
    paddingHorizontal: scale(SPACING.md),
    marginBottom: verticalScale(SPACING.sm),
    borderWidth: 1,
  },
  vehicleCardActive: {
    // backgroundColor and borderColor will be set dynamically
  },
  vehicleRadio: {
    marginRight: scale(SPACING.md),
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleName: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: '500',
  },
  vehicleIcon: {
    marginLeft: scale(SPACING.md),
  },
  vehicleIconText: {
    fontSize: moderateScale(32),
  },
  radioButton: {
    width: moderateScale(16),
    height: moderateScale(16),
    borderRadius: moderateScale(10),
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonActive: {
    // borderColor will be set dynamically
  },
  radioButtonInner: {
    width: moderateScale(10),
    height: moderateScale(10),
    borderRadius: moderateScale(5),
  },
});

export default VehicleStep;
