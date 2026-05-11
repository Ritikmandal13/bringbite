/**
 * ConfirmationModal - A beautiful, reusable bottom sheet modal component
 * 
 * @description
 * A fully dynamic confirmation modal that slides up from the bottom of the screen.
 * Supports multiple types (warning, danger, error, success, info, confirm) with 
 * customizable icons, colors, and messages. Perfect for confirmations, alerts, 
 * and user actions across the app.
 * 
 * @example
 * // Logout confirmation
 * <ConfirmationModal
 *   visible={showModal}
 *   onClose={() => setShowModal(false)}
 *   onConfirm={handleLogout}
 *   title="Logout"
 *   message="Are you sure you want to logout?"
 *   confirmText="Yes, Logout"
 *   cancelText="Cancel"
 *   type="warning"
 *   icon="LogOut"
 *   loading={isLoading}
 * />
 * 
 * @example
 * // Delete confirmation
 * <ConfirmationModal
 *   visible={showModal}
 *   onClose={() => setShowModal(false)}
 *   onConfirm={handleDelete}
 *   title="Delete Item"
 *   message="This action cannot be undone. Are you sure?"
 *   confirmText="Delete"
 *   cancelText="Cancel"
 *   type="danger"
 *   icon="Trash2"
 * />
 * 
 * @example
 * // Success message
 * <ConfirmationModal
 *   visible={showModal}
 *   onClose={() => setShowModal(false)}
 *   onConfirm={handleContinue}
 *   title="Success!"
 *   message="Your order has been placed successfully."
 *   confirmText="View Order"
 *   cancelText="Close"
 *   type="success"
 * />
 * 
 * @example
 * // Custom colors and icon
 * <ConfirmationModal
 *   visible={showModal}
 *   onClose={() => setShowModal(false)}
 *   onConfirm={handleAction}
 *   title="Custom Alert"
 *   message="This is a custom styled alert."
 *   icon="Bell"
 *   iconColor="#FF6B6B"
 *   confirmButtonColor="#4ECDC4"
 * />
 */

import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
  Animated,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from '@react-native-community/blur';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import * as FeatherIcon from 'react-native-feather';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../../Constants/constants';
import { useTheme } from '../../../Contexts/ThemeContext';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

const { width, height } = Dimensions.get('window');

// Type for Feather icon names
type FeatherIconName = keyof typeof FeatherIcon;

export interface ConfirmationModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'warning' | 'danger' | 'info' | 'success' | 'error' | 'confirm';
  icon?: FeatherIconName;
  loading?: boolean;
  confirmButtonColor?: string;
  cancelButtonColor?: string;
  iconColor?: string;
  iconBackgroundColor?: string;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning',
  icon,
  loading = false,
  confirmButtonColor,
  cancelButtonColor,
  iconColor,
  iconBackgroundColor,
}) => {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [slideAnim] = React.useState(new Animated.Value(0));
  const [fadeAnim] = React.useState(new Animated.Value(0));

  React.useEffect(() => {
    if (visible) {
      // Fade in backdrop and slide up modal
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 80,
          friction: 12,
        }),
      ]).start();
    } else {
      // Fade out backdrop and slide down modal
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, slideAnim, fadeAnim]);

  const getTypeConfig = () => {
    switch (type) {
      case 'danger':
      case 'error':
        return {
          icon: (icon as FeatherIconName) || 'AlertTriangle',
          iconColor: iconColor || COLORS.red500,
          iconBackgroundColor: iconBackgroundColor || `${COLORS.red500}20`,
          confirmButtonColor: confirmButtonColor || COLORS.red500,
          cancelButtonColor: cancelButtonColor || theme.colors.outline,
        };
      case 'success':
        return {
          icon: (icon as FeatherIconName) || 'CheckCircle',
          iconColor: iconColor || COLORS.green,
          iconBackgroundColor: iconBackgroundColor || `${COLORS.green}20`,
          confirmButtonColor: confirmButtonColor || COLORS.green,
          cancelButtonColor: cancelButtonColor || theme.colors.outline,
        };
      case 'info':
        return {
          icon: (icon as FeatherIconName) || 'Info',
          iconColor: iconColor || COLORS.blue500,
          iconBackgroundColor: iconBackgroundColor || `${COLORS.blue500}20`,
          confirmButtonColor: confirmButtonColor || COLORS.blue500,
          cancelButtonColor: cancelButtonColor || theme.colors.outline,
        };
      case 'confirm':
        return {
          icon: (icon as FeatherIconName) || 'HelpCircle',
          iconColor: iconColor || COLORS.primary,
          iconBackgroundColor: iconBackgroundColor || `${COLORS.primary}20`,
          confirmButtonColor: confirmButtonColor || COLORS.primary,
          cancelButtonColor: cancelButtonColor || theme.colors.outline,
        };
      case 'warning':
      default:
        return {
          icon: (icon as FeatherIconName) || 'AlertCircle',
          iconColor: iconColor || COLORS.orange,
          iconBackgroundColor: iconBackgroundColor || `${COLORS.orange}20`,
          confirmButtonColor: confirmButtonColor || COLORS.orange,
          cancelButtonColor: cancelButtonColor || theme.colors.outline,
        };
    }
  };

  const config = getTypeConfig();
  const IconComponent = FeatherIcon[config.icon as FeatherIconName] as React.ComponentType<any>;

  const handleBackdropPress = () => {
    if (!loading) {
      onClose();
    }
  };

  const handleConfirm = () => {
    if (!loading) {
      onConfirm();
    }
  };

  const handleCancel = () => {
    if (!loading) {
      onClose();
    }
  };

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [hp('50%'), 0], // More responsive with percentage
  });

  const backdropOpacity = fadeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const modalOpacity = fadeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleBackdropPress}
    >
      <TouchableWithoutFeedback onPress={handleBackdropPress}>
        <Animated.View 
          style={[
            styles.backdrop,
            {
              opacity: backdropOpacity,
            }
          ]}
        >
          {Platform.OS === 'ios' ? (
            <BlurView
              style={StyleSheet.absoluteFill}
              blurType="dark"
              blurAmount={10}
              reducedTransparencyFallbackColor="rgba(0, 0, 0, 0.5)"
            />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0, 0, 0, 0.5)' }]} />
          )}
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <Animated.View
              style={[
                styles.modalContainer,
                {
                  backgroundColor: theme.colors.surface,
                  shadowColor: theme.colors.onSurface,
                  paddingBottom: insets.bottom + hp('2%'),
                  transform: [{ translateY }],
                  opacity: modalOpacity,
                }
              ]}
            >
              {/* Drag Indicator */}
              <View style={styles.dragIndicator}>
                <View style={[styles.dragLine, { backgroundColor: theme.colors.outline }]} />
              </View>

              {/* Icon */}
              <View style={[
                styles.iconContainer,
                { backgroundColor: config.iconBackgroundColor }
              ]}>
                {IconComponent && (
                  <IconComponent
                    width={wp('8%')}
                    height={wp('8%')}
                    stroke={config.iconColor}
                    strokeWidth={2.5}
                  />
                )}
              </View>

              {/* Title */}
              <Text style={[
                styles.title,
                { color: theme.colors.onSurface }
              ]}>
                {title}
              </Text>

              {/* Message */}
              <Text style={[
                styles.message,
                { color: theme.colors.onSurfaceVariant }
              ]}>
                {message}
              </Text>

              {/* Buttons */}
              <View style={styles.buttonContainer}>
                {/* Cancel Button */}
                <TouchableOpacity
                  style={[
                    styles.button,
                    styles.cancelButton,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: config.cancelButtonColor,
                      opacity: loading ? 0.6 : 1,
                    }
                  ]}
                  onPress={handleCancel}
                  disabled={loading}
                  activeOpacity={0.7}
                >
                  <Text style={[
                    styles.cancelButtonText,
                    { color: theme.colors.onSurface }
                  ]}>
                    {cancelText}
                  </Text>
                </TouchableOpacity>

                {/* Confirm Button */}
                <TouchableOpacity
                  style={[
                    styles.button,
                    styles.confirmButton,
                    {
                      backgroundColor: config.confirmButtonColor,
                      opacity: loading ? 0.6 : 1,
                    }
                  ]}
                  onPress={handleConfirm}
                  disabled={loading}
                  activeOpacity={0.7}
                >
                  {loading ? (
                    <View style={styles.loadingContainer}>
                      <Text style={[
                        styles.confirmButtonText,
                        { color: COLORS.white }
                      ]}>
                        Processing...
                      </Text>
                    </View>
                  ) : (
                    <Text style={[
                      styles.confirmButtonText,
                      { color: COLORS.white }
                    ]}>
                      {confirmText}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </Animated.View>
          </TouchableWithoutFeedback>
        </Animated.View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    width: '100%',
    maxWidth: wp('100%'),    
    paddingTop: hp('0.5%'),
    paddingHorizontal: wp('5%'),
    paddingBottom: hp('3%'),
    alignItems: 'center',
    ...SHADOWS.xl,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  dragIndicator: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: hp('1%'),
    marginBottom: hp('1.5%'),
  },
  dragLine: {
    width: wp('12%'),
    height: hp('0.5%'),
    maxWidth: moderateScale(48),
    maxHeight: moderateScale(5),
    borderRadius: BORDER_RADIUS.full,
    opacity: 0.3,
  },
  iconContainer: {
    width: wp('18%'),
    height: wp('18%'),
    maxWidth: moderateScale(80),
    maxHeight: moderateScale(80),
    borderRadius: moderateScale(40),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.md),
  },
  title: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.sm),
    paddingHorizontal: wp('2%'),
  },
  message: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.normal,
    textAlign: 'center',
    lineHeight: moderateScale(22),
    marginBottom: verticalScale(SPACING.xl),
    paddingHorizontal: wp('4%'),
    maxWidth: wp('85%'),
  },
  buttonContainer: {
    flexDirection: 'row',
    width: '100%',
    gap: wp('3%'),
    paddingHorizontal: wp('2%'),
  },
  button: {
    flex: 1,
    paddingVertical: hp('1.2%'),
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: hp('4%'),
  },
  cancelButton: {
    borderWidth: 1.5,
  },
  confirmButton: {
    // backgroundColor will be set dynamically
  },
  cancelButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  confirmButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ConfirmationModal;