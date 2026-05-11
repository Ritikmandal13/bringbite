import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Animated,
  Dimensions,
  ScrollView,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS } from '../../Constants/constants';
import { CheckCircle, Star, Bell } from 'react-native-feather';

type RootStackParamList = {
  Introduction: undefined;
  Login: undefined;
  OtpVerification: {
    mobileNumber: string;
  };
  Signup: undefined;
  Main: undefined;
  RegistrationSuccess: undefined;
  Dashboard: undefined;
};

type RegistrationSuccessNavigationProp = NativeStackNavigationProp<RootStackParamList, 'RegistrationSuccess'>;

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Custom Confetti Component
const Confetti = ({ color, size, delay, duration, startX, startY }: {
  color: string;
  size: number;
  delay: number;
  duration: number;
  startX: number;
  startY: number;
}) => {
  const translateY = useRef(new Animated.Value(startY)).current;
  const translateX = useRef(new Animated.Value(startX)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(translateY, {
        toValue: screenHeight + 100,
        duration: duration,
        delay: delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: startX + (Math.random() - 0.5) * 200,
        duration: duration,
        delay: delay,
        useNativeDriver: true,
      }),
      Animated.timing(rotate, {
        toValue: 1,
        duration: duration,
        delay: delay,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: duration * 0.8,
        delay: delay + duration * 0.2,
        useNativeDriver: true,
      }),
    ]);

    animation.start();
  }, []);

  const rotateInterpolate = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View
      style={[
        styles.confetti,
        {
          backgroundColor: color,
          width: size,
          height: size,
          transform: [
            { translateY },
            { translateX },
            { rotate: rotateInterpolate },
          ],
          opacity,
        },
      ]}
    />
  );
};

const RegistrationSuccessScreen: React.FC = () => {
  const navigation = useNavigation<RegistrationSuccessNavigationProp>();
  const { top, bottom } = useSafeAreaInsets();

  const [showConfetti, setShowConfetti] = useState(false);

  // Start confetti animation
  const startConfetti = () => {
    setShowConfetti(true);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      startConfetti();
    }, 300);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  // Generate confetti particles
  const confettiColors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
  const confettiParticles = Array.from({ length: 50 }, (_, index) => ({
    id: index,
    color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
    size: Math.random() * 8 + 4,
    delay: Math.random() * 2000,
    duration: Math.random() * 3000 + 2000,
    startX: Math.random() * screenWidth,
    startY: -50,
  }));

  const floatingStars = Array.from({ length: 15 }, (_, i) => ({
    id: i,
    size: Math.random() * moderateScale(30) + moderateScale(20),
    left: Math.random() * 100,
    top: Math.random() * 100,
    delay: Math.random() * 5,
    duration: 6 + Math.random() * 4
  }));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#16a34a" />

      {/* Celebration Background */}
      <View style={styles.celebrationContainer}>
        {showConfetti && confettiParticles.map((particle) => (
          <Confetti
            key={particle.id}
            color={particle.color}
            size={particle.size}
            delay={particle.delay}
            duration={particle.duration}
            startX={particle.startX}
            startY={particle.startY}
          />
        ))}
      </View>

      {/* Floating Background Stars */}
      <View style={styles.backgroundElements}>
        {floatingStars.map((star) => (
          <View
            key={star.id}
            style={[
              styles.floatingStar,
              {
                width: star.size,
                height: star.size,
                left: `${star.left}%`,
                top: `${star.top}%`,
              }
            ]}
          />
        ))}
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop: top, paddingBottom: bottom }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Main Content Card */}
        <View style={styles.mainCard}>

          {/* Success Icon with Celebration */}
          <View style={styles.successIconContainer}>
            <View style={styles.iconWrapper}>
              <CheckCircle width={moderateScale(80)} height={moderateScale(80)} stroke="white" strokeWidth={3} />
            </View>          
          </View>

          {/* Success Message */}
          <View style={styles.messageContainer}>
            <Text style={styles.title}>
              Registration Completed! 🎉
            </Text>
            <Text style={styles.subtitle}>
              Your registration is completed. We will review your application under 24 hours and then you can access your account.
            </Text>
          </View>

          {/* Status Information */}
          <View style={styles.statusContainer}>
            <View style={styles.statusCard}>
              <Bell width={moderateScale(24)} height={moderateScale(24)} stroke="#16a34a" />
              <Text style={styles.statusText}>
                You will receive a notification once your account is approved
              </Text>
            </View>
          </View>

          {/* Action Button */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.button}
              onPress={() => {
                navigation.navigate('Login');
              }}
              activeOpacity={0.8}
            >
              <Star width={moderateScale(20)} height={moderateScale(28)} stroke="white" />
              <Text style={styles.buttonText}>Continue to App</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#16a34a', // Green success background
  },
  backgroundElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  celebrationContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
    pointerEvents: 'none',
  },
  confetti: {
    position: 'absolute',
    borderRadius: 2,
  },
  floatingStar: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 9999,
  },
  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  confettiPiece: {
    position: 'absolute',
    width: moderateScale(10),
    height: moderateScale(10),
    borderRadius: moderateScale(5),
    top: -100,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp('4%'),
  },
  mainCard: {
    borderRadius: moderateScale(24),
    paddingHorizontal: moderateScale(5),
    maxWidth: moderateScale(400),
    width: '100%',
    alignItems: 'center',
  },
  successIconContainer: {
    marginBottom: verticalScale(SPACING['md']),
  },
  successIcon: {
    width: moderateScale(140),
    height: moderateScale(140),
    backgroundColor: '#16a34a',
    borderRadius: moderateScale(70),
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    shadowColor: '#16a34a',
    shadowOffset: {
      width: 0,
      height: moderateScale(8),
    },
    shadowOpacity: 0.4,
    shadowRadius: moderateScale(16),
    elevation: 12,
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  successRing: {
    position: 'absolute',
    top: -moderateScale(8),
    left: -moderateScale(8),
    right: -moderateScale(8),
    bottom: -moderateScale(8),
    borderRadius: moderateScale(40),
    borderWidth: 2,
    borderColor: '#ffffff',
    borderStyle: 'dashed',
    opacity: 0.3,
  },
  celebrationRing: {
    position: 'absolute',
    borderWidth: moderateScale(3),
    borderRadius: moderateScale(70),
    width: moderateScale(140),
    height: moderateScale(140),
  },
  messageContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(SPACING['md']),
  },
  title: {
    fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.md),
  },
  subtitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.white,
    textAlign: 'center',
    lineHeight: moderateScale(18),
    paddingHorizontal: scale(SPACING.xs),
  },
  statusContainer: {
    width: '100%',
    marginBottom: verticalScale(SPACING['lg']),
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    padding: moderateScale(SPACING.md),
    borderRadius: moderateScale(BORDER_RADIUS.lg),
  },
  statusText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: '#16a34a',
    marginLeft: scale(SPACING.sm),
    flex: 1,
    fontWeight: TYPOGRAPHY.bodySmall.fontWeight,
  },
  buttonContainer: {
    width: '100%',
    zIndex: 10,
  },
  button: {
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(SPACING.sm),
    paddingHorizontal: scale(SPACING['2xl']),
    borderRadius: moderateScale(BORDER_RADIUS.md),
    minHeight: verticalScale(40),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  buttonText: {
    color: COLORS.green,
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: TYPOGRAPHY.buttonLarge.fontWeight,
    marginLeft: scale(SPACING.xs),
  },
});

export default RegistrationSuccessScreen;
