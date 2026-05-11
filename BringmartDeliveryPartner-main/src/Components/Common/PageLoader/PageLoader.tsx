import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../../Constants/constants';

interface PageLoaderProps {
  visible: boolean;
  title?: string;
  subtitle?: string;
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const PageLoader: React.FC<PageLoaderProps> = ({
  visible,
  title = 'Creating Account',
  subtitle = 'Please wait while we process your registration...',
}) => {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      statusBarTranslucent={true}
    >
      <View style={styles.container}>
        <View style={styles.overlay} />
        
        <View style={styles.loaderContainer}>
          <View style={styles.loaderCard}>
            <ActivityIndicator
              size="large"
              color={COLORS.primary}
              style={styles.spinner}
            />
            
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  loaderContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(SPACING.lg),
  },
  loaderCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: verticalScale(SPACING['2xl']),
    paddingHorizontal: scale(SPACING['2xl']),
    alignItems: 'center',
    minWidth: screenWidth * 0.8,
    maxWidth: screenWidth * 0.9,   
  },
  spinner: {
    marginBottom: verticalScale(SPACING.lg),
  },
  title: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
    color: COLORS.gray900,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  subtitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray600,
    textAlign: 'center',
    lineHeight: moderateScale(20),
  },
});

export default PageLoader;
