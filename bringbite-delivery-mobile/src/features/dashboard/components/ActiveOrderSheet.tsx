import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Linking,
  ScrollView,
  TextInput,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  PanResponder,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import type { ActiveDelivery } from '../../../data/mockData';


const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const MAX_SHEET_HEIGHT = SCREEN_HEIGHT * 0.75;
const MIN_SHEET_HEIGHT = SCREEN_HEIGHT * 0.65;
const COLLAPSED_HEIGHT = Platform.OS === 'ios' ? 180 : 160;

const BRAND = {
  orange: '#E8500A',
  green: '#4CAF50',
  navy: '#1C1C2E',
};

interface ActiveOrderSheetProps {
  delivery: ActiveDelivery;
  onStepChange: (step: 'heading_to_restaurant' | 'picking_up' | 'delivering') => void;
  onComplete: () => void;
}

export default function ActiveOrderSheet({
  delivery,
  onStepChange,
  onComplete,
}: ActiveOrderSheetProps) {
  const { currentStep, order } = delivery;
  const [otp, setOtp] = useState(['', '', '', '']);
  const otpRefs = [
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
  ];

  const pulseAnim = useRef(new Animated.Value(1)).current;

  const [isExpanded, setIsExpanded] = useState(true);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  // Listen for keyboard show/hide to adjust sheet height
  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const onShow = () => setKeyboardVisible(true);
    const onHide = () => setKeyboardVisible(false);

    const showSub = Keyboard.addListener(showEvent, onShow);
    const hideSub = Keyboard.addListener(hideEvent, onHide);

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Compute target height based on states
  const getTargetHeight = () => {
    if (!isExpanded) return COLLAPSED_HEIGHT;
    if (currentStep === 'picking_up' && keyboardVisible) {
      return SCREEN_HEIGHT * 0.85; // Expand much taller when keyboard is up
    }
    if (currentStep === 'picking_up') return MAX_SHEET_HEIGHT;
    return MIN_SHEET_HEIGHT;
  };
  const targetHeight = getTargetHeight();

  const heightAnim = useRef(new Animated.Value(targetHeight)).current;

  useEffect(() => {
    Animated.timing(heightAnim, {
      toValue: targetHeight,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [targetHeight, heightAnim]);

  const toggleExpand = () => {
    setIsExpanded(prev => !prev);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy < -20 && !isExpanded) {
          setIsExpanded(true); // swiped up
        } else if (gestureState.dy > 20 && isExpanded) {
          setIsExpanded(false); // swiped down
        }
      },
    })
  ).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.2, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const handleOtpChange = (text: string, index: number) => {
    if (text.length > 1) {
       // Paste handling
       const pasted = text.substring(0, 4).split('');
       const newOtp = [...otp];
       pasted.forEach((char, i) => { if(index + i < 4) newOtp[index + i] = char; });
       setOtp(newOtp);
       // Focus the last filled or next empty box
       const targetIndex = Math.min(index + pasted.length, 3);
       otpRefs[targetIndex].current?.focus();
       return;
    }
    
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    if (text && index < 3) {
      otpRefs[index + 1].current?.focus();
    }
  };

  const handleOtpKeyPress = ({ nativeEvent }: any, index: number) => {
    if (nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs[index - 1].current?.focus();
    }
  };

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  const handleNavigate = (lat: number, lng: number, label: string) => {
    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${lat},${lng}`,
      android: `google.navigation:q=${lat},${lng}`,
    });
    if (url) Linking.openURL(url);
  };

  const openAppMap = () => {
     // Wait, mock feature just to show text link
  };

  const isOtpValid = otp.join('').length === 4;

  const advanceStep = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (currentStep === 'heading_to_restaurant') {
      onStepChange('picking_up');
    } else if (currentStep === 'picking_up') {
      if (isOtpValid) onStepChange('delivering');
    } else {
      onComplete();
    }
  };

  // ── Render Progress Bar ──

  const STEPS = ['Heading', 'Collect', 'Deliver'];
  const stepIndex =
    currentStep === 'heading_to_restaurant' ? 0 : currentStep === 'picking_up' ? 1 : 2;

  const renderStepIcon = (index: number) => {
    if (index < stepIndex) {
      return (
        <View style={[styles.stepDot, styles.stepCompleted]}>
          <Ionicons name="checkmark" size={14} color="#fff" />
        </View>
      );
    }
    if (index === stepIndex) {
      return (
        <View style={styles.currentStepWrapper}>
           <Animated.View style={[styles.stepPulse, { transform: [{ scale: pulseAnim }] }]} />
           <View style={[styles.stepDot, styles.stepCurrent]}>
             <View style={styles.stepInnerDot} />
           </View>
        </View>
      );
    }
    return <View style={[styles.stepDot, styles.stepFuture]} />;
  };

  const renderProgressBar = () => (
    <View style={styles.progressContainer}>
      <View style={styles.progressRow}>
        {STEPS.map((label, idx) => (
          <React.Fragment key={idx}>
            <View style={styles.stepColumn}>
              {renderStepIcon(idx)}
              <Text style={[styles.stepLabelText, idx <= stepIndex && styles.stepLabelActive]}>
                {label}
              </Text>
            </View>
            {idx < STEPS.length - 1 && (
              <View style={[styles.stepLine, idx < stepIndex && styles.stepLineActive]} />
            )}
          </React.Fragment>
        ))}
      </View>
    </View>
  );

  // ── Render Specific Views ──

  const renderHeadingToRestaurant = () => (
    <View style={styles.stepContent}>
      <View style={styles.taskHeaderBar}>
        <Text style={styles.taskHeaderText}>Head to Restaurant</Text>
      </View>
      
      <View style={styles.taskChips}>
        <View style={styles.chip}>
          <Ionicons name="navigate" size={14} color={BRAND.orange} />
          <Text style={styles.chipText}>{order.distanceToRestaurant} km</Text>
        </View>
        <View style={styles.chip}>
          <Ionicons name="time" size={14} color={BRAND.orange} />
          <Text style={styles.chipText}>{order.estimatedPickupTime} mins</Text>
        </View>
      </View>

      <View style={styles.restaurantCardRow}>
        <View style={styles.restaurantInfoBlock}>
           <Text style={styles.restaurantNameBig}>{order.restaurant.name}</Text>
           <Text style={styles.restaurantAddressText}>{order.restaurant.address}</Text>
        </View>
        <TouchableOpacity style={styles.iconButtonOutline} onPress={() => handleCall('1234567890')}>
           <Ionicons name="call" size={20} color={BRAND.navy} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={openAppMap} style={{ alignSelf: 'flex-start', marginVertical: 6 }}>
         <Text style={styles.linkText}>View on Map</Text>
      </TouchableOpacity>

      <View style={styles.actionRowSideBySide}>
        <TouchableOpacity
          style={styles.navigateBtn}
          onPress={() => handleNavigate(order.restaurant.coordinates.latitude, order.restaurant.coordinates.longitude, order.restaurant.name)}
        >
          <Ionicons name="navigate-outline" size={20} color="#fff" />
          <Text style={styles.navigateBtnText}>Navigate</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.fullWidthBtn} onPress={advanceStep}>
        <Text style={styles.fullWidthBtnText}>Arrived at Restaurant</Text>
      </TouchableOpacity>
    </View>
  );

  const renderPickingUp = () => (
    <ScrollView 
      style={styles.stepContentScroll}
      contentContainerStyle={styles.stepContentScrollInner}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.restaurantNameHeader}>{order.restaurant.name}</Text>
      
      {/* Items List */}
      <View style={styles.itemsBlock}>
        <Text style={styles.itemsTitle}>Order Items</Text>
        {order.items.map((item, idx) => (
          <View key={idx} style={styles.itemRow}>
             <View style={styles.itemQtyBadge}>
               <Text style={styles.itemQtyText}>{item.quantity}x</Text>
             </View>
             <View style={styles.itemDetailsCol}>
               <Text style={styles.itemNameText}>{item.name}</Text>
             </View>
          </View>
        ))}
      </View>

      {/* OTP Boxes */}
      <View style={styles.otpBlock}>
        <Text style={styles.otpHint}>Enter 4-digit pickup code shown on bill</Text>
        <View style={styles.otpRow}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={otpRefs[index]}
              style={[
                styles.otpBox,
                digit.length > 0 && styles.otpBoxFilled,
              ]}
              maxLength={1}
              keyboardType="number-pad"
              value={digit}
              onChangeText={(text) => handleOtpChange(text, index)}
              onKeyPress={(e) => handleOtpKeyPress(e, index)}
              autoFocus={index === 0}
            />
          ))}
        </View>
      </View>

      <TouchableOpacity 
         style={[styles.fullWidthBtn, !isOtpValid && styles.fullWidthBtnDisabled]} 
         disabled={!isOtpValid} 
         onPress={advanceStep}
      >
        <Text style={styles.fullWidthBtnText}>Confirm Pickup</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  const renderDelivering = () => {
    const custFirstName = order.customer.firstName.split(' ')[0];
    return (
      <View style={styles.stepContent}>
        <Text style={styles.customerNameTitle}>Deliver to {custFirstName}</Text>
        
        <View style={styles.deliveryAddressRow}>
          <Ionicons name="location-sharp" size={24} color={BRAND.green} />
          <Text style={styles.deliveryAddressText}>{order.customer.address}, {order.customer.deliveryArea}</Text>
        </View>

        <Text style={styles.estTimeText}>Est. time: {order.estimatedDeliveryTime} mins</Text>

        <View style={styles.actionRowSideBySideHalf}>
          <TouchableOpacity
            style={styles.btnBordered}
            onPress={() => handleCall(order.customer.maskedPhone || '12345')}
          >
            <Ionicons name="call-outline" size={20} color={BRAND.navy} />
            <Text style={styles.btnBorderedText}>Call Customer</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navigateBtnHalf}
            onPress={() => handleNavigate(order.customer.coordinates.latitude, order.customer.coordinates.longitude, order.customer.firstName)}
          >
            <Ionicons name="navigate-outline" size={20} color="#fff" />
            <Text style={styles.navigateBtnText}>Navigate</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.fullWidthBtn} onPress={advanceStep}>
          <Ionicons name="checkmark-circle" size={20} color="#fff" style={{ marginRight: 8 }} />
          <Text style={styles.fullWidthBtnText}>Order Delivered</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={styles.container}
      pointerEvents="box-none"
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : -100}
    >
      <Animated.View style={[styles.sheet, { height: heightAnim }]} {...panResponder.panHandlers}>
        <TouchableOpacity style={styles.handleContainer} onPress={toggleExpand} activeOpacity={0.7}>
          <View style={styles.handleBar} />
          {!isExpanded && (
            <Text style={styles.tapToExpandText}>Tap to expand order details</Text>
          )}
        </TouchableOpacity>
        
        {isExpanded && (
          <>
            {renderProgressBar()}
            <View style={styles.divider} />
            
            {currentStep === 'heading_to_restaurant' && renderHeadingToRestaurant()}
            {currentStep === 'picking_up' && renderPickingUp()}
            {currentStep === 'delivering' && renderDelivering()}
          </>
        )}

      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 90,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 120 : 100, // Definitively clears floating Tab Bar
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 20,
  },
  handleContainer: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 16,
  },
  handleBar: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#CBD5E1',
  },
  tapToExpandText: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },

  // ── Progress Bar ──
  progressContainer: {
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  stepColumn: {
    alignItems: 'center',
    width: 60,
  },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  stepCompleted: {
    backgroundColor: BRAND.green,
  },
  currentStepWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 28,
    height: 28,
  },
  stepPulse: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'rgba(232, 80, 10, 0.4)',
  },
  stepCurrent: {
    backgroundColor: BRAND.orange,
  },
  stepInnerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#fff',
  },
  stepFuture: {
    backgroundColor: '#CBD5E1',
  },
  stepLabelText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
    marginTop: 8,
  },
  stepLabelActive: {
    color: BRAND.navy,
  },
  stepLine: {
    flex: 1,
    height: 3,
    backgroundColor: '#F1F5F9',
    marginTop: 13,
    marginHorizontal: -10,
    zIndex: 1,
  },
  stepLineActive: {
    backgroundColor: BRAND.green,
  },

  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginHorizontal: -24,
    marginBottom: 16,
  },

  // ── Step Content ──
  stepContent: {
    flex: 1,
  },
  stepContentScroll: {
    flex: 1,
  },
  stepContentScrollInner: {
    paddingBottom: 20,
  },

  // Heading to rest
  taskHeaderBar: {
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  taskHeaderText: {
    fontSize: 20,
    fontWeight: '800',
    color: BRAND.navy,
  },
  taskChips: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  restaurantCardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  restaurantInfoBlock: {
    flex: 1,
    paddingRight: 10,
  },
  restaurantNameBig: {
    fontSize: 22,
    fontWeight: '800',
    color: BRAND.navy,
    marginBottom: 4,
  },
  restaurantAddressText: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
  },
  iconButtonOutline: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  linkText: {
    color: '#3B82F6',
    fontWeight: '600',
    fontSize: 14,
    marginBottom: 10,
  },
  actionRowSideBySide: {
    flexDirection: 'row',
    marginTop: 'auto',
    marginBottom: 16,
  },
  navigateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BRAND.orange,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 16,
    gap: 8,
    shadowColor: BRAND.orange,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  navigateBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#fff',
  },
  fullWidthBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: BRAND.orange,
    paddingVertical: 18,
    borderRadius: 16,
    width: '100%',
    shadowColor: BRAND.orange,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  fullWidthBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#fff',
  },
  fullWidthBtnDisabled: {
    backgroundColor: '#CBD5E1',
    shadowOpacity: 0,
    elevation: 0,
  },

  // Pick up Step
  restaurantNameHeader: {
    fontSize: 24,
    fontWeight: '800',
    color: BRAND.navy,
    marginBottom: 16,
  },
  itemsBlock: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  itemsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#94A3B8',
    marginBottom: 10,
  },
  itemsScrollView: {
    flex: 1,
  },
  itemRow: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  itemQtyBadge: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginRight: 12,
  },
  itemQtyText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#334155',
  },
  itemDetailsCol: {
    flex: 1,
  },
  itemNameText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1C1C2E',
    marginBottom: 2,
  },
  itemNotesText: {
    fontSize: 13,
    color: '#64748B',
  },
  otpBlock: {
    alignItems: 'center',
    marginBottom: 20,
  },
  otpHint: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94A3B8',
    marginBottom: 10,
  },
  otpRow: {
    flexDirection: 'row',
    gap: 12,
  },
  otpBox: {
    width: 50,
    height: 60,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '800',
    color: BRAND.navy,
    backgroundColor: '#fff',
  },
  otpBoxFilled: {
    borderColor: BRAND.orange,
    backgroundColor: '#FFF5F0',
  },

  // Delivering Step
  customerNameTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: BRAND.navy,
    marginBottom: 16,
  },
  deliveryAddressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  deliveryAddressText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    fontWeight: '600',
    color: BRAND.green,
    lineHeight: 22,
  },
  estTimeText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 'auto',
  },
  actionRowSideBySideHalf: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
  },
  btnBordered: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    gap: 8,
  },
  btnBorderedText: {
    fontSize: 15,
    fontWeight: '700',
    color: BRAND.navy,
  },
  navigateBtnHalf: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: BRAND.orange,
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
    shadowColor: BRAND.orange,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
});
