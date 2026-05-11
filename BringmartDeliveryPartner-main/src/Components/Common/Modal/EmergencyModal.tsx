import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Linking,
  Alert,
} from 'react-native';
import { BlurView } from '@react-native-community/blur';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../../Constants/constants';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../../Contexts/ThemeContext';

interface EmergencyModalProps {
  visible: boolean;
  onClose: () => void;
}

const EmergencyModal: React.FC<EmergencyModalProps> = ({ visible, onClose }) => {
  const { top, bottom } = useSafeAreaInsets();
  const { theme, isDark } = useTheme();

  const handleCallPolice = () => {
    Alert.alert(
      'Call Police',
      'Are you sure you want to call the police?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Call',
          onPress: () => {
            Linking.openURL('tel:100');
          },
        },
      ]
    );
  };

  const handleCallAmbulance = () => {
    Alert.alert(
      'Call Ambulance',
      'Are you sure you want to call for an ambulance?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Call',
          onPress: () => {
            Linking.openURL('tel:108');
          },
        },
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        {/* Blur Background */}
        {visible && (
          <BlurView
            style={StyleSheet.absoluteFillObject}
            blurType="dark"
            blurAmount={10}
            reducedTransparencyFallbackColor="rgba(0, 0, 0, 0.7)"
          />
        )}
        <TouchableOpacity style={styles.backdrop} onPress={onClose} />
        <View style={[styles.modalContainer, { paddingTop: top - 10, paddingBottom: bottom - 10, backgroundColor: theme.colors.surface }]}>
          <View style={[styles.modalHeader, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.emergencyIconContainer}>
              <Ionicons name="warning" size={moderateScale(16)} color={COLORS.white} />
            </View>
            <Text style={[styles.modalTitle, { color: theme.colors.onSurface }]}>Emergency Services</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons style={{ color: theme.colors.onSurface }} name="close" size={moderateScale(20)} color={COLORS.gray500} />
            </TouchableOpacity>
          </View>

          <View style={styles.emergencyOptions}>
            <TouchableOpacity style={[styles.emergencyOption, { backgroundColor: theme.colors.surfaceVariant }]} onPress={handleCallPolice}>
              <View style={styles.optionIconContainer}>
                <Ionicons name="shield" size={moderateScale(16)} color={COLORS.white} />
              </View>
              <View style={styles.optionContent}>
                <Text style={[styles.optionTitle, { color: theme.colors.onSurface }]}>Call Police</Text>
                <Text style={[styles.optionSubtitle, { color: theme.colors.onSurfaceVariant }]}>Emergency: 100</Text>
              </View>
              <Ionicons name="call" size={moderateScale(16)} color={COLORS.primary} />
            </TouchableOpacity>

            <TouchableOpacity style={[styles.emergencyOption, { backgroundColor: theme.colors.surfaceVariant }]} onPress={handleCallAmbulance}>
              <View style={[styles.optionIconContainer, { backgroundColor: '#10B981' }]}>
                <Ionicons name="medical" size={moderateScale(16)} color={COLORS.white} />
              </View>
              <View style={styles.optionContent}>
                <Text style={[styles.optionTitle, { color: theme.colors.onSurface }]}>Call Ambulance</Text>
                <Text style={[styles.optionSubtitle, { color: theme.colors.onSurfaceVariant }]}>Medical Emergency: 108</Text>
              </View>
              <Ionicons name="call" size={moderateScale(16)} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          <View style={[styles.emergencyInfo, { backgroundColor: theme.colors.surfaceVariant }]}>
            <Text style={[styles.infoText, { color: theme.colors.onSurface }]}>
              In case of emergency, these services will connect you directly to the appropriate authorities.
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
  },
  modalContainer: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: BORDER_RADIUS.lg,
    borderTopRightRadius: BORDER_RADIUS.lg,
    paddingHorizontal: wp('4%'),
    height: "auto",
    ...SHADOWS.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.lg),
  },
  emergencyIconContainer: {
    width: moderateScale(30),
    height: moderateScale(30),
    borderRadius: moderateScale(20),
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(SPACING.sm),
  },
  modalTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
    color: COLORS.gray900,
    flex: 1,
  },
  closeButton: {
    width: moderateScale(30),
    height: moderateScale(30),
    borderRadius: moderateScale(16),
    justifyContent: 'center',
    alignItems: 'center',
  },
  emergencyOptions: {
    gap: verticalScale(SPACING.sm),
  },
  emergencyOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray50,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    ...SHADOWS.sm,
  },
  optionIconContainer: {
    width: moderateScale(30),
    height: moderateScale(30),
    borderRadius: moderateScale(25),
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(SPACING.md),
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.normal,
    color: COLORS.gray900,
    marginBottom: verticalScale(SPACING.xs),
  },
  optionSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray500,
  },
  emergencyInfo: {
    marginTop: verticalScale(SPACING.sm),
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    backgroundColor: COLORS.gray50,
    borderRadius: BORDER_RADIUS.md,
  },
  infoText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray600,
    textAlign: 'center',
    lineHeight: moderateScale(18),
  },
});

export default EmergencyModal;
