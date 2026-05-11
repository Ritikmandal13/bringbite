import React, { useRef, useEffect, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../Constants/constants';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';

interface BannerProps {
  onSlideChange?: (index: number) => void;
}

const Banner: React.FC<BannerProps> = ({ onSlideChange }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const slideInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const { theme, isDark } = useTheme();

  const handleSlideChange = useCallback((event: any) => {
    const screenWidth = wp('100%');
    const slideIndex = Math.round(event.nativeEvent.contentOffset.x / screenWidth);
    setCurrentSlide(slideIndex);
    onSlideChange?.(slideIndex);
  }, [onSlideChange]);

  const startAutoSlide = useCallback(() => {
    slideInterval.current = setInterval(() => {
      setCurrentSlide(prev => {
        const nextSlide = (prev + 1) % 3;
        const screenWidth = wp('100%');
        const scrollX = nextSlide * screenWidth;

        scrollViewRef.current?.scrollTo({
          x: scrollX,
          animated: true,
        });
        return nextSlide;
      });
    }, 3000);
  }, []);

  const stopAutoSlide = useCallback(() => {
    if (slideInterval.current) {
      clearInterval(slideInterval.current);
      slideInterval.current = null;
    }
  }, []);

  useEffect(() => {
    startAutoSlide();
    return () => stopAutoSlide();
  }, []);

  const banners = [
    {
      id: 1,
      title: 'FASTER',
      subtitle: 'DELIVERY',
      description: 'Trusted partner for all your shipping needs',
      brand: 'TROX',
      icon: 'cube' as const,
      backgroundColor: COLORS.primary,
    },
    {
      id: 2,
      title: '24/7',
      subtitle: 'SUPPORT',
      description: 'Round the clock assistance for your deliveries',
      brand: 'RELIABLE',
      icon: 'time' as const,
      backgroundColor: COLORS.darkGray,
    },
    {
      id: 3,
      title: 'SAFE',
      subtitle: 'DELIVERY',
      description: 'Your packages are insured and protected',
      brand: 'SECURE',
      icon: 'checkmark-circle' as const,
      backgroundColor: '#7B68EE',
    },
  ];

  return (
    <View style={styles.bannerContainer}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled
        onMomentumScrollEnd={handleSlideChange}
        decelerationRate="fast"
        onTouchStart={stopAutoSlide}
        onTouchEnd={startAutoSlide}
      >
        {banners.map((banner) => (
          <View key={banner.id} style={[styles.bannerCard, { backgroundColor: banner.backgroundColor }]}>
            <View style={styles.bannerPattern}>
              <View style={styles.patternCircle1} />
              <View style={styles.patternCircle2} />
              <View style={styles.patternCircle3} />
            </View>
            <View style={styles.bannerContent}>
              <View style={styles.bannerText}>
                <Text style={styles.brandLogo}>{banner.brand}</Text>
                <Text style={styles.bannerMainTitle}>{banner.title}</Text>
                <Text style={styles.bannerSubTitle}>{banner.subtitle}</Text>
                <Text style={styles.bannerDescription}>{banner.description}</Text>
              </View>
              <View style={styles.bannerImage}>
                <Ionicons
                  name={banner.icon}
                  size={moderateScale(50)}
                  color={COLORS.white}
                />
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Custom Indicators */}
      <View style={styles.bannerIndicators}>
        {banners.map((_, index) => (
          <View
            key={index}
            style={[
              styles.indicator,
              { backgroundColor: theme.colors.surface },
              currentSlide === index && styles.activeIndicator
            ]}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bannerContainer: {
    marginBottom: verticalScale(SPACING.sm),
    marginTop: verticalScale(SPACING.sm),
    position: 'relative',
  },
  bannerCard: {
    borderRadius: BORDER_RADIUS.lg,
    padding: moderateScale(SPACING.md),
    marginHorizontal: wp('4%'),
    width: wp('92%'),
    height: moderateScale(150),
    position: 'relative',
    overflow: 'hidden',
  },
  bannerPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.1,
  },
  patternCircle1: {
    position: 'absolute',
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(20),
    backgroundColor: COLORS.white,
  },
  patternCircle2: {
    position: 'absolute',
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(40),
    backgroundColor: COLORS.white,
    bottom: -moderateScale(20),
    left: -moderateScale(20),
  },
  patternCircle3: {
    position: 'absolute',
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(30),
    backgroundColor: COLORS.white,
    top: moderateScale(40),
    right: moderateScale(20),
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    zIndex: 1,
  },
  bannerText: {
    flex: 1,
    paddingRight: scale(SPACING.md),
  },
  brandLogo: {
    fontSize: TYPOGRAPHY.h6.fontSize,
    fontWeight: TYPOGRAPHY.h6.fontWeight,
    color: COLORS.white,
    opacity: 0.9,
  },
  bannerMainTitle: {
    fontSize: TYPOGRAPHY.h6.fontSize,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: verticalScale(SPACING.xs),
    lineHeight: moderateScale(28),
  },
  bannerSubTitle: {
    fontSize: TYPOGRAPHY.body.fontSize,
    fontWeight: TYPOGRAPHY.h6.fontWeight,
    color: COLORS.white,
    marginBottom: verticalScale(SPACING.sm),
    opacity: 0.9,
  },
  bannerDescription: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.white,
    opacity: 0.8,
    lineHeight: moderateScale(18),
  },
  bannerImage: {
    paddingLeft: scale(SPACING.xl),
    paddingBottom: verticalScale(SPACING.sm),
    width: moderateScale(100),
    height: moderateScale(100),
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerIndicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(SPACING.sm),
    paddingHorizontal: wp('4%'),
  },
  indicator: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    marginHorizontal: scale(SPACING.xs),
  },
  activeIndicator: {
    backgroundColor: COLORS.primary,
    width: moderateScale(24),
    height: moderateScale(6),
  },
});

export default Banner;
