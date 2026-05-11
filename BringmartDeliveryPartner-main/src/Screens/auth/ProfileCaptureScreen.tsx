import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS } from '../../Constants/constants';
import { ChevronLeft, ArrowRight } from 'react-native-feather';
import { useTheme } from '../../Contexts/ThemeContext';

type RootStackParamList = {
  Signup: undefined;
  ProfileCapture: undefined;
  CameraCapture: undefined;
};

type ProfileCaptureScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ProfileCapture'>;

const ProfileCaptureScreen: React.FC = () => {
  const navigation = useNavigation<ProfileCaptureScreenNavigationProp>();
  const { top, bottom } = useSafeAreaInsets();
  const { theme, isDark } = useTheme();

  const handleProceedToCapture = () => {
    // Navigate to camera capture screen
    navigation.navigate('CameraCapture');
  };

  const handleGoBack = () => {
    navigation.goBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: isDark ? theme.colors.background : theme.colors.surface }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={theme.colors.background} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: top }]}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: theme.colors.surfaceVariant }]}
          onPress={handleGoBack}
          activeOpacity={0.8}
        >
          <ChevronLeft width={16} height={16} stroke={theme.colors.onSurface} />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.colors.onSurface }]}>Take a Selfie</Text>
        
        <Text style={[styles.instructions, { color: theme.colors.onSurfaceVariant }]}>
          Please remove spectacles, hat and mask. A clearly visible face will get approved faster
        </Text>

        {/* Illustration */}
        <View style={styles.illustrationContainer}>
          <View style={styles.phoneFrame}>
          <View style={[styles.phoneScreen, { backgroundColor: theme.colors.surfaceVariant }]}>
            <View style={styles.faceContainer}>
                <View style={styles.face}>
                  <View style={styles.eyes}>
                    <View style={styles.eye} />
                    <View style={styles.eye} />
                  </View>
                  <View style={styles.mouth} />
                </View>
                <View style={styles.faceMask} />
                <View style={styles.glasses} />
              </View>
              {/* Camera frame corners */}
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
          </View>
        </View>
      </View>

      {/* Footer */}
      <View style={[styles.footer, { paddingBottom: bottom }]}>
        <TouchableOpacity
          style={styles.proceedButton}
          onPress={handleProceedToCapture}
          activeOpacity={0.8}
        >
          <Text style={[styles.proceedButtonText, { color: theme.colors.onPrimary }]}>Proceed to Capture</Text>
          <ArrowRight width={16} height={16} stroke={theme.colors.onPrimary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp('4%'),
    paddingBottom: hp('2%'),
  },
  backButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: BORDER_RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: wp('4%'),
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  instructions: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    textAlign: 'center',
    lineHeight: moderateScale(22),
    marginBottom: verticalScale(SPACING['2xl']),
    paddingHorizontal: scale(SPACING.md),
  },
  illustrationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: verticalScale(SPACING['2xl']),
  },
  phoneFrame: {
    width: moderateScale(200),
    height: moderateScale(300),
    borderRadius: moderateScale(20),
    padding: moderateScale(8),  
  },
  phoneScreen: {
    flex: 1,
    borderRadius: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  faceContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  face: {
    width: moderateScale(80),
    height: moderateScale(80),
    backgroundColor: COLORS.primary,
    borderRadius: moderateScale(40),
    justifyContent: 'center',
    alignItems: 'center',
  },
  eyes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: moderateScale(40),
    marginBottom: verticalScale(8),
  },
  eye: {
    width: moderateScale(8),
    height: moderateScale(8),
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(4),
  },
  mouth: {
    width: moderateScale(20),
    height: moderateScale(4),
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(2),
  },
  faceMask: {
    position: 'absolute',
    bottom: moderateScale(-10),
    width: moderateScale(60),
    height: moderateScale(20),
    backgroundColor: COLORS.primary,
    borderRadius: moderateScale(10),
  },
  glasses: {
    position: 'absolute',
    top: moderateScale(-5),
    width: moderateScale(60),
    height: moderateScale(20),
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderRadius: moderateScale(10),
  },
  corner: {
    position: 'absolute',
    width: moderateScale(20),
    height: moderateScale(20),
    borderColor: COLORS.gray900,
    borderWidth: 2,
  },
  topLeft: {
    top: moderateScale(20),
    left: moderateScale(20),
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: moderateScale(20),
    right: moderateScale(20),
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: moderateScale(20),
    left: moderateScale(20),
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: moderateScale(20),
    right: moderateScale(20),
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  footer: {
    paddingHorizontal: wp('4%'),
    marginBottom: verticalScale(SPACING.sm),
  },
  proceedButton: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: verticalScale(SPACING.sm),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  proceedButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: '500',
    marginRight: scale(SPACING.sm),
  },
});

export default ProfileCaptureScreen;
