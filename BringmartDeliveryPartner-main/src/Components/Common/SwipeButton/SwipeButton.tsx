import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { COLORS } from '../../../Constants/constants';
import { useTheme } from '../../../Contexts/ThemeContext';

const { width: screenWidth } = Dimensions.get('window');

interface SwipeButtonProps {
  label: string;
  onComplete: () => void;
  disabled?: boolean;
  isLoading?: boolean;
  buttonColor?: string;
  threshold?: number; // Percentage threshold (default 2%)
  showThresholdIndicator?: boolean;
}

const SwipeButton: React.FC<SwipeButtonProps> = ({
  label,
  onComplete,
  disabled = false,
  isLoading = false,
  buttonColor = COLORS.green,
  threshold = 0.02, // 2% default threshold
  showThresholdIndicator = true,
}) => {
  const { theme } = useTheme();
  const buttonWidth = screenWidth - scale(40); // 20px padding on each side
  const thumbSize = moderateScale(50);
  const maxSwipe = buttonWidth - thumbSize;
  
  const pan = useRef(new Animated.Value(0)).current;
  const backgroundColor = useRef(new Animated.Value(0)).current;
  const [sliderLocked, setSliderLocked] = useState(false);
  const [slideProgress, setSlideProgress] = useState(0);

  // Reset when disabled or loading changes
  useEffect(() => {
    if (disabled || isLoading) {
      pan.setValue(0);
      backgroundColor.setValue(0);
      setSliderLocked(false);
      setSlideProgress(0);
    }
  }, [disabled, isLoading]);

  // Pan responder for smooth swipe
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => {
        return !disabled && !isLoading && !sliderLocked;
      },
      onMoveShouldSetPanResponder: () => {
        return !disabled && !isLoading && !sliderLocked;
      },
      onPanResponderGrant: () => {
        // Haptic feedback can be added here if needed
      },
      onPanResponderMove: (_, gesture) => {
        // Smooth easing for natural feel
        const easedValue = gesture.dx * 0.98; // Slight easing
        
        // Only allow right swipe (positive values)
        let newValue = Math.max(0, Math.min(maxSwipe, easedValue));
        pan.setValue(newValue);

        // Calculate progress with smooth interpolation
        const progress = Math.min((gesture.dx / maxSwipe) * 100, 100);
        setSlideProgress(Math.max(0, progress));

        // Update background color with smooth transition
        if (gesture.dx > 0) {
          const colorProgress = Math.min(gesture.dx / (maxSwipe * threshold), 1);
          backgroundColor.setValue(colorProgress);
        } else {
          backgroundColor.setValue(0);
        }
      },
      onPanResponderRelease: (_, gesture) => {
        const currentPosition = gesture.dx;
        const velocity = gesture.vx || 0;

        // Check if swiped enough to complete (threshold) or has sufficient velocity
        const shouldComplete = currentPosition >= maxSwipe * threshold || velocity > 0.15;

        if (shouldComplete) {
          setSliderLocked(true);
          setSlideProgress(100);
          
          // Smooth animation to complete position
          Animated.parallel([
            Animated.spring(pan, {
              toValue: maxSwipe,
              useNativeDriver: false,
              friction: 6, // Lower friction for smoother slide
              tension: 80,
              velocity: Math.max(velocity, 0.4), // Minimum velocity for consistency
            }),
            Animated.spring(backgroundColor, {
              toValue: 1,
              useNativeDriver: false,
              friction: 6,
              tension: 80,
            }),
          ]).start(() => {
            // Small delay for visual feedback before completing
            setTimeout(() => {
              onComplete();
            }, 200);
          });
        } else {
          // Smooth reset with momentum
          const resetVelocity = Math.abs(velocity) > 0.3 ? velocity * 0.7 : 0;
          
          Animated.parallel([
            Animated.spring(pan, {
              toValue: 0,
              useNativeDriver: false,
              friction: 7,
              tension: 50,
              velocity: resetVelocity,
            }),
            Animated.spring(backgroundColor, {
              toValue: 0,
              useNativeDriver: false,
              friction: 7,
              tension: 50,
            }),
          ]).start(() => {
            setSlideProgress(0);
          });
        }
      },
    })
  ).current;

  // Interpolated background color
  const interpolatedBackgroundColor = backgroundColor.interpolate({
    inputRange: [0, threshold, 1],
    outputRange: [buttonColor, buttonColor + 'CC', buttonColor],
  });

  // Text opacity
  const textOpacity = backgroundColor.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0.5, 0],
  });

  // Check icon opacity
  const checkOpacity = backgroundColor.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0.5, 1],
  });

  // Thumb scale animation
  const thumbScale = pan.interpolate({
    inputRange: [0, maxSwipe * 0.5, maxSwipe],
    outputRange: [1, 1.05, 1.1],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>    

      <Animated.View
        style={[
          styles.button,
          {
            backgroundColor: interpolatedBackgroundColor,
            width: buttonWidth,
          },
        ]}
        pointerEvents="box-none"
      >
        {/* Progress Text */}
        <View style={styles.progressContainer} pointerEvents="none">
          <Animated.Text style={[styles.mainText, { opacity: textOpacity }]}>
            {label}
          </Animated.Text>
          <Text style={styles.progressSubText}>
            {slideProgress >= threshold * 100 ? 'Release to confirm' : 'Slide to confirm'}
          </Text>
        </View>

        {/* Threshold Indicator */}
        {showThresholdIndicator && (
          <View
            style={[
              styles.thresholdIndicator,
              {
                left: `${threshold * 100}%`,
              },
            ]}
            pointerEvents="none"
          >
            <Text style={styles.thresholdText}>{Math.round(threshold * 100)}%</Text>
          </View>
        )}

        {/* Swipeable Thumb */}
        <Animated.View
          style={[
            styles.thumb,
            {
              width: thumbSize,
              height: thumbSize,
              transform: [
                { translateX: pan },
                { scale: thumbScale },
              ],
            },
          ]}
          {...panResponder.panHandlers}
        >
          <View style={styles.thumbContent}>
            <Animated.View style={{ opacity: checkOpacity }}>
              <Ionicons name="checkmark" size={moderateScale(24)} color={buttonColor} />
            </Animated.View>
            <Animated.View style={[styles.arrowContainer, { opacity: textOpacity }]}>
              <Ionicons name="chevron-forward" size={moderateScale(16)} color={COLORS.white} />
              <Ionicons name="chevron-forward" size={moderateScale(16)} color={COLORS.white} />
            </Animated.View>
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: verticalScale(16),
  },
  instructions: {
    alignItems: 'center',
    marginBottom: verticalScale(8),
  },
  instructionText: {
    fontSize: moderateScale(12),
    fontWeight: '500',
  },
  button: {
    height: moderateScale(56),
    borderRadius: moderateScale(28),
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  progressContainer: {
    position: 'absolute',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  mainText: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: verticalScale(2),
  },
  progressSubText: {
    fontSize: moderateScale(11),
    color: COLORS.white + 'CC',
    fontWeight: '400',
  },
  thresholdIndicator: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: COLORS.white + '80',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  thresholdText: {
    fontSize: moderateScale(8),
    color: COLORS.white,
    fontWeight: '600',
    backgroundColor: COLORS.white + '40',
    paddingHorizontal: scale(4),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(4),
    marginTop: verticalScale(40),
  },
  thumb: {
    position: 'absolute',
    left: 0,
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(25),
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    zIndex: 10,
  },
  thumbContent: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  arrowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
  },
});

export default SwipeButton;

