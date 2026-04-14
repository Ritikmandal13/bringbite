import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
  Easing,
  Platform,
  Vibration,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import type { OrderRequest } from '../../../data/mockData';

// ─── Constants ────────────────────────────────────────────────────────────────

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');
const SHEET_HEIGHT = SCREEN_HEIGHT * 0.68;
const TIMER_SIZE = 48;
const TIMER_STROKE = 4;
const TIMER_RADIUS = (TIMER_SIZE - TIMER_STROKE) / 2;
const TIMER_CIRCUMFERENCE = 2 * Math.PI * TIMER_RADIUS;

const BRAND = {
  orange: '#E8500A',
  green: '#4CAF50',
  navy: '#1C1C2E',
};

// ─── Types ────────────────────────────────────────────────────────────────────

interface NewOrderSheetProps {
  visible: boolean;
  order: OrderRequest;
  onAccept: (orderId: string) => void;
  onDecline: (orderId: string) => void;
}

// ─── SVG Animated Circle ──────────────────────────────────────────────────────

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface CountdownTimerProps {
  seconds: number;
  total: number;
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({ seconds, total }) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate stroke dash offset based on percentage remaining
    const progress = seconds / total;
    Animated.timing(animatedValue, {
      toValue: progress,
      duration: 1000,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start();
  }, [seconds, total]);

  const strokeDashoffset = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [TIMER_CIRCUMFERENCE, 0], // Drains clockwise
  });

  const isUrgent = seconds <= 10;
  const ringColor = isUrgent ? '#EF4444' : BRAND.orange;
  const textColor = isUrgent ? '#EF4444' : '#1C1C2E';

  return (
    <View style={timerStyles.container}>
      <Svg width={TIMER_SIZE} height={TIMER_SIZE} viewBox={`0 0 ${TIMER_SIZE} ${TIMER_SIZE}`}>
        {/* Background track */}
        <Circle
          stroke="rgba(148, 163, 184, 0.15)"
          fill="none"
          cx={TIMER_SIZE / 2}
          cy={TIMER_SIZE / 2}
          r={TIMER_RADIUS}
          strokeWidth={TIMER_STROKE}
        />
        {/* Animated Progress Ring */}
        <AnimatedCircle
          stroke={ringColor}
          fill="none"
          cx={TIMER_SIZE / 2}
          cy={TIMER_SIZE / 2}
          r={TIMER_RADIUS}
          strokeWidth={TIMER_STROKE}
          strokeDasharray={TIMER_CIRCUMFERENCE}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          // Rotate -90deg to start from top
          originX={TIMER_SIZE / 2}
          originY={TIMER_SIZE / 2}
          rotation="-90"
        />
      </Svg>
      <View style={timerStyles.textWrapper}>
        <Text style={[timerStyles.text, { color: textColor }]}>{seconds}</Text>
      </View>
    </View>
  );
};

const timerStyles = StyleSheet.create({
  container: {
    width: TIMER_SIZE,
    height: TIMER_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textWrapper: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 16,
    fontWeight: '800',
  },
});

// ─── Main Component ───────────────────────────────────────────────────────────

const NewOrderSheet: React.FC<NewOrderSheetProps> = ({
  visible,
  order,
  onAccept,
  onDecline,
}) => {
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  
  // Spring animation for Accept button
  const acceptScaleAnim = useRef(new Animated.Value(1)).current;

  const [secondsLeft, setSecondsLeft] = useState(order.expiresInSeconds);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const soundObjRef = useRef<Audio.Sound | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  // ── Audio & Vibration ─────────────────────────────────────────────────────

  const playNotificationSound = async () => {
    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
      });
      Vibration.vibrate([500, 500], true);
      const { sound } = await Audio.Sound.createAsync(
        require('../../../../assets/sounds/new_order.mp3.wav'),
        { isLooping: true, volume: 1.0 }
      );
      soundObjRef.current = sound;
      await sound.playAsync();
    } catch (error) {
      // Silently fail as requested
    }
  };

  const stopNotificationSound = async () => {
    try {
      Vibration.cancel();
      if (soundObjRef.current) {
        await soundObjRef.current.stopAsync();
        await soundObjRef.current.unloadAsync();
        soundObjRef.current = null;
      }
    } catch (error) {
      // Silently fail
    }
  };

  // ── Show/hide sheet ───────────────────────────────────────────────────────

  useEffect(() => {
    if (visible) {
      setIsVisible(true);
      setSecondsLeft(order.expiresInSeconds);
      showSheet();
      startTimer();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); // Buzz when order arrives
      playNotificationSound();
    } else {
      hideSheet();
      stopTimer();
      stopNotificationSound();
    }

    return () => {
      stopTimer();
      stopNotificationSound();
    };
  }, [visible]);

  const showSheet = () => {
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: SCREEN_HEIGHT - SHEET_HEIGHT,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const hideSheet = (callback?: () => void) => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: SCREEN_HEIGHT,
        duration: 250,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setIsVisible(false);
      callback?.();
    });
  };

  // ── Countdown timer ───────────────────────────────────────────────────────

  const startTimer = () => {
    stopTimer();
    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          // Time's up — auto decline
          stopTimer();
          stopNotificationSound();
          hideSheet(() => onDecline(order.id));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleAcceptPress = () => {
    stopTimer();
    stopNotificationSound();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    
    // Scale animation bounce before accepting
    Animated.sequence([
      Animated.spring(acceptScaleAnim, {
        toValue: 0.92,
        speed: 50,
        bounciness: 10,
        useNativeDriver: true,
      }),
      Animated.spring(acceptScaleAnim, {
        toValue: 1,
        speed: 50,
        bounciness: 10,
        useNativeDriver: true,
      }),
    ]).start(() => {
      hideSheet(() => onAccept(order.id));
    });
  };

  const handleDecline = () => {
    stopTimer();
    stopNotificationSound();
    hideSheet(() => onDecline(order.id));
  };

  // ── Render ────────────────────────────────────────────────────────────────

  if (!isVisible) return null;

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      {/* Darker backdrop as per phase 4 */}
      <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={handleDecline} />
      </Animated.View>

      {/* Sheet */}
      <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.handleBar} />

        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>New Order Request</Text>
            <Text style={styles.headerSubtitle}>Respond within {order.expiresInSeconds}s</Text>
          </View>
          <CountdownTimer seconds={secondsLeft} total={order.expiresInSeconds} />
        </View>

        {/* Route visualization */}
        <View style={styles.routeSection}>
          {/* Pickup */}
          <View style={[styles.routeRow, styles.pickupRow]}>
            <View style={styles.routeIconCol}>
              <View style={[styles.routeMarker, styles.restaurantMarker]}>
                <Ionicons name="fast-food" size={14} color="#fff" />
              </View>
            </View>
            <View style={styles.routeInfo}>
              <Text style={styles.routeLabel}>PICKUP</Text>
              <Text style={styles.routeName}>{order.restaurant.name}</Text>
              <View style={styles.routeMetaRow}>
                <View style={styles.metaBadge}>
                  <Ionicons name="navigate-outline" size={11} color="#64748B" />
                  <Text style={styles.metaText}>{order.distanceToRestaurant} km</Text>
                </View>
                <View style={styles.metaBadge}>
                  <Ionicons name="time-outline" size={11} color="#64748B" />
                  <Text style={styles.metaText}>{order.estimatedPickupTime} mins</Text>
                </View>
              </View>
            </View>
          </View>
          
          {/* Refined connecting line */}
          <View style={styles.connectionLineContainer}>
             <View style={styles.refinedConnectionLine} />
          </View>

          {/* Dropoff */}
          <View style={[styles.routeRow, styles.dropoffRow]}>
            <View style={styles.routeIconCol}>
              <View style={[styles.routeMarker, styles.customerMarker]}>
                <Ionicons name="location" size={14} color="#fff" />
              </View>
            </View>
            <View style={styles.routeInfo}>
              <Text style={styles.routeLabel}>DROP-OFF</Text>
              <Text style={styles.routeName}>{order.customer.deliveryArea}</Text>
              <View style={styles.routeMetaRow}>
                <View style={styles.metaBadge}>
                  <Ionicons name="navigate-outline" size={11} color="#64748B" />
                  <Text style={styles.metaText}>{order.distanceToCustomer} km total</Text>
                </View>
                <View style={styles.metaBadge}>
                  <Ionicons name="time-outline" size={11} color="#64748B" />
                  <Text style={styles.metaText}>{order.estimatedDeliveryTime} mins trip</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Earrings Section */}
        <View style={styles.earningsSection}>
          <View style={styles.earningsLeft}>
            <Text style={styles.earningsLabel}>You'll earn</Text>
            <View style={styles.earningsTotalRow}>
              <Text style={styles.earningsTotal}>₹{order.earning.total}</Text>
              <Ionicons name="trending-up" size={24} color={BRAND.green} style={styles.earningsTrendIcon} />
            </View>
          </View>
          <View style={styles.earningsBreakdown}>
            <Text style={styles.breakdownText}>Base ₹{order.earning.basePay}</Text>
            <Text style={styles.breakdownDot}>•</Text>
            <Text style={styles.breakdownText}>Dist ₹{order.earning.distancePay}</Text>
            {(order.earning.tip ?? 0) > 0 && (
              <>
                <Text style={styles.breakdownDot}>•</Text>
                <Text style={[styles.breakdownText, { color: BRAND.green }]}>Tip ₹{order.earning.tip}</Text>
              </>
            )}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.declineBtn} onPress={handleDecline} activeOpacity={0.7}>
            <Text style={styles.declineBtnText}>Decline</Text>
          </TouchableOpacity>

          <Animated.View style={[styles.acceptBtnContainer, { transform: [{ scale: acceptScaleAnim }] }]}>
            <TouchableOpacity style={styles.acceptBtn} onPress={handleAcceptPress} activeOpacity={1}>
              <Ionicons name="checkmark-circle" size={24} color="#fff" />
              <Text style={styles.acceptBtnText}>Accept Order</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Animated.View>
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.75)', // Darker dimming
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: SHEET_HEIGHT,
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: Platform.OS === 'ios' ? 140 : 130, // Definitively clear Floating Tab Bar overlap
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E2E8F0',
    alignSelf: 'center',
    marginBottom: 18,
  },

  // Header
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1C1C2E',
  },
  headerSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: '#94A3B8',
    marginTop: 2,
  },

  // Route visualization
  routeSection: {
    marginBottom: 0,
  },
  routeRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 16,
    alignItems: 'center',
  },
  pickupRow: {
    backgroundColor: '#FFF5F0', // Subtle orange
  },
  dropoffRow: {
    backgroundColor: '#F0FDF4', // Subtle green
  },
  routeIconCol: {
    width: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routeMarker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  restaurantMarker: {
    backgroundColor: BRAND.orange,
  },
  customerMarker: {
    backgroundColor: BRAND.green,
  },
  connectionLineContainer: {
    height: 16,
    marginLeft: 30, // Align under icon
    justifyContent: 'center',
  },
  refinedConnectionLine: {
    width: 2,
    height: '100%',
    backgroundColor: '#CBD5E1',
    borderStyle: 'dashed',
    opacity: 0.5,
  },
  routeInfo: {
    flex: 1,
    marginLeft: 12,
  },
  routeLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 1,
    marginBottom: 2,
  },
  routeName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1C1C2E',
    marginBottom: 6,
  },
  routeMetaRow: {
    flexDirection: 'row',
    gap: 8,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },

  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 14,
  },

  // Earnings
  earningsSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16, // Reduced empty space
  },
  earningsLeft: {},
  earningsLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94A3B8',
    marginBottom: 2,
  },
  earningsTotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  earningsTotal: {
    fontSize: 32,
    fontWeight: '800',
    color: BRAND.green,
  },
  earningsTrendIcon: {
    marginTop: 4,
  },
  earningsBreakdown: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  breakdownText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
  },
  breakdownDot: {
    fontSize: 11,
    color: '#CBD5E1',
  },

  // Actions
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 'auto' as any,
  },
  declineBtn: {
    flex: 3, // ~30%
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
    paddingVertical: 18,
  },
  declineBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#94A3B8',
  },
  acceptBtnContainer: {
    flex: 7, // ~70%
    shadowColor: BRAND.orange,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  acceptBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: BRAND.orange,
    borderRadius: 16,
    paddingVertical: 18,
    gap: 8,
  },
  acceptBtnText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#fff',
  },
});

export default NewOrderSheet;
