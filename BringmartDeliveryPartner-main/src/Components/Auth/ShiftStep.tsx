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
import { Clock } from 'react-native-feather';
import { useTheme } from '../../Contexts/ThemeContext';

interface ShiftStepProps {
  selectedShift: string;
  updateFormData: (field: 'shift', value: string) => void;
  onValidationChange?: (isValid: boolean) => void;
}

const ShiftStep: React.FC<ShiftStepProps> = ({
  selectedShift,
  updateFormData,
  onValidationChange,
}) => {
  const { theme, isDark } = useTheme();
  const shifts = [
    { id: 'morning_7_11', name: 'Morning 7AM to Evening 11AM', duration: '4 hours', break: '0 mins' },
    { id: 'afternoon_11_3', name: 'Evening 11AM to Afternoon 3PM', duration: '4 hours', break: '0 mins' },
    { id: 'evening_4_8', name: 'Evening 4PM to Evening 8PM', duration: '4 hours', break: '0 mins' },
    { id: 'evening_8_12', name: 'Evening 8PM to Evening 12PM', duration: '4 hours', break: '0 mins' },
  ];

  // Use ref to avoid dependency issues
  const onValidationChangeRef = useRef(onValidationChange);
  onValidationChangeRef.current = onValidationChange;

  // Validation function
  const validateForm = () => {
    const isValid = selectedShift !== '';
    onValidationChangeRef.current?.(isValid);
    return isValid;
  };

  // Validate form whenever selectedShift changes
  useEffect(() => {
    validateForm();
  }, [selectedShift]);

  return (
    <View style={styles.container}>
      <Text style={[styles.stepTitle, { color: theme.colors.onSurface }]}>Select Shift</Text>
      <Text style={[styles.stepSubtitle, { color: theme.colors.onSurfaceVariant }]}>Select your shift timings when you want to deliver orders for Bringmart.</Text>

      {shifts.map((shift) => (
        <TouchableOpacity
          key={shift.id}
          style={[
            styles.shiftCard,
            { 
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outline
            },
            selectedShift === shift.id && [
              styles.shiftCardActive,
              { 
                backgroundColor: theme.colors.primary + '20',
                borderColor: theme.colors.primary
              }
            ]
          ]}
          onPress={() => updateFormData('shift', shift.id)}
        >
          <View style={styles.shiftRadio}>
            <View style={[
              styles.radioButton,
              { borderColor: theme.colors.outline },
              selectedShift === shift.id && [
                styles.radioButtonActive,
                { borderColor: theme.colors.primary }
              ]
            ]}>
              {selectedShift === shift.id && <View style={[styles.radioButtonInner, { backgroundColor: theme.colors.primary }]} />}
            </View>
          </View>
          <View style={styles.shiftInfo}>
            <Text style={[styles.shiftName, { color: theme.colors.onSurface }]}>{shift.name}</Text>
            <Text style={[styles.shiftDuration, { color: theme.colors.onSurfaceVariant }]}>{shift.duration}</Text>
            <View style={styles.shiftBreak}>
              <Clock width={12} height={12} stroke={COLORS.green} style={styles.breakIcon} />
              <Text style={[styles.breakText, { color: COLORS.green }]}>Break {shift.break}</Text>
            </View>
          </View>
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
  shiftCard: {
    flexDirection: 'row',
    alignItems: 'center',    
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: scale(SPACING.sm),
    paddingHorizontal: scale(SPACING.md),
    marginBottom: verticalScale(SPACING.sm),
    borderWidth: 1,
  },
  shiftCardActive: {
    // backgroundColor and borderColor will be set dynamically
  },
  shiftRadio: {
    marginRight: scale(SPACING.md),
  },
  shiftInfo: {
    flex: 1,
  },
  shiftName: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: '600',
    marginBottom: verticalScale(4),
  },
  shiftDuration: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    marginBottom: verticalScale(4),
  },
  shiftBreak: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  breakIcon: {
    marginRight: scale(4),
  },
  breakText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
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

export default ShiftStep;
