// ─── Order Details Screen ──────────────────────────────────────────────────────
// Central hub showing active order info. Action button changes per delivery step.
// ────────────────────────────────────────────────────────────────────────────────

import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Platform, Linking, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useOrderModal, DeliveryPhase } from '../../../context/OrderModalContext';
import Colors from '../../../constants/Colors';

// ─── Step Config ──────────────────────────────────────────────────────────────

const STEPS = [
  { key: 'heading_to_restaurant', label: 'Heading', icon: 'navigate' as const },
  { key: 'reached_restaurant', label: 'Reached', icon: 'location' as const },
  { key: 'picking_up', label: 'Pickup', icon: 'bag-check' as const },
  { key: 'heading_to_customer', label: 'Delivering', icon: 'bicycle' as const },
  { key: 'reached_customer', label: 'Arrived', icon: 'flag' as const },
  { key: 'completing', label: 'Complete', icon: 'checkmark-circle' as const },
];

const getStepIndex = (phase: DeliveryPhase): number => {
  const idx = STEPS.findIndex(s => s.key === phase);
  return idx >= 0 ? idx : 0;
};

// ─── Component ────────────────────────────────────────────────────────────────

const OrderDetailsScreen = () => {
  const navigation = useNavigation<any>();
  const { activeOrder, deliveryPhase, advanceDeliveryStep } = useOrderModal();

  if (!activeOrder) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <Ionicons name="receipt-outline" size={64} color="#CBD5E1" />
          <Text style={styles.emptyText}>No active order</Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const currentStepIndex = getStepIndex(deliveryPhase);
  const isPastPickup = currentStepIndex >= 3;

  // ── Navigate to external maps ──────────────────────────────────────────

  const openMaps = (lat: number, lng: number, label: string) => {
    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${lat},${lng}`,
      android: `geo:0,0?q=${lat},${lng}(${label})`,
    });
    if (url) Linking.openURL(url);
  };

  const callPhone = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  // ── Action button config ───────────────────────────────────────────────

  const getActionConfig = () => {
    switch (deliveryPhase) {
      case 'heading_to_restaurant':
        return {
          label: 'View Store Details',
          icon: 'navigate-outline' as const,
          onPress: () => navigation.navigate('StoreDetails'),
        };
      case 'reached_restaurant':
        return {
          label: 'Verify Products',
          icon: 'checkbox-outline' as const,
          onPress: () => navigation.navigate('ProductVerification'),
        };
      case 'picking_up':
        return {
          label: 'Enter Pickup OTP',
          icon: 'keypad-outline' as const,
          onPress: () => navigation.navigate('PickupOTP'),
        };
      case 'heading_to_customer':
        return {
          label: 'View Customer Details',
          icon: 'person-outline' as const,
          onPress: () => navigation.navigate('CustomerDetails'),
        };
      case 'reached_customer':
      case 'completing':
        return {
          label: 'Complete Delivery',
          icon: 'checkmark-done-outline' as const,
          onPress: () => navigation.navigate('CompleteOrder'),
        };
      default:
        return { label: 'Continue', icon: 'arrow-forward' as const, onPress: () => {} };
    }
  };

  const action = getActionConfig();
  const { restaurant, customer, items, orderTotal, paymentType, earnings } = activeOrder;

  // ── Format date ────────────────────────────────────────────────────────

  const orderDate = new Date(activeOrder.createdAt);
  const timeStr = orderDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBack}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Order Details</Text>
          <Text style={styles.headerSub}>{activeOrder.orderId}</Text>
        </View>
        <View style={styles.headerTime}>
          <Ionicons name="time-outline" size={14} color={Colors.textSecondary} />
          <Text style={styles.headerTimeText}>{timeStr}</Text>
        </View>
      </View>

      {/* Step Progress Bar */}
      <View style={styles.progressContainer}>
        {STEPS.map((step, i) => {
          const isActive = i === currentStepIndex;
          const isCompleted = i < currentStepIndex;
          return (
            <React.Fragment key={step.key}>
              <View style={styles.stepItem}>
                <View style={[
                  styles.stepCircle,
                  isCompleted && styles.stepCircleCompleted,
                  isActive && styles.stepCircleActive,
                ]}>
                  {isCompleted ? (
                    <Ionicons name="checkmark" size={14} color="#fff" />
                  ) : (
                    <Ionicons
                      name={step.icon}
                      size={14}
                      color={isActive ? '#fff' : '#94A3B8'}
                    />
                  )}
                </View>
                <Text style={[
                  styles.stepLabel,
                  isActive && styles.stepLabelActive,
                  isCompleted && styles.stepLabelCompleted,
                ]}>
                  {step.label}
                </Text>
              </View>
              {i < STEPS.length - 1 && (
                <View style={[
                  styles.stepLine,
                  isCompleted && styles.stepLineCompleted,
                ]} />
              )}
            </React.Fragment>
          );
        })}
      </View>

      <ScrollView style={styles.scrollBody} contentContainerStyle={styles.scrollContent}>

        {/* Restaurant Section */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardIconBadge}>
              <Ionicons name="restaurant" size={18} color={Colors.primary} />
            </View>
            <Text style={styles.cardTitle}>Restaurant</Text>
          </View>
          <Text style={styles.restaurantName}>{restaurant.name}</Text>
          <Text style={styles.restaurantAddress}>{restaurant.address}</Text>

          <View style={styles.chipRow}>
            <View style={styles.chip}>
              <Ionicons name="navigate-outline" size={14} color={Colors.primary} />
              <Text style={styles.chipText}>{activeOrder.distanceToRestaurant} km</Text>
            </View>
            <View style={styles.chip}>
              <Ionicons name="time-outline" size={14} color={Colors.primary} />
              <Text style={styles.chipText}>{activeOrder.estimatedPickupTime} min</Text>
            </View>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => callPhone(restaurant.phone)}
            >
              <Ionicons name="call-outline" size={18} color={Colors.primary} />
              <Text style={styles.actionButtonText}>Call</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.actionButtonFilled]}
              onPress={() => openMaps(restaurant.latitude, restaurant.longitude, restaurant.name)}
            >
              <Ionicons name="navigate" size={18} color="#fff" />
              <Text style={[styles.actionButtonText, { color: '#fff' }]}>Navigate</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Order Items */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardIconBadge}>
              <Ionicons name="fast-food" size={18} color={Colors.primary} />
            </View>
            <Text style={styles.cardTitle}>Order Items</Text>
            <View style={styles.itemCountBadge}>
              <Text style={styles.itemCountText}>{items.length}</Text>
            </View>
          </View>

          {items.map((item, i) => (
            <View key={item.itemId} style={[styles.itemRow, i === items.length - 1 && { borderBottomWidth: 0 }]}>
              <View style={styles.itemQtyBadge}>
                <Text style={styles.itemQtyText}>{item.quantity}×</Text>
              </View>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemPrice}>₹{item.price * item.quantity}</Text>
            </View>
          ))}
        </View>

        {/* Payment Section */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardIconBadge}>
              <Ionicons name="wallet" size={18} color={Colors.primary} />
            </View>
            <Text style={styles.cardTitle}>Payment</Text>
            <View style={[
              styles.paymentBadge,
              paymentType === 'COD' ? styles.paymentCOD : styles.paymentPrepaid,
            ]}>
              <Text style={[
                styles.paymentBadgeText,
                paymentType === 'COD' ? { color: Colors.danger } : { color: Colors.success },
              ]}>
                {paymentType}
              </Text>
            </View>
          </View>

          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Order Total</Text>
            <Text style={styles.paymentValue}>₹{orderTotal}</Text>
          </View>
          <View style={styles.divider} />
          <Text style={styles.earningsTitle}>Your Earnings</Text>
          <View style={styles.paymentRow}>
            <Text style={styles.earningsLabel}>Base Pay</Text>
            <Text style={styles.earningsValue}>₹{earnings.basePay}</Text>
          </View>
          <View style={styles.paymentRow}>
            <Text style={styles.earningsLabel}>Distance Pay</Text>
            <Text style={styles.earningsValue}>₹{earnings.distancePay}</Text>
          </View>
          {earnings.tip > 0 && (
            <View style={styles.paymentRow}>
              <Text style={styles.earningsLabel}>Tip</Text>
              <Text style={[styles.earningsValue, { color: Colors.success }]}>+₹{earnings.tip}</Text>
            </View>
          )}
          {earnings.surge > 0 && (
            <View style={styles.paymentRow}>
              <Text style={styles.earningsLabel}>Surge Bonus</Text>
              <Text style={[styles.earningsValue, { color: Colors.primary }]}>+₹{earnings.surge}</Text>
            </View>
          )}
          <View style={styles.divider} />
          <View style={styles.paymentRow}>
            <Text style={styles.totalLabel}>Total Earnings</Text>
            <Text style={styles.totalValue}>₹{earnings.total}</Text>
          </View>
        </View>

        {/* Customer Section (visible after pickup) */}
        {isPastPickup && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardIconBadge}>
                <Ionicons name="person" size={18} color={Colors.primary} />
              </View>
              <Text style={styles.cardTitle}>Customer</Text>
            </View>
            <Text style={styles.restaurantName}>{customer.name}</Text>
            <Text style={styles.restaurantAddress}>{customer.area}</Text>

            <View style={styles.chipRow}>
              <View style={styles.chip}>
                <Ionicons name="navigate-outline" size={14} color={Colors.primary} />
                <Text style={styles.chipText}>{activeOrder.distanceToCustomer} km</Text>
              </View>
              <View style={styles.chip}>
                <Ionicons name="time-outline" size={14} color={Colors.primary} />
                <Text style={styles.chipText}>{activeOrder.estimatedDeliveryTime} min</Text>
              </View>
            </View>

            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => callPhone(customer.phone)}
              >
                <Ionicons name="call-outline" size={18} color={Colors.primary} />
                <Text style={styles.actionButtonText}>Call</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.actionButtonFilled]}
                onPress={() => openMaps(customer.latitude, customer.longitude, customer.name)}
              >
                <Ionicons name="navigate" size={18} color="#fff" />
                <Text style={[styles.actionButtonText, { color: '#fff' }]}>Navigate</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Bottom spacer */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Action Button */}
      <View style={styles.floatingAction}>
        <TouchableOpacity style={styles.primaryButton} onPress={action.onPress} activeOpacity={0.85}>
          <Ionicons name={action.icon} size={22} color="#fff" style={{ marginRight: 10 }} />
          <Text style={styles.primaryButtonText}>{action.label}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F9' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  emptyText: { fontSize: 18, fontWeight: '600', color: '#94A3B8' },
  backBtn: { paddingHorizontal: 24, paddingVertical: 12, backgroundColor: Colors.primary, borderRadius: 12 },
  backBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: Platform.OS === 'android' ? 44 : 8, paddingBottom: 12,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E2E8F0',
  },
  headerBack: { padding: 6 },
  headerCenter: { flex: 1, marginLeft: 12 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: Colors.text },
  headerSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 1 },
  headerTime: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F1F5F9', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  headerTimeText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },

  // Progress
  progressContainer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#fff', paddingVertical: 16, paddingHorizontal: 12,
    borderBottomWidth: 1, borderBottomColor: '#E2E8F0',
  },
  stepItem: { alignItems: 'center', width: 48 },
  stepCircle: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#E2E8F0',
  },
  stepCircleActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  stepCircleCompleted: { backgroundColor: Colors.success, borderColor: Colors.success },
  stepLabel: { fontSize: 9, fontWeight: '600', color: '#94A3B8', marginTop: 4, textAlign: 'center' },
  stepLabelActive: { color: Colors.primary, fontWeight: '800' },
  stepLabelCompleted: { color: Colors.success },
  stepLine: { flex: 1, height: 2, backgroundColor: '#E2E8F0', marginHorizontal: 2, marginBottom: 16 },
  stepLineCompleted: { backgroundColor: Colors.success },

  // Scroll
  scrollBody: { flex: 1 },
  scrollContent: { padding: 16, gap: 14 },

  // Card
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 18,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  cardIconBadge: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: `${Colors.primary}15`, justifyContent: 'center', alignItems: 'center',
    marginRight: 10,
  },
  cardTitle: { fontSize: 16, fontWeight: '800', color: Colors.text, flex: 1 },

  // Restaurant / Customer
  restaurantName: { fontSize: 17, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  restaurantAddress: { fontSize: 13, color: Colors.textSecondary, lineHeight: 19 },
  chipRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: `${Colors.primary}12`, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
  },
  chipText: { fontSize: 13, fontWeight: '700', color: Colors.primary },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  actionButton: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    paddingVertical: 12, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.primary,
  },
  actionButtonFilled: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  actionButtonText: { fontSize: 14, fontWeight: '700', color: Colors.primary },

  // Items
  itemCountBadge: { backgroundColor: Colors.primary, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  itemCountText: { fontSize: 12, fontWeight: '800', color: '#fff' },
  itemRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  itemQtyBadge: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: `${Colors.primary}15`, justifyContent: 'center', alignItems: 'center',
    marginRight: 12,
  },
  itemQtyText: { fontSize: 13, fontWeight: '800', color: Colors.primary },
  itemName: { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.text },
  itemPrice: { fontSize: 14, fontWeight: '700', color: Colors.text },

  // Payment
  paymentBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  paymentCOD: { backgroundColor: '#FEE2E2' },
  paymentPrepaid: { backgroundColor: '#DCFCE7' },
  paymentBadgeText: { fontSize: 12, fontWeight: '800' },
  paymentRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  paymentLabel: { fontSize: 14, fontWeight: '600', color: Colors.text },
  paymentValue: { fontSize: 16, fontWeight: '800', color: Colors.text },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 10 },
  earningsTitle: { fontSize: 13, fontWeight: '700', color: Colors.textSecondary, marginBottom: 6 },
  earningsLabel: { fontSize: 13, color: Colors.textSecondary },
  earningsValue: { fontSize: 14, fontWeight: '700', color: Colors.text },
  totalLabel: { fontSize: 15, fontWeight: '800', color: Colors.text },
  totalValue: { fontSize: 18, fontWeight: '800', color: Colors.primary },

  // Floating action
  floatingAction: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff', padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 30 : 16,
    borderTopWidth: 1, borderTopColor: '#E2E8F0',
  },
  primaryButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.primary, paddingVertical: 16, borderRadius: 14,
  },
  primaryButtonText: { fontSize: 16, fontWeight: '800', color: '#fff' },
});

export default OrderDetailsScreen;
