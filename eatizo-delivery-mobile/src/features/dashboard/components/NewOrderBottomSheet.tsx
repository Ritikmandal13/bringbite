import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
  Easing,
  Platform,
  PanResponder,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Svg, { Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useOrderModal } from '../../../context/OrderModalContext';
import { useAlert } from '../../../context/AlertContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const BRAND = {
  orange: '#F97316', // Eatizo Orange as requested
  green: '#10B981',
  navy: '#1C1C2E',
  blue: '#3B82F6',
};

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const R = 54;
const CIRCUMFERENCE = 2 * Math.PI * R;

// ─── Custom Accept Slider Component ──────────────────────────────────────────
const AcceptSlider = ({ onAccept }: { onAccept: () => void }) => {
  const [accepted, setAccepted] = useState(false);
  const pan = useRef(new Animated.Value(0)).current;
  const TRACK_WIDTH = SCREEN_WIDTH - 48; // paddingHorizontal 24 on each side
  const THUMB_SIZE = 60;
  const MAX_SLIDE = TRACK_WIDTH - THUMB_SIZE;

  // Sweep Shimmer Animation
  const shimmerAnim = useRef(new Animated.Value(-TRACK_WIDTH)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, { toValue: TRACK_WIDTH, duration: 2000, easing: Easing.linear, useNativeDriver: true }),
        Animated.delay(500)
      ])
    ).start();
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: Animated.event([null, { dx: pan }], { useNativeDriver: false }),
      onPanResponderRelease: (e, gestureState) => {
        if (gestureState.dx > MAX_SLIDE * 0.8) {
          // Snap to end and accept
          setAccepted(true);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Animated.timing(pan, { toValue: MAX_SLIDE, duration: 150, useNativeDriver: false }).start(() => {
            setTimeout(() => {
              onAccept();
            }, 400); // Brief success animation delay
          });
        } else {
          // Snap back
          Animated.spring(pan, { toValue: 0, damping: 20, stiffness: 90, useNativeDriver: false }).start();
        }
      }
    })
  ).current;

  const fillWidth = pan.interpolate({
    inputRange: [0, MAX_SLIDE],
    outputRange: [THUMB_SIZE, TRACK_WIDTH - 8],
    extrapolate: 'clamp',
  });

  const translateX = pan.interpolate({
    inputRange: [0, MAX_SLIDE],
    outputRange: [0, MAX_SLIDE],
    extrapolate: 'clamp',
  });

  return (
    <View style={sliderStyles.container}>
      {/* Background Track with Sweep Shimmer */}
      <Animated.View style={[sliderStyles.shimmerHighlight, { transform: [{ translateX: shimmerAnim }] }]} />
      
      <Animated.View style={[sliderStyles.fill, { width: fillWidth }]} />
      <Text style={sliderStyles.text}>Slide to Accept</Text>
      
      <Animated.View 
        style={[
          sliderStyles.thumb, 
          { transform: [{ translateX }] },
          accepted && { backgroundColor: BRAND.green, borderColor: '#064E3B' }
        ]} 
        {...panResponder.panHandlers}
      >
        {accepted ? (
          <Ionicons name="checkmark" size={24} color="#fff" />
        ) : (
          <Ionicons name="arrow-forward" size={24} color="#fff" />
        )}
      </Animated.View>
    </View>
  );
};

const sliderStyles = StyleSheet.create({
  container: {
    height: 68,
    backgroundColor: '#1E293B',
    borderRadius: 34,
    justifyContent: 'center',
    marginBottom: 0,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#334155',
  },
  shimmerHighlight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 60,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  fill: {
    position: 'absolute',
    left: 4,
    top: 4,
    bottom: 4,
    backgroundColor: BRAND.orange,
    borderRadius: 30,
  },
  text: {
    position: 'absolute',
    width: '100%',
    textAlign: 'center',
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  thumb: {
    position: 'absolute',
    left: 4,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: BRAND.orange,
    borderWidth: 3,
    borderColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  }
});

// ─── Main Component ──────────────────────────────────────────────────────────
const NewOrderBottomSheet = () => {
  const { incomingOrder, showOrderModal, acceptOrder, declineOrder } = useOrderModal();
  const insets = useSafeAreaInsets();
  const { showAlert } = useAlert();

  // Timer for countdown
  const [timeLeft, setTimeLeft] = useState(30);
  const progressAnim = useRef(new Animated.Value(1)).current;
  const slideUpAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const dotPulseAnim = useRef(new Animated.Value(1)).current;

  // Dynamic timer color: orange above 10s, red at 10s and below
  const timerColor = timeLeft <= 10 ? '#EF4444' : BRAND.orange;
  const timerGlowColor = timeLeft <= 10 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(249, 115, 22, 0.2)';

  // ── Timer & Animation Logic ──────────────────────────────────────────────

  useEffect(() => {
    if (showOrderModal && incomingOrder) {
      const duration = incomingOrder.expiresInSeconds || 30;
      setTimeLeft(duration);
      progressAnim.setValue(1);
      slideUpAnim.setValue(SCREEN_HEIGHT);

      // Slide up animation
      Animated.spring(slideUpAnim, {
        toValue: 0,
        damping: 20,
        stiffness: 90,
        useNativeDriver: true,
      }).start();

      // Ring pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.1, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true })
        ])
      ).start();

      // Badge dot pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(dotPulseAnim, { toValue: 0.3, duration: 600, useNativeDriver: true }),
          Animated.timing(dotPulseAnim, { toValue: 1, duration: 600, useNativeDriver: true })
        ])
      ).start();

      // Animate progress ring
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: duration * 1000,
        easing: Easing.linear,
        useNativeDriver: false,
      }).start();

      // Countdown timer
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            showAlert({ title: 'Order Expired', message: 'You did not accept the order in time.', type: 'warning' });
            Animated.timing(slideUpAnim, {
              toValue: SCREEN_HEIGHT,
              duration: 300,
              useNativeDriver: true,
            }).start(() => {
              declineOrder(incomingOrder.orderId);
            });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [showOrderModal, incomingOrder]);

  const handleDecline = () => {
    if (!incomingOrder) return;
    Animated.timing(slideUpAnim, {
      toValue: SCREEN_HEIGHT,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      declineOrder(incomingOrder.orderId);
    });
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Only respond to downward swipes
        return gestureState.dy > 10 && Math.abs(gestureState.dy) > Math.abs(gestureState.dx);
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          slideUpAnim.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 150) {
          // Swiped down far enough to decline
          handleDecline();
        } else {
          // Snap back
          Animated.spring(slideUpAnim, {
            toValue: 0,
            damping: 20,
            stiffness: 90,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const handleAccept = () => {
    if (!incomingOrder) return;
    Animated.timing(slideUpAnim, {
      toValue: SCREEN_HEIGHT,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      acceptOrder(incomingOrder.orderId);
    });
  };

  const confirmDeny = () => {
    showAlert({
      title: 'Deny Order',
      message: 'Are you sure you want to deny this order?',
      type: 'confirm',
      buttons: [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Deny', style: 'destructive', onPress: handleDecline }
      ],
    });
  };

  const strokeDashoffset = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [CIRCUMFERENCE, 0]
  });

  const strokeColor = progressAnim.interpolate({
    inputRange: [0, 10/30, 10.01/30, 1],
    outputRange: ['#EF4444', '#EF4444', BRAND.orange, BRAND.orange]
  });

  if (!showOrderModal || !incomingOrder) return null;

  return (
    <Animated.View 
      style={[styles.container, { transform: [{ translateY: slideUpAnim }] }]}
      {...panResponder.panHandlers}
    >
      
      {/* Drag handle pill at the top */}
      <View style={styles.dragHandleContainer}>
        <View style={styles.dragHandlePill} />
      </View>

      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.contentInner}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        
        {/* Eatizo Animated Countdown Ring */}
        <View style={styles.mapRingContainer}>
          <Svg width="120" height="120" viewBox="0 0 120 120">
            <Circle cx="60" cy="60" r={R} stroke="rgba(255,255,255,0.1)" strokeWidth="4" fill="transparent" />
            <AnimatedCircle 
              cx="60" 
              cy="60" 
              r={R} 
              stroke={strokeColor} 
              strokeWidth="4" 
              fill="transparent" 
              strokeDasharray={CIRCUMFERENCE} 
              strokeDashoffset={strokeDashoffset} 
              strokeLinecap="round" 
              transform="rotate(-90 60 60)" 
            />
          </Svg>
          
          {/* Center huge seconds text */}
          <View style={[styles.circularTimerInner, { position: 'absolute' }]}>
            <Text style={[styles.hugeSecondsText, { color: timerColor }]}>{timeLeft}s</Text>
          </View>
        </View>

        {/* Header Text & Badge */}
        <Text style={styles.newOrderTitle}>New Order!</Text>
        <Text style={styles.orderIdMuted}>Order #{incomingOrder.orderId}</Text>

        {/* Eatizo Trip Distance Chip */}
        <View style={styles.tripDistanceCard}>
          <Text style={styles.tripDistanceText}>
            Trip distance: {(incomingOrder.distanceToRestaurant + incomingOrder.distanceToCustomer).toFixed(1)} km
          </Text>
        </View>

        {/* Pickup/Drop Chips */}
        <View style={styles.splitChipsRow}>
          <View style={[styles.splitChip, { backgroundColor: 'rgba(249, 115, 22, 0.15)', borderColor: 'rgba(249, 115, 22, 0.3)' }]}>
            <View style={[styles.smallDot, { backgroundColor: BRAND.orange }]} />
            <Text style={[styles.splitChipText, { color: BRAND.orange }]}>Pickup: {incomingOrder.distanceToRestaurant} kms</Text>
          </View>
          <View style={[styles.splitChip, { backgroundColor: 'rgba(16, 185, 129, 0.15)', borderColor: 'rgba(16, 185, 129, 0.3)' }]}>
            <View style={[styles.smallDot, { backgroundColor: BRAND.green }]} />
            <Text style={[styles.splitChipText, { color: BRAND.green }]}>Drop: {incomingOrder.distanceToCustomer} kms</Text>
          </View>
        </View>

        {/* Restaurant Card with Left Border Accent */}
        <View style={styles.shadowWrapper}>
          <View style={styles.restaurantCard}>
            <View style={styles.cardAccentBorder} />
            
            <View style={styles.pickupLabelRow}>
              <Ionicons name="location" size={14} color={BRAND.orange} />
              <Text style={styles.pickupLabel}>PICK UP FROM</Text>
            </View>

            <Text style={styles.restaurantName} numberOfLines={1}>{incomingOrder.restaurant.name}</Text>
            <Text style={styles.restaurantAddress} numberOfLines={2}>{incomingOrder.restaurant.address || '123 Main Street, City Center'}</Text>
            <View style={styles.timeAwayRow}>
              <Ionicons name="time-outline" size={16} color="#94A3B8" />
              <Text style={styles.timeAwayText}>5 mins away</Text>
            </View>
            
            <View style={styles.earningsDivider} />
            <View style={styles.earningsRow}>
              <Text style={styles.earningsLabel}>Estimated Earning</Text>
              <Text style={styles.earningsValue}>₹{incomingOrder.earnings.total}</Text>
            </View>
            <Text style={styles.earningsBreakdown}>Base ₹{incomingOrder.earnings.basePay} + Distance ₹{incomingOrder.earnings.total - incomingOrder.earnings.basePay}</Text>
          </View>
        </View>

        {/* Customer Drop-off Card with Left Border Accent */}
        <View style={styles.shadowWrapper}>
          <View style={styles.restaurantCard}>
            <View style={[styles.cardAccentBorder, { backgroundColor: BRAND.green }]} />
            
            <View style={styles.pickupLabelRow}>
              <Ionicons name="location" size={14} color={BRAND.green} />
              <Text style={styles.pickupLabel}>DROP AT</Text>
            </View>

            <Text style={styles.restaurantName} numberOfLines={1}>{incomingOrder.customer.name}</Text>
            <Text style={styles.restaurantAddress} numberOfLines={2}>{incomingOrder.customer.area}</Text>
            <View style={styles.timeAwayRow}>
              <Ionicons name="time-outline" size={16} color="#94A3B8" />
              <Text style={styles.timeAwayText}>{incomingOrder.estimatedDeliveryTime} mins estimated</Text>
              <View style={{ width: 12 }} />
              <Ionicons name="navigate-outline" size={16} color="#94A3B8" />
              <Text style={styles.timeAwayText}>{incomingOrder.distanceToCustomer} kms</Text>
            </View>
          </View>
        </View>

      </ScrollView>

      {/* Accept & Deny Actions at Bottom */}
      <View style={[styles.bottomActionContainer, { paddingBottom: Math.max(insets.bottom, 24) + 20 }]}>
        <TouchableOpacity style={styles.fullWidthDenyBtn} onPress={confirmDeny} activeOpacity={0.7}>
          <Text style={styles.fullWidthDenyText}>Deny Order</Text>
        </TouchableOpacity>
        
        <AcceptSlider onAccept={handleAccept} />
      </View>

    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0F172A', // Dark slate background
    zIndex: 999,
    justifyContent: 'space-between',
  },
  fullWidthDenyBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: 'rgba(239, 68, 68, 0.5)', // Red bordered
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
  },
  fullWidthDenyText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '800',
  },
  dragHandleContainer: {
    width: '100%',
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 4,
  },
  dragHandlePill: {
    width: 48,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  content: {
    flex: 1,
  },
  contentInner: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 8,
  },
  mapRingContainer: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  timerRingGlow: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  timerRing: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    opacity: 0.9,
  },
  circularTimerInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#334155',
  },
  hugeSecondsText: {
    fontSize: 36,
    fontWeight: '900',
    color: '#fff',
  },
  newOrderTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#fff',
    marginBottom: 2,
  },
  orderIdMuted: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 16,
  },
  tripDistanceCard: {
    backgroundColor: BRAND.orange,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 12,
    shadowColor: BRAND.orange,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  tripDistanceText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '800',
  },
  splitChipsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  splitChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  smallDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  splitChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  shadowWrapper: {
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: 8,
  },
  restaurantCard: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  cardAccentBorder: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: BRAND.orange,
  },
  pickupLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  pickupLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 1,
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1C1C2E',
    marginBottom: 4,
  },
  restaurantAddress: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 8,
    lineHeight: 20,
    fontWeight: '500',
  },
  timeAwayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeAwayText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
  },
  earningsDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 16,
  },
  earningsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  earningsLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#64748B',
  },
  earningsValue: {
    fontSize: 24,
    fontWeight: '900',
    color: BRAND.orange,
  },
  earningsBreakdown: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
    textAlign: 'right',
  },
  bottomActionContainer: {
    paddingHorizontal: 24,
  },
});

export default NewOrderBottomSheet;
