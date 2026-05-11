import React, { useRef, useEffect, useCallback, useState } from 'react';
import {
  View,
  Image,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { COLORS, SPACING, BORDER_RADIUS } from '../../Constants/constants';
import { useTheme } from '../../Contexts/ThemeContext';

interface BannerSliderProps {
  onSlideChange?: (index: number) => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SLIDE_WIDTH = SCREEN_WIDTH - wp('8%'); // Full width minus left and right padding (4% each)
const SLIDE_MARGIN = wp('4%'); // Margin between slides
const SNAP_INTERVAL = SLIDE_WIDTH + SLIDE_MARGIN; // Total width including margin for snap

const BannerSlider: React.FC<BannerSliderProps> = ({ onSlideChange }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const slideInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const { theme } = useTheme();

  // Banner images
  const bannerImages = [
    require('../../../assets/images/banners/b1.png'),
    require('../../../assets/images/banners/b2.png'),
    require('../../../assets/images/banners/b3.png'),
  ];

  const handleSlideChange = useCallback((event: any) => {
    const slideIndex = Math.round(event.nativeEvent.contentOffset.x / SNAP_INTERVAL);
    setCurrentSlide(slideIndex);
    onSlideChange?.(slideIndex);
  }, [onSlideChange]);

  const startAutoSlide = useCallback(() => {
    slideInterval.current = setInterval(() => {
      setCurrentSlide(prev => {
        const nextSlide = (prev + 1) % bannerImages.length;
        const scrollX = nextSlide * SNAP_INTERVAL;

        scrollViewRef.current?.scrollTo({
          x: scrollX,
          animated: true,
        });
        return nextSlide;
      });
    }, 3000); // Auto slide every 3 seconds
  }, [bannerImages.length]);

  const stopAutoSlide = useCallback(() => {
    if (slideInterval.current) {
      clearInterval(slideInterval.current);
      slideInterval.current = null;
    }
  }, []);

  useEffect(() => {
    startAutoSlide();
    return () => stopAutoSlide();
  }, [startAutoSlide, stopAutoSlide]);

  return (
    <View style={styles.bannerContainer}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled={false}
        snapToInterval={SNAP_INTERVAL}
        snapToAlignment="start"
        decelerationRate="fast"
        onMomentumScrollEnd={handleSlideChange}
        onTouchStart={stopAutoSlide}
        onTouchEnd={startAutoSlide}
        contentContainerStyle={styles.scrollContent}
      >
        {bannerImages.map((image, index) => (
          <View 
            key={index} 
            style={[
              styles.bannerSlide,
              index === bannerImages.length - 1 && { marginRight: 0 }
            ]}
          >
            <Image
              source={image}
              style={styles.bannerImage}
              resizeMode="cover"
            />
          </View>
        ))}
      </ScrollView>

      {/* Pagination Indicators */}
      <View style={styles.bannerIndicators}>
        {bannerImages.map((_, index) => (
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
  scrollContent: {
    paddingLeft: wp('4%'),
    paddingRight: wp('4%'),
  },
  bannerSlide: {
    width: SLIDE_WIDTH,
    height: moderateScale(150),
    marginRight: wp('4%'),
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
    borderRadius: BORDER_RADIUS.lg,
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
    borderRadius: moderateScale(3),
  },
});

export default BannerSlider;

