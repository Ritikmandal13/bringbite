import React, { useRef } from 'react';
import { View, StyleSheet, Animated, PanResponder, Dimensions, Platform } from 'react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const PEEK_HEIGHT = 56;       // Just the drag handle peeks
const MAX_HEIGHT = SCREEN_HEIGHT * 0.65;
// Tab bar: height 70 + bottom offset 20 (iOS 30) + some breathing room
const TAB_BAR_CLEARANCE = Platform.OS === 'ios' ? 110 : 100;

interface BottomSheetProps {
  children: React.ReactNode;
}

const BottomSheet: React.FC<BottomSheetProps> = ({ children }) => {
  const panY = useRef(new Animated.Value(MAX_HEIGHT - PEEK_HEIGHT)).current;
  
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dy) > 10;
      },
      onPanResponderGrant: () => {
        panY.extractOffset();
      },
      onPanResponderMove: Animated.event([null, { dy: panY }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, gestureState) => {
        panY.flattenOffset();
        const currentY = (panY as any)._value;

        if (gestureState.vy < -0.5 || currentY < (MAX_HEIGHT - PEEK_HEIGHT) / 2) {
          Animated.spring(panY, {
            toValue: 0,
            useNativeDriver: false,
            bounciness: 4,
          }).start();
        } else {
          Animated.spring(panY, {
            toValue: MAX_HEIGHT - PEEK_HEIGHT,
            useNativeDriver: false,
            bounciness: 4,
          }).start();
        }
      },
    })
  ).current;

  return (
    <Animated.View
      style={[
        styles.sheet,
        {
          transform: [
            {
              translateY: panY.interpolate({
                inputRange: [0, MAX_HEIGHT - PEEK_HEIGHT],
                outputRange: [0, MAX_HEIGHT - PEEK_HEIGHT],
                extrapolate: 'clamp',
              }),
            },
          ],
        },
      ]}
    >
      <View {...panResponder.panHandlers} style={styles.handleContainer}>
        <View style={styles.handle} />
      </View>
      <View style={styles.contentContainer}>
        {children}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    bottom: TAB_BAR_CLEARANCE,
    left: 0,
    right: 0,
    height: MAX_HEIGHT,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 12,
    zIndex: 10,
  },
  handleContainer: {
    paddingTop: 14,
    paddingBottom: 10,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  handle: {
    width: 44,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#CBD5E1',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
});

export default BottomSheet;
