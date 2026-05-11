// ─── Complete Order Screen ─────────────────────────────────────────────────────
// Final delivery confirmation. Prepaid: tap confirm. COD: QR payment flow.
// ────────────────────────────────────────────────────────────────────────────────

import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  Platform, Animated, Easing,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useOrderModal } from '../../../context/OrderModalContext';
import { MOCK_QR_PAYMENT } from '../../../api/mockData';
import Colors from '../../../constants/Colors';

const CompleteOrderScreen = () => {
  const navigation = useNavigation<any>();
  const { activeOrder, completeOrder, deliveryPhase, advanceDeliveryStep } = useOrderModal();

  const [paymentVerified, setPaymentVerified] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  // Pulsing animation for "waiting for payment"
  const pulseAnim = useRef(new Animated.Value(1)).current;
  // Checkmark animation for prepaid
  const checkScale = useRef(new Animated.Value(0)).current;
  const checkOpacity = useRef(new Animated.Value(0)).current;

  if (!activeOrder) {
    navigation.goBack();
    return null;
  }

  const isCOD = activeOrder.paymentType === 'COD';

  // ── Prepaid: animate checkmark on mount ────────────────────────────────

  useEffect(() => {
    if (!isCOD) {
      Animated.parallel([
        Animated.spring(checkScale, {
          toValue: 1,
          friction: 4,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(checkOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isCOD]);

  // ── COD: pulse animation + auto-verify after 3s ────────────────────────

  useEffect(() => {
    if (!isCOD) return;

    // Pulse loop
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();

    // Auto-verify after 3 seconds (mock)
    const timer = setTimeout(() => {
      pulse.stop();
      pulseAnim.setValue(1);
      setPaymentVerified(true);
    }, 3000);

    return () => {
      clearTimeout(timer);
      pulse.stop();
    };
  }, [isCOD]);

  // ── Complete ───────────────────────────────────────────────────────────

  const handleComplete = async () => {
    setIsCompleting(true);

    // Advance to completing phase if not already
    if (deliveryPhase === 'reached_customer') {
      advanceDeliveryStep(); // reached_customer → completing
    }

    await completeOrder();
    navigation.navigate('OrderCompleteSuccess');
  };

  const canComplete = isCOD ? paymentVerified : true;
  const { earnings } = activeOrder;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBack}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Complete Delivery</Text>
        <View style={{ width: 34 }} />
      </View>

      <View style={styles.body}>
        {/* Prepaid Flow */}
        {!isCOD && (
          <View style={styles.centerSection}>
            <Animated.View style={[styles.bigCheckCircle, {
              opacity: checkOpacity,
              transform: [{ scale: checkScale }],
            }]}>
              <Ionicons name="checkmark" size={56} color="#fff" />
            </Animated.View>
            <Text style={styles.confirmTitle}>Order Delivered</Text>
            <Text style={styles.confirmSubtitle}>
              Payment was collected online.{'\n'}Confirm delivery to complete.
            </Text>
          </View>
        )}

        {/* COD Flow */}
        {isCOD && !paymentVerified && (
          <View style={styles.centerSection}>
            <Animated.View style={[styles.qrContainer, { transform: [{ scale: pulseAnim }] }]}>
              <View style={styles.qrBox}>
                {/* QR Code Placeholder — in production render actual QR image */}
                <View style={styles.qrGrid}>
                  {Array.from({ length: 9 }).map((_, i) => (
                    <View key={i} style={[
                      styles.qrCell,
                      (i % 3 !== 1 || i === 4) && { backgroundColor: Colors.text },
                    ]} />
                  ))}
                </View>
                <View style={styles.qrAmountBadge}>
                  <Text style={styles.qrAmountText}>₹{activeOrder.orderTotal}</Text>
                </View>
              </View>
            </Animated.View>
            <Text style={styles.confirmTitle}>Collect Payment</Text>
            <Text style={styles.confirmSubtitle}>
              Show this QR code to the customer{'\n'}to collect ₹{activeOrder.orderTotal} payment
            </Text>
            <View style={styles.waitingRow}>
              <View style={styles.waitingDot} />
              <Text style={styles.waitingText}>Waiting for payment...</Text>
            </View>
          </View>
        )}

        {/* COD Payment Verified */}
        {isCOD && paymentVerified && (
          <View style={styles.centerSection}>
            <View style={styles.bigCheckCircle}>
              <Ionicons name="checkmark" size={56} color="#fff" />
            </View>
            <Text style={styles.confirmTitle}>Payment Received!</Text>
            <Text style={styles.confirmSubtitle}>
              ₹{activeOrder.orderTotal} collected successfully.{'\n'}Confirm delivery to complete.
            </Text>
          </View>
        )}

        {/* Earnings Breakdown */}
        <View style={styles.earningsCard}>
          <Text style={styles.earningsCardTitle}>Your Earnings</Text>
          <View style={styles.earningsRow}>
            <Text style={styles.earningsLabel}>Base Pay</Text>
            <Text style={styles.earningsValue}>₹{earnings.basePay}</Text>
          </View>
          <View style={styles.earningsRow}>
            <Text style={styles.earningsLabel}>Distance Pay</Text>
            <Text style={styles.earningsValue}>₹{earnings.distancePay}</Text>
          </View>
          {earnings.tip > 0 && (
            <View style={styles.earningsRow}>
              <Text style={styles.earningsLabel}>Tip</Text>
              <Text style={[styles.earningsValue, { color: Colors.success }]}>+₹{earnings.tip}</Text>
            </View>
          )}
          {earnings.surge > 0 && (
            <View style={styles.earningsRow}>
              <Text style={styles.earningsLabel}>Surge</Text>
              <Text style={[styles.earningsValue, { color: Colors.primary }]}>+₹{earnings.surge}</Text>
            </View>
          )}
          <View style={styles.earningsDivider} />
          <View style={styles.earningsRow}>
            <Text style={styles.earningsTotalLabel}>Total</Text>
            <Text style={styles.earningsTotalValue}>₹{earnings.total}</Text>
          </View>
        </View>
      </View>

      {/* Complete Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.completeButton, !canComplete && styles.completeButtonDisabled]}
          onPress={handleComplete}
          disabled={!canComplete || isCompleting}
          activeOpacity={0.85}
        >
          {isCompleting ? (
            <Text style={styles.completeButtonText}>Completing...</Text>
          ) : (
            <>
              <Ionicons name="checkmark-done" size={22} color="#fff" style={{ marginRight: 10 }} />
              <Text style={styles.completeButtonText}>Complete Delivery</Text>
            </>
          )}
        </TouchableOpacity>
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

  body: { flex: 1, padding: 24 },

  // Center section
  centerSection: { alignItems: 'center', marginBottom: 30 },
  bigCheckCircle: {
    width: 110, height: 110, borderRadius: 55,
    backgroundColor: Colors.success, justifyContent: 'center', alignItems: 'center',
    marginBottom: 24, marginTop: 20,
    shadowColor: Colors.success, shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3, shadowRadius: 20, elevation: 10,
  },
  confirmTitle: { fontSize: 24, fontWeight: '800', color: Colors.text, marginBottom: 10 },
  confirmSubtitle: { fontSize: 15, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },

  // QR
  qrContainer: { marginTop: 20, marginBottom: 24 },
  qrBox: {
    width: 180, height: 180, backgroundColor: '#F8FAFC',
    borderRadius: 20, justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#E2E8F0',
    padding: 20,
  },
  qrGrid: {
    width: 100, height: 100,
    flexDirection: 'row', flexWrap: 'wrap', gap: 6,
  },
  qrCell: {
    width: 28, height: 28, borderRadius: 4,
    backgroundColor: '#E2E8F0',
  },
  qrAmountBadge: {
    position: 'absolute', bottom: -12,
    backgroundColor: Colors.primary, paddingHorizontal: 16, paddingVertical: 6,
    borderRadius: 20,
  },
  qrAmountText: { fontSize: 16, fontWeight: '800', color: '#fff' },

  // Waiting
  waitingRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 20,
    backgroundColor: '#FFF7ED', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20,
  },
  waitingDot: {
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  waitingText: { fontSize: 14, fontWeight: '600', color: Colors.primary },

  // Earnings
  earningsCard: {
    backgroundColor: '#F8FAFC', borderRadius: 16, padding: 20,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  earningsCardTitle: { fontSize: 16, fontWeight: '800', color: Colors.text, marginBottom: 14 },
  earningsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  earningsLabel: { fontSize: 14, color: Colors.textSecondary },
  earningsValue: { fontSize: 14, fontWeight: '700', color: Colors.text },
  earningsDivider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 10 },
  earningsTotalLabel: { fontSize: 16, fontWeight: '800', color: Colors.text },
  earningsTotalValue: { fontSize: 20, fontWeight: '800', color: Colors.primary },

  // Bottom
  bottomBar: {
    backgroundColor: '#fff', padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 30 : 16,
    borderTopWidth: 1, borderTopColor: '#E2E8F0',
  },
  completeButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.success, paddingVertical: 17, borderRadius: 14,
  },
  completeButtonDisabled: { backgroundColor: '#94A3B8' },
  completeButtonText: { fontSize: 16, fontWeight: '800', color: '#fff' },
});

export default CompleteOrderScreen;
