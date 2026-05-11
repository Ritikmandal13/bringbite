import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ImageBackground,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS } from '../../Constants/constants';

type RootStackParamList = {
  Introduction: undefined;
  Login: undefined;
  Signup: undefined;
  Main: undefined;
};

type IntroductionScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Introduction'>;

const { width, height } = Dimensions.get('window');

const IntroductionScreen: React.FC = () => {
  const navigation = useNavigation<IntroductionScreenNavigationProp>();
  const insets = useSafeAreaInsets();
  const [currentSlide, setCurrentSlide] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const slides = [
    {
      title: 'Welcome to Bringmart',
      description: 'Join our delivery network and start earning today',
      backgroundColor: COLORS.primary,
      backgroundImage: require('../../../assets/images/intro/s3.jpg'),
    },
    {
      title: 'Flexible Work Schedule',
      description: 'Work on your own schedule, earn competitive rates, and grow your income with every delivery',
      backgroundColor: COLORS.gray700,
      backgroundImage: require('../../../assets/images/intro/s2.jpg'),
    },
    {
      title: 'Ready to Start?',
      description: 'Get started now and begin your journey as a Bringmart delivery partner',
      backgroundColor: COLORS.gray900,
      backgroundImage: require('../../../assets/images/intro/s1.png'),
    },
  ];

  const handleGetStarted = () => {   
    navigation.navigate('Login');
  };

  const handleScroll = (event: any) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffset / width);
    setCurrentSlide(index);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.black} />
      
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {slides.map((slide, index) => (
          <View key={index} style={styles.slide}>
            <ImageBackground
              source={slide.backgroundImage}
              style={styles.backgroundImage}
              resizeMode="cover"
            >
              <View style={styles.overlay}>
                <View style={styles.contentContainer}>
                  <Text style={styles.title}>{slide.title}</Text>
                  <Text style={styles.description}>{slide.description}</Text>
                  
                  {index === slides.length - 1 && (
                    <TouchableOpacity
                      style={styles.getStartedButton}
                      onPress={handleGetStarted}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.buttonText}>Get Started</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </ImageBackground>
          </View>
        ))}
      </ScrollView>

      {/* Pagination Dots */}
      <View style={[styles.paginationContainer, { paddingBottom: insets.bottom }]}>
        {slides.map((_, index) => (
          <View
            key={index}
            style={[
              styles.paginationDot,
              index === currentSlide && styles.paginationDotActive,
            ]}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  scrollView: {
    flex: 1,
  },
  slide: {
    width: wp('100%'),
    height: hp('100%'),
  },
  backgroundImage: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: wp('5%'),
    paddingTop: hp('20%'),
  },
  contentContainer: {
    alignItems: 'center',
    maxWidth: wp('80%'),
  },
  title: {
    fontSize: moderateScale(TYPOGRAPHY.h2.fontSize),
    fontWeight: TYPOGRAPHY.h2.fontWeight,
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.lg),
  },
  description: {
    fontSize: moderateScale(TYPOGRAPHY.bodyLarge.fontSize),
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING['2xl']),
    opacity: 0.9,
  },
  getStartedButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: scale(SPACING['2xl']),
    paddingVertical: verticalScale(SPACING.sm),
    borderRadius: moderateScale(BORDER_RADIUS.full),
    ...SHADOWS.lg,
  },
  buttonText: {
    color: COLORS.white,
    textAlign: 'center',
    fontSize: moderateScale(TYPOGRAPHY.buttonLarge.fontSize),
    fontWeight: TYPOGRAPHY.buttonLarge.fontWeight,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: hp('8%'),
    left: 0,
    right: 0,
  },
  paginationDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    backgroundColor: COLORS.gray400,
    marginHorizontal: scale(4),
  },
  paginationDotActive: {
    backgroundColor: COLORS.primary,
    width: moderateScale(24),
  },
});

export default IntroductionScreen;
