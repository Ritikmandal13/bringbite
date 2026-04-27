// ─── Pickup OTP Screen ─────────────────────────────────────────────────────────
// 4-digit OTP verification from restaurant staff before pickup.
// ────────────────────────────────────────────────────────────────────────────────

import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  TextInput, Platform, Animated, Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useOrderModal } from '../../../context/OrderModalContext';
import Colors from '../../../constants/Colors';

const MOCK_VALID_OTP = '1234';
const OTP_LENGTH = 4;

const PickupOTPScreen = () => {
  const navigation = useNavigation<any>();
  const { activeOrder, advanceDeliveryStep } = useOrderModal();

  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);

  const inputRefs = useRef<(TextInput | null)[]>([]);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(0)).current;
  const successOpacity = useRef(new Animated.Value(0)).current;

  if (!activeOrder) {
    navigation.goBack();
    return null;
  }

  const isComplete = otp.every(d => d !== '');

  // ── OTP Input Handling ─────────────────────────────────────────────────

  const handleChange = (text: string, index: number) => {
    if (text.length > 1) text = text[text.length - 1]; // Take last char on paste

    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);
    setError(false);

    // Auto-advance to next input
    if (text && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
      const newOtp = [...otp];
      newOtp[index - 1] = '';
      setOtp(newOtp);
    }
  };

  // ── Shake Animation ────────────────────────────────────────────────────

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 15, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -15, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 5, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  // ── Success Animation ──────────────────────────────────────────────────

  const triggerSuccess = () => {
    setSuccess(true);
    Animated.parallel([
      Animated.spring(successScale, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(successOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // ── Verify OTP ─────────────────────────────────────────────────────────

  const handleVerify = async () => {
    if (!isComplete) return;
    Keyboard.dismiss();
    setIsVerifying(true);

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const enteredOtp = otp.join('');

    if (enteredOtp === MOCK_VALID_OTP) {
      triggerSuccess();

      // Wait for animation then navigate
      setTimeout(() => {
        advanceDeliveryStep(); // picking_up → heading_to_customer
        navigation.navigate('CustomerDetails');
      }, 1200);
    } else {
      setError(true);
      triggerShake();
      setIsVerifying(false);
    }
  };

  const { items } = activeOrder;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBack}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pickup OTP</Text>
        <View style={{ width: 34 }} />
      </View>

      <View style={styles.body}>
        {/* Success overlay */}
        {success && (
          <Animated.View style={[styles.successOverlay, {
            opacity: successOpacity,
            transform: [{ scale: successScale }],
          }]}>
            <View style={styles.successCircle}>
              <Ionicons name="checkmark" size={48} color="#fff" />
            </View>
            <Text style={styles.successText}>OTP Verified!</Text>
            <Text style={styles.successSubtext}>Proceeding to delivery...</Text>
          </Animated.View>
        )}

        {!success && (
          <>
            {/* Instruction */}
            <View style={styles.instructionSection}>
              <View style={styles.otpIconCircle}>
                <Ionicons name="keypad-outline" size={32} color={Colors.primary} />
              </View>
              <Text style={styles.instructionTitle}>Enter Pickup OTP</Text>
              <Text style={styles.instructionText}>
                Ask the restaurant staff for the{'\n'}4-digit pickup verification code
              </Text>
            </View>

            {/* OTP Inputs */}
            <Animated.View style={[styles.otpRow, { transform: [{ translateX: shakeAnim }] }]}>
              {Array.from({ length: OTP_LENGTH }).map((_, i) => (
                <TextInput
                  key={i}
                  ref={ref => { inputRefs.current[i] = ref; }}
                  style={[
                    styles.otpBox,
                    otp[i] ? styles.otpBoxFilled : {},
                    error ? styles.otpBoxError : {},
                  ]}
                  value={otp[i]}
                  onChangeText={text => handleChange(text, i)}
                  onKeyPress={e => handleKeyPress(e, i)}
                  keyboardType="number-pad"
                  maxLength={1}
                  autoFocus={i === 0}
                  selectTextOnFocus
                />
              ))}
            </Animated.View>

            {error && (
              <View style={styles.errorRow}>
                <Ionicons name="alert-circle" size={16} color={Colors.danger} />
                <Text style={styles.errorText}>Invalid OTP. Please try again.</Text>
              </View>
            )}

            {/* Verify Button */}
            <TouchableOpacity
              style={[styles.verifyButton, !isComplete && styles.verifyButtonDisabled]}
              onPress={handleVerify}
              disabled={!isComplete || isVerifying}
              activeOpacity={0.85}
            >
              {isVerifying ? (
                <Text style={styles.verifyButtonText}>Verifying...</Text>
              ) : (
                <>
                  <Ionicons name="shield-checkmark" size={22} color="#fff" style={{ marginRight: 10 }} />
                  <Text style={styles.verifyButtonText}>Confirm Pickup</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Order Items Summary */}
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Order Summary</Text>
              {items.map(item => (
                <View key={item.itemId} style={styles.summaryRow}>
                  <View style={styles.summaryQty}>
                    <Text style={styles.summaryQtyText}>{item.quantity}×</Text>
                  </View>
                  <Text style={styles.summaryItemName}>{item.name}</Text>
                  <Text style={styles.summaryItemPrice}>₹{item.price * item.quantity}</Text>
                </View>
              ))}
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: Platform.OS === 'android' ? 44 : 8, paddingBottom: 12,
    borderBottomWidth: 1, borderBottomColor: '#E2E8F0',
  },
  headerBack: { padding: 6 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: Colors.text },

  body: { flex: 1, padding: 24, alignItems: 'center' },

  // Instructions
  instructionSection: { alignItems: 'center', marginTop: 20, marginBottom: 32 },
  otpIconCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: `${Colors.primary}12`, justifyContent: 'center', alignItems: 'center',
    marginBottom: 20,
  },
  instructionTitle: { fontSize: 22, fontWeight: '800', color: Colors.text, marginBottom: 10 },
  instructionText: { fontSize: 15, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },

  // OTP Boxes
  otpRow: { flexDirection: 'row', gap: 14, marginBottom: 20 },
  otpBox: {
    width: 60, height: 68, borderRadius: 14,
    borderWidth: 2, borderColor: '#E2E8F0',
    fontSize: 28, fontWeight: '800', color: Colors.text,
    textAlign: 'center', backgroundColor: '#F8FAFC',
  },
  otpBoxFilled: { borderColor: Colors.primary, backgroundColor: `${Colors.primary}08` },
  otpBoxError: { borderColor: Colors.danger, backgroundColor: '#FEF2F2' },

  // Error
  errorRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginBottom: 20,
  },
  errorText: { fontSize: 14, fontWeight: '600', color: Colors.danger },

  // Verify
  verifyButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.primary, paddingVertical: 17, paddingHorizontal: 40,
    borderRadius: 14, width: '100%', marginBottom: 30,
  },
  verifyButtonDisabled: { backgroundColor: '#94A3B8' },
  verifyButtonText: { fontSize: 16, fontWeight: '800', color: '#fff' },

  // Summary
  summaryCard: {
    width: '100%', backgroundColor: '#F8FAFC',
    borderRadius: 14, padding: 18,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  summaryTitle: { fontSize: 15, fontWeight: '800', color: Colors.text, marginBottom: 12 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  summaryQty: {
    width: 28, height: 28, borderRadius: 7,
    backgroundColor: `${Colors.primary}15`, justifyContent: 'center', alignItems: 'center',
    marginRight: 10,
  },
  summaryQtyText: { fontSize: 12, fontWeight: '800', color: Colors.primary },
  summaryItemName: { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.text },
  summaryItemPrice: { fontSize: 14, fontWeight: '700', color: Colors.textSecondary },

  // Success
  successOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  successCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: Colors.success, justifyContent: 'center', alignItems: 'center',
    marginBottom: 24,
    shadowColor: Colors.success, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3, shadowRadius: 16, elevation: 10,
  },
  successText: { fontSize: 24, fontWeight: '800', color: Colors.text, marginBottom: 8 },
  successSubtext: { fontSize: 15, color: Colors.textSecondary },
});

export default PickupOTPScreen;
