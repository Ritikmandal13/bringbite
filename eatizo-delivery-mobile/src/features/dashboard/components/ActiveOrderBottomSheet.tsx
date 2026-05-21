import React, { useRef, useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  PanResponder,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Platform,
  ScrollView,
  Dimensions,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import { useOrderModal } from '../../../context/OrderModalContext';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import type { DeliveryPhase } from '../../../context/OrderModalContext';
import { useAlert } from '../../../context/AlertContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const BRAND = {
  orange: '#F97316',
  darkOrange: '#C2410C',
  green: '#16A34A',
  navy: '#1C1C2E',
  blue: '#3B82F6',
};

// ─── Step Progress Indicator ─────────────────────────────────────────────────
const STEPS = [
  { key: 'pickup', label: 'Heading to Pickup' },
  { key: 'collected', label: 'Order Collected' },
  { key: 'delivered', label: 'Delivered' },
];

const getStepIndex = (phase: DeliveryPhase): number => {
  if (phase === 'heading_to_restaurant' || phase === 'reached_restaurant') return 0;
  if (phase === 'picking_up') return 1;
  if (phase === 'heading_to_customer' || phase === 'reached_customer') return 2;
  if (phase === 'completing' || phase === 'completed') return 3;
  return 0;
};

const StepProgressBar = ({ phase }: { phase: DeliveryPhase }) => {
  const activeStep = getStepIndex(phase);
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(progressAnim, {
      toValue: activeStep,
      damping: 15,
      stiffness: 80,
      useNativeDriver: false,
    }).start();
  }, [activeStep]);

  return (
    <View style={stepStyles.container}>
      {STEPS.map((step, idx) => {
        const isCompleted = idx < activeStep;
        const isActive = idx === activeStep;
        return (
          <React.Fragment key={step.key}>
            {idx > 0 && (
              <View style={[stepStyles.line, isCompleted && stepStyles.lineCompleted]} />
            )}
            <View style={stepStyles.stepItem}>
              <View style={[
                stepStyles.circle,
                isCompleted && stepStyles.circleCompleted,
                isActive && stepStyles.circleActive,
              ]}>
                {isCompleted ? (
                  <Ionicons name="checkmark" size={12} color="#fff" />
                ) : (
                  <Text style={[
                    stepStyles.circleText,
                    isActive && stepStyles.circleTextActive,
                  ]}>{idx + 1}</Text>
                )}
              </View>
              <Text style={[
                stepStyles.label,
                isCompleted && stepStyles.labelCompleted,
                isActive && stepStyles.labelActive,
              ]} numberOfLines={1}>{step.label}</Text>
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );
};

const stepStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  stepItem: { alignItems: 'center', flex: 1 },
  circle: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 4,
  },
  circleCompleted: { backgroundColor: BRAND.green },
  circleActive: { backgroundColor: BRAND.orange },
  circleText: { fontSize: 11, fontWeight: '800', color: '#94A3B8' },
  circleTextActive: { color: '#fff' },
  label: { fontSize: 10, fontWeight: '600', color: '#94A3B8', textAlign: 'center' },
  labelCompleted: { color: BRAND.green },
  labelActive: { color: BRAND.orange, fontWeight: '800' },
  line: { height: 2, flex: 0.5, backgroundColor: '#E2E8F0', marginBottom: 16 },
  lineCompleted: { backgroundColor: BRAND.green },
});

// ─── Action Slider (with proximity lock) ─────────────────────────────────────
const ActionSlider = ({ label, onAccept, isLoading, disabled, disabledText }: {
  label: string; onAccept: () => void; isLoading: boolean;
  disabled?: boolean; disabledText?: string;
}) => {
  const [accepted, setAccepted] = useState(false);
  const pan = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const TRACK_WIDTH = SCREEN_WIDTH - 40;
  const THUMB_SIZE = 56;
  const MAX_SLIDE = TRACK_WIDTH - THUMB_SIZE;

  // Pulse when enabled
  useEffect(() => {
    if (!disabled) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.03, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [disabled]);

  const translateX = pan.interpolate({
    inputRange: [0, MAX_SLIDE],
    outputRange: [0, MAX_SLIDE],
    extrapolate: 'clamp',
  });

  const textOpacity = pan.interpolate({
    inputRange: [0, MAX_SLIDE / 2],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !isLoading && !disabled,
      onMoveShouldSetPanResponder: () => !isLoading && !disabled,
      onPanResponderMove: Animated.event([null, { dx: pan }], { useNativeDriver: false }),
      onPanResponderRelease: (e, gestureState) => {
        if (gestureState.dx > MAX_SLIDE * 0.75) {
          setAccepted(true);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Animated.timing(pan, { toValue: MAX_SLIDE, duration: 150, useNativeDriver: false }).start(() => {
            onAccept();
            setTimeout(() => { pan.setValue(0); setAccepted(false); }, 1000);
          });
        } else {
          Animated.spring(pan, { toValue: 0, damping: 20, stiffness: 90, useNativeDriver: false }).start();
        }
      }
    })
  ).current;

  const bgColor = disabled ? '#94A3B8' : accepted ? BRAND.green : BRAND.orange;
  const thumbBg = disabled ? '#64748B' : accepted ? '#15803D' : BRAND.darkOrange;

  return (
    <Animated.View style={{ transform: [{ scale: disabled ? 1 : pulseAnim }] }}>
      <View style={[sliderStyles.container, { backgroundColor: bgColor }]}>
        <Animated.Text style={[sliderStyles.text, { opacity: textOpacity }]}>
          {disabled ? (disabledText || label) : label}
        </Animated.Text>
        <Animated.View
          style={[sliderStyles.thumb, { transform: [{ translateX }], backgroundColor: thumbBg }]}
          {...panResponder.panHandlers}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : accepted ? (
            <Ionicons name="checkmark" size={22} color="#fff" />
          ) : disabled ? (
            <Ionicons name="lock-closed" size={18} color="#fff" />
          ) : (
            <Ionicons name="arrow-forward" size={22} color="#fff" />
          )}
        </Animated.View>
      </View>
    </Animated.View>
  );
};

const sliderStyles = StyleSheet.create({
  container: {
    height: 56, borderRadius: 28, justifyContent: 'center', overflow: 'hidden',
  },
  text: {
    position: 'absolute', width: '100%', textAlign: 'center',
    color: '#fff', fontSize: 15, fontWeight: '800',
  },
  thumb: {
    position: 'absolute', left: 4, top: 4,
    width: 48, height: 48, borderRadius: 24,
    justifyContent: 'center', alignItems: 'center', flexDirection: 'row',
  },
});

// ─── Simple Accordion Component ──────────────────────────────────────────────
const Accordion = ({ title, children, defaultExpanded = false }: any) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const animation = useRef(new Animated.Value(defaultExpanded ? 1 : 0)).current;

  const toggle = () => {
    const toValue = expanded ? 0 : 1;
    setExpanded(!expanded);
    Animated.spring(animation, { toValue, useNativeDriver: false }).start();
  };

  const arrowRotation = animation.interpolate({
    inputRange: [0, 1], outputRange: ['0deg', '180deg'],
  });

  return (
    <View style={styles.accordionContainer}>
      <TouchableOpacity style={styles.accordionHeader} onPress={toggle} activeOpacity={0.7}>
        <Text style={styles.accordionTitle}>{title}</Text>
        <Animated.View style={{ transform: [{ rotate: arrowRotation }] }}>
          <Ionicons name="chevron-down" size={20} color="#64748B" />
        </Animated.View>
      </TouchableOpacity>
      {expanded && <View style={styles.accordionContent}>{children}</View>}
    </View>
  );
};

// ─── Haversine distance helper ───────────────────────────────────────────────
function getDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ─── Main Component ──────────────────────────────────────────────────────────
const ActiveOrderBottomSheet = () => {
  const { activeOrder, deliveryPhase, advanceDeliveryStep, completeOrder } = useOrderModal();
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector(state => state.rider);
  const insets = useSafeAreaInsets();
  const { showAlert } = useAlert();

  const slideUpAnim = useRef(new Animated.Value(500)).current;
  const [distanceToTarget, setDistanceToTarget] = useState<number | null>(null);
  const [isNearby, setIsNearby] = useState(false);

  // OTP verification state
  const [showOtpSheet, setShowOtpSheet] = useState(false);
  const [otpValue, setOtpValue] = useState('');
  const [otpError, setOtpError] = useState(false);
  const otpShakeAnim = useRef(new Animated.Value(0)).current;
  const [showDeliverySuccess, setShowDeliverySuccess] = useState(false);
  const successScaleAnim = useRef(new Animated.Value(0)).current;
  const successOpacityAnim = useRef(new Animated.Value(0)).current;

  const PROXIMITY_THRESHOLD = 200; // meters for pickup
  const DROP_PROXIMITY_THRESHOLD = 300; // meters for delivery

  useEffect(() => {
    Animated.spring(slideUpAnim, {
      toValue: 0, damping: 20, stiffness: 90, useNativeDriver: true,
    }).start();
  }, [deliveryPhase]);

  // Location proximity check
  useEffect(() => {
    if (!activeOrder) return;
    let sub: Location.LocationSubscription | null = null;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        // If no permission, just enable the button
        setIsNearby(true);
        return;
      }

      const targetLat = (deliveryPhase === 'heading_to_restaurant' || deliveryPhase === 'reached_restaurant')
        ? activeOrder.restaurant.latitude : activeOrder.customer.latitude;
      const targetLon = (deliveryPhase === 'heading_to_restaurant' || deliveryPhase === 'reached_restaurant')
        ? activeOrder.restaurant.longitude : activeOrder.customer.longitude;

      sub = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 10, timeInterval: 3000 },
        (loc) => {
          const dist = getDistanceMeters(loc.coords.latitude, loc.coords.longitude, targetLat, targetLon);
          setDistanceToTarget(dist);
          const threshold = (deliveryPhase === 'heading_to_customer' || deliveryPhase === 'reached_customer')
            ? DROP_PROXIMITY_THRESHOLD : PROXIMITY_THRESHOLD;
          setIsNearby(dist <= threshold);
        }
      );
    })();

    return () => { sub?.remove(); };
  }, [activeOrder, deliveryPhase]);

  const handleAction = async () => {
    if (!activeOrder) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // For delivery step, show OTP verification first
    if (deliveryPhase === 'completing' || deliveryPhase === 'reached_customer') {
      setShowOtpSheet(true);
      setOtpValue('');
      setOtpError(false);
      return;
    }
    advanceDeliveryStep();
  };

  const handleOtpVerify = async () => {
    if (!activeOrder) return;
    // Mock OTP: last 4 chars of orderId or '1234'
    const correctOtp = activeOrder.sellerOtp || '1234';
    if (otpValue === correctOtp) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowOtpSheet(false);
      // Show success overlay
      setShowDeliverySuccess(true);
      Animated.parallel([
        Animated.spring(successScaleAnim, { toValue: 1, damping: 12, stiffness: 100, useNativeDriver: true }),
        Animated.timing(successOpacityAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start();
      // After 2.5s, complete the order
      setTimeout(async () => {
        await completeOrder();
        setShowDeliverySuccess(false);
        successScaleAnim.setValue(0);
        successOpacityAnim.setValue(0);
      }, 2500);
    } else {
      setOtpError(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      // Shake animation
      Animated.sequence([
        Animated.timing(otpShakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(otpShakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(otpShakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(otpShakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
    }
  };

  const handleCustomerNotAvailable = () => {
    setShowOtpSheet(false);
    showAlert({
      title: 'Customer Not Available',
      message: 'We will notify the customer and try reaching them. Please wait 5 minutes before marking as undeliverable.',
      type: 'warning',
    });
  };

  if (!activeOrder) return null;

  // Should proximity-lock this step?
  const isProximityStep = deliveryPhase === 'heading_to_restaurant' || deliveryPhase === 'heading_to_customer'
    || deliveryPhase === 'reached_customer' || deliveryPhase === 'completing';
  const sliderDisabled = isProximityStep && !isNearby;

  const getDisabledText = () => {
    if (!distanceToTarget) return 'Locating you...';
    const km = (distanceToTarget / 1000).toFixed(1);
    if (deliveryPhase === 'reached_customer' || deliveryPhase === 'completing')
      return `Reach drop location to unlock (${km} km)`;
    return `Get closer to enable (${km} km away)`;
  };

  // ── Render Helpers ──────────────────────────────────────────────────────────

  const renderDragHandle = () => (
    <View style={styles.dragHandleRow}>
      <View style={styles.dragHandlePill} />
    </View>
  );

  const renderAudioPlayer = () => (
    <View style={styles.audioPlayer}>
      <Ionicons name="play-circle" size={28} color={BRAND.green} />
      <View style={styles.waveformMock}>
        {[...Array(20)].map((_, i) => (
          <View key={i} style={[styles.waveBar, { height: Math.random() * 12 + 4 }]} />
        ))}
      </View>
      <Text style={styles.audioTime}>0:12</Text>
    </View>
  );

  const renderActionButtons = (isPickup: boolean) => (
    <View style={styles.callMapRow}>
      <TouchableOpacity
        style={styles.callBtn}
        onPress={() => Linking.openURL(`tel:${isPickup ? activeOrder.restaurant.phone : activeOrder.customer.phone}`)}
      >
        <Ionicons name="call" size={18} color="#fff" />
        <Text style={styles.callText}>Call</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.mapBtn}
        onPress={() => {
          const lat = isPickup ? activeOrder.restaurant.latitude : activeOrder.customer.latitude;
          const lng = isPickup ? activeOrder.restaurant.longitude : activeOrder.customer.longitude;
          Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`);
        }}
      >
        <Ionicons name="navigate" size={18} color="#fff" />
        <Text style={styles.mapText}>Go to map</Text>
      </TouchableOpacity>
    </View>
  );

  // ─── Content Renders ───────────────────────────────────────────────────────

  const renderHeadingToRestaurant = () => (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.mainTitle}>{activeOrder.restaurant.name}</Text>
        <Text style={styles.subAddress}>{activeOrder.restaurant.address || '123 Main Street, City Center'}</Text>

        {/* Order ID — small secondary */}
        <Text style={styles.orderIdSmall}>Order #{activeOrder.orderId}</Text>
        {/* Customer — prominent */}
        <Text style={styles.customerNameLarge}>{activeOrder.customer.name}</Text>

        {renderAudioPlayer()}
        {renderActionButtons(true)}

        {/* Earnings pill */}
        <View style={styles.earningsPill}>
          <Ionicons name="wallet-outline" size={16} color={BRAND.orange} />
          <Text style={styles.earningsPillText}>Earning: ₹{activeOrder.earnings.total}</Text>
        </View>
      </ScrollView>
    </View>
  );

  const renderPickingUp = () => (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.lightBlueBanner}>
          <Ionicons name="time-outline" size={16} color={BRAND.blue} />
          <Text style={styles.bannerText}>Pick order in 5 mins</Text>
        </View>

        <Text style={styles.orderIdLabel}>ORDER ID</Text>
        <Text style={styles.orderIdValue}>{activeOrder.orderId}</Text>

        <Accordion title="Order details" defaultExpanded={true}>
          {activeOrder.items.map((item: any, idx: number) => (
            <Text key={idx} style={styles.itemText}>{item.quantity}x {item.name}</Text>
          ))}
        </Accordion>

        <Accordion title="Restaurant details" defaultExpanded={false}>
          <Text style={styles.detailText}>{activeOrder.restaurant.name}</Text>
          <Text style={styles.detailSubText}>{activeOrder.restaurant.address || '123 Main Street, City Center'}</Text>
        </Accordion>

        <Accordion title="Customer details" defaultExpanded={false}>
          <Text style={styles.detailText}>{activeOrder.customer.name}</Text>
          <Text style={styles.detailSubText}>{activeOrder.customer.area}</Text>
        </Accordion>
      </ScrollView>
    </View>
  );

  const renderHeadingToCustomer = () => (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.mainTitle}>{activeOrder.customer.name}</Text>
        <Text style={styles.subAddress}>{activeOrder.customer.area}</Text>

        <Text style={styles.orderIdSmall}>Order #{activeOrder.orderId}</Text>
        <Text style={styles.customerNameLarge}>{activeOrder.restaurant.name}</Text>

        {renderAudioPlayer()}
        {renderActionButtons(false)}

        <View style={styles.earningsPill}>
          <Ionicons name="wallet-outline" size={16} color={BRAND.orange} />
          <Text style={styles.earningsPillText}>Earning: ₹{activeOrder.earnings.total}</Text>
        </View>
      </ScrollView>
    </View>
  );

  const renderDelivered = () => (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.paidOnlineRow}>
          <Ionicons name="checkmark-circle" size={20} color={BRAND.green} />
          <Text style={styles.paidOnlineText}>Paid online</Text>
          <Text style={styles.paidOrderId}>ID: {activeOrder.orderId}</Text>
        </View>

        <Accordion title="Customer info" defaultExpanded={true}>
          <Text style={styles.customerNameLarge}>{activeOrder.customer.name}</Text>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={12} color="#F59E0B" />
            <Text style={[styles.ratingText, { color: '#D97706' }]}>Premium customer 4.9</Text>
          </View>
        </Accordion>

        <Text style={styles.subAddress}>{activeOrder.customer.area}</Text>

        <View style={{ marginVertical: 16 }}>
          {renderActionButtons(false)}
        </View>

        <Accordion title="Order details" defaultExpanded={false}>
          {activeOrder.items.map((item: any, idx: number) => (
            <Text key={idx} style={styles.itemText}>{item.quantity}x {item.name}</Text>
          ))}
        </Accordion>
      </ScrollView>
    </View>
  );

  const getButtonLabel = () => {
    if (deliveryPhase === 'heading_to_restaurant' || deliveryPhase === 'reached_restaurant') return 'Reached pickup location';
    if (deliveryPhase === 'picking_up') return 'Picked order';
    if (deliveryPhase === 'heading_to_customer') return 'Reached drop location';
    return 'Order delivered';
  };

  return (
    <SafeAreaView style={styles.safeAreaWrapper} edges={['bottom']} pointerEvents="box-none">
      <Animated.View style={[styles.container, { transform: [{ translateY: slideUpAnim }] }]}>
        {renderDragHandle()}

        {/* Step Progress Indicator */}
        <StepProgressBar phase={deliveryPhase} />

        {deliveryPhase === 'heading_to_restaurant' || deliveryPhase === 'reached_restaurant'
          ? renderHeadingToRestaurant()
          : deliveryPhase === 'picking_up'
          ? renderPickingUp()
          : deliveryPhase === 'heading_to_customer'
          ? renderHeadingToCustomer()
          : renderDelivered()}

      </Animated.View>

      {/* Standalone Slider fixed above safe area */}
      <View style={[styles.primaryActionContainer, { paddingBottom: Math.max(insets.bottom, 24) }]}>
        <ActionSlider
          label={getButtonLabel()}
          onAccept={handleAction}
          isLoading={isLoading}
          disabled={sliderDisabled}
          disabledText={getDisabledText()}
        />
      </View>

      {/* OTP Verification Bottom Sheet */}
      <Modal visible={showOtpSheet} transparent animationType="slide">
        <TouchableOpacity style={otpStyles.overlay} activeOpacity={1} onPress={() => setShowOtpSheet(false)}>
          <View style={otpStyles.sheet} onStartShouldSetResponder={() => true}>
            <View style={otpStyles.handle}><View style={otpStyles.handlePill} /></View>
            <Text style={otpStyles.title}>Verify Delivery OTP</Text>
            <Text style={otpStyles.subtitle}>Enter the 4-digit code shared with the customer</Text>

            <Animated.View style={{ transform: [{ translateX: otpShakeAnim }] }}>
              <TextInput
                style={[otpStyles.input, otpError && otpStyles.inputError]}
                value={otpValue}
                onChangeText={(t) => { setOtpValue(t.replace(/[^0-9]/g, '').slice(0, 4)); setOtpError(false); }}
                keyboardType="number-pad"
                maxLength={4}
                placeholder="● ● ● ●"
                placeholderTextColor="#CBD5E1"
                textAlign="center"
                autoFocus
              />
            </Animated.View>
            {otpError && <Text style={otpStyles.errorText}>Incorrect OTP, try again</Text>}

            <TouchableOpacity
              style={[otpStyles.verifyBtn, otpValue.length < 4 && { opacity: 0.5 }]}
              onPress={handleOtpVerify}
              disabled={otpValue.length < 4}
              activeOpacity={0.8}
            >
              <Text style={otpStyles.verifyText}>Verify & Complete</Text>
            </TouchableOpacity>

            <TouchableOpacity style={otpStyles.fallbackBtn} onPress={handleCustomerNotAvailable}>
              <Ionicons name="help-circle-outline" size={18} color="#94A3B8" />
              <Text style={otpStyles.fallbackText}>Customer not available?</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Full-screen Delivery Success Overlay */}
      {showDeliverySuccess && (
        <Animated.View style={[successStyles.overlay, { opacity: successOpacityAnim }]}>
          <Animated.View style={[successStyles.card, { transform: [{ scale: successScaleAnim }] }]}>
            <View style={successStyles.checkCircle}>
              <Ionicons name="checkmark" size={48} color="#fff" />
            </View>
            <Text style={successStyles.title}>Delivered!</Text>
            <Text style={successStyles.subtitle}>Order completed successfully</Text>
            <View style={successStyles.earningsCard}>
              <Ionicons name="wallet" size={22} color={BRAND.orange} />
              <Text style={successStyles.earningsText}>+₹{activeOrder.earnings.total} earned</Text>
            </View>
          </Animated.View>
        </Animated.View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeAreaWrapper: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
  },
  container: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    height: SCREEN_HEIGHT * 0.55,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 20,
    zIndex: 90,
  },
  dragHandleRow: {
    alignItems: 'center', paddingTop: 12, paddingBottom: 4,
  },
  dragHandlePill: {
    width: 40, height: 4, backgroundColor: '#CBD5E1', borderRadius: 2,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 140,
  },
  mainTitle: {
    fontSize: 24, fontWeight: '800', color: BRAND.navy, marginBottom: 4,
  },
  subAddress: {
    fontSize: 14, color: '#64748B', marginBottom: 16, lineHeight: 20,
  },
  orderIdSmall: {
    fontSize: 12, fontWeight: '600', color: '#94A3B8', marginBottom: 4,
  },
  customerNameLarge: {
    fontSize: 18, fontWeight: '800', color: BRAND.navy, marginBottom: 20,
  },
  earningsPill: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#FFF7ED', paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 14, alignSelf: 'flex-start',
  },
  earningsPillText: {
    fontSize: 14, fontWeight: '700', color: BRAND.orange,
  },
  audioPlayer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFC', padding: 12, borderRadius: 16, marginBottom: 16,
  },
  waveformMock: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 3, marginHorizontal: 12,
  },
  waveBar: {
    width: 3, backgroundColor: BRAND.green, borderRadius: 2,
  },
  audioTime: {
    fontSize: 12, fontWeight: '600', color: '#64748B',
  },
  callMapRow: {
    flexDirection: 'row', gap: 12, marginBottom: 16,
  },
  callBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 12, borderRadius: 12, backgroundColor: BRAND.green, gap: 8,
  },
  callText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  mapBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 12, borderRadius: 12, backgroundColor: BRAND.blue, gap: 8,
  },
  mapText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  primaryActionContainer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 20, zIndex: 101,
  },
  // Screen 3 Styles
  lightBlueBanner: {
    backgroundColor: '#EFF6FF', flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', paddingVertical: 12, borderRadius: 12,
    gap: 6, marginBottom: 16,
  },
  bannerText: { color: BRAND.blue, fontWeight: '700', fontSize: 14 },
  orderIdLabel: {
    fontSize: 11, fontWeight: '700', color: '#94A3B8', letterSpacing: 1,
  },
  orderIdValue: {
    fontSize: 24, fontWeight: '900', color: BRAND.navy, marginBottom: 16,
  },
  accordionContainer: {
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9', paddingVertical: 12,
  },
  accordionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  accordionTitle: { fontSize: 15, fontWeight: '700', color: BRAND.navy },
  accordionContent: { paddingTop: 12 },
  itemText: { fontSize: 14, color: '#475569', marginBottom: 4 },
  detailText: { fontSize: 14, fontWeight: '600', color: '#1C1C2E' },
  detailSubText: { fontSize: 13, color: '#64748B', marginTop: 2 },
  // Screen 5 Styles
  paidOnlineRow: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 8,
  },
  paidOnlineText: { fontSize: 16, fontWeight: '700', color: BRAND.green },
  paidOrderId: { fontSize: 13, color: '#94A3B8', marginLeft: 'auto' },
  ratingBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF7ED', paddingHorizontal: 8, paddingVertical: 4,
    borderRadius: 8, alignSelf: 'flex-start', marginTop: 4, gap: 4,
  },
  ratingText: { fontSize: 12, color: '#EA580C', fontWeight: '600' },
});

const otpStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  handle: {
    alignItems: 'center',
    marginBottom: 20,
  },
  handlePill: {
    width: 40,
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: BRAND.navy,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    height: 64,
    backgroundColor: '#F8FAFC',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    fontSize: 32,
    fontWeight: '800',
    color: BRAND.navy,
    letterSpacing: 16,
    marginBottom: 12,
  },
  inputError: {
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
    color: '#EF4444',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
  },
  verifyBtn: {
    backgroundColor: BRAND.orange,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  verifyText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
  fallbackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
    paddingVertical: 8,
  },
  fallbackText: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: '600',
  },
});

const successStyles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.85)',
    zIndex: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    alignItems: 'center',
  },
  checkCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: BRAND.green,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: BRAND.green,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#CBD5E1',
    marginBottom: 32,
  },
  earningsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  earningsText: {
    fontSize: 20,
    fontWeight: '800',
    color: BRAND.orange,
  },
});

export default ActiveOrderBottomSheet;
