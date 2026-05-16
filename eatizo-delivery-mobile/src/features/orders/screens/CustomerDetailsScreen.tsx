// ─── Customer Details Screen ───────────────────────────────────────────────────
// Shown when heading to customer. Map + customer info + navigate/call.
// ────────────────────────────────────────────────────────────────────────────────

import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  ScrollView, Platform, Linking, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useOrderModal } from '../../../context/OrderModalContext';
import { useLiveTracking } from '../../../context/LiveTrackingContext';
import Colors from '../../../constants/Colors';

const MAP_HEIGHT = Dimensions.get('window').height * 0.4;

const CustomerDetailsScreen = () => {
  const navigation = useNavigation<any>();
  const { activeOrder, advanceDeliveryStep } = useOrderModal();
  const { partnerLocation } = useLiveTracking();

  if (!activeOrder) {
    navigation.goBack();
    return null;
  }

  const { customer, items, orderTotal, paymentType } = activeOrder;

  const openMaps = () => {
    const url = Platform.select({
      ios: `maps:0,0?q=${customer.name}@${customer.latitude},${customer.longitude}`,
      android: `geo:0,0?q=${customer.latitude},${customer.longitude}(${customer.name})`,
    });
    if (url) Linking.openURL(url);
  };

  const callCustomer = () => {
    Linking.openURL(`tel:${customer.phone}`);
  };

  const handleReached = () => {
    advanceDeliveryStep(); // heading_to_customer → reached_customer
    navigation.navigate('CompleteOrder');
  };

  const mapRegion = {
    latitude: customer.latitude,
    longitude: customer.longitude,
    latitudeDelta: 0.015,
    longitudeDelta: 0.015,
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Map Back Button */}
      <TouchableOpacity
        style={styles.mapBackBtn}
        onPress={() => navigation.goBack()}
        activeOpacity={0.8}
      >
        <Ionicons name="arrow-back" size={22} color={Colors.text} />
      </TouchableOpacity>

      {/* Map */}
      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          initialRegion={mapRegion}
          provider={PROVIDER_GOOGLE}
          showsUserLocation
          showsMyLocationButton={false}
        >
          {/* Customer Marker */}
          <Marker
            coordinate={{ latitude: customer.latitude, longitude: customer.longitude }}
            title={customer.name}
          >
            <View style={styles.markerContainer}>
              <View style={styles.markerBubble}>
                <Ionicons name="person" size={18} color="#fff" />
              </View>
              <View style={styles.markerArrow} />
            </View>
          </Marker>

          {/* Partner Marker */}
          {partnerLocation && (
            <Marker coordinate={partnerLocation} title="You">
              <View style={styles.partnerMarker}>
                <Ionicons name="bicycle" size={20} color="#fff" />
              </View>
            </Marker>
          )}
        </MapView>
      </View>

      {/* Details Card */}
      <ScrollView style={styles.detailsCard} contentContainerStyle={styles.detailsContent}>
        <View style={styles.handleBar} />

        {/* Customer Header */}
        <View style={styles.customerHeader}>
          <View style={styles.customerAvatar}>
            <Ionicons name="person" size={26} color={Colors.primary} />
          </View>
          <View style={styles.customerInfo}>
            <Text style={styles.customerName}>{customer.name}</Text>
            <Text style={styles.customerAddress} numberOfLines={2}>{customer.address}</Text>
          </View>
        </View>

        {/* Distance & ETA */}
        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <Ionicons name="navigate-outline" size={20} color={Colors.primary} />
            <Text style={styles.metricValue}>{activeOrder.distanceToCustomer} km</Text>
            <Text style={styles.metricLabel}>Distance</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricCard}>
            <Ionicons name="time-outline" size={20} color={Colors.primary} />
            <Text style={styles.metricValue}>{activeOrder.estimatedDeliveryTime} min</Text>
            <Text style={styles.metricLabel}>ETA</Text>
          </View>
        </View>

        {/* Call & Navigate */}
        <View style={styles.buttonsRow}>
          <TouchableOpacity style={styles.callButton} onPress={callCustomer} activeOpacity={0.8}>
            <Ionicons name="call" size={20} color={Colors.primary} />
            <Text style={styles.callButtonText}>Call</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navigateButton} onPress={openMaps} activeOpacity={0.8}>
            <Ionicons name="navigate" size={20} color="#fff" />
            <Text style={styles.navigateButtonText}>Navigate</Text>
          </TouchableOpacity>
        </View>

        {/* Order Summary */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Text style={styles.summaryTitle}>Order Summary</Text>
            <View style={[
              styles.paymentBadge,
              paymentType === 'COD' ? styles.badgeCOD : styles.badgePrepaid,
            ]}>
              <Text style={[
                styles.paymentBadgeText,
                paymentType === 'COD' ? { color: Colors.danger } : { color: Colors.success },
              ]}>{paymentType}</Text>
            </View>
          </View>

          {items.map(item => (
            <View key={item.itemId} style={styles.summaryRow}>
              <View style={styles.summaryQty}>
                <Text style={styles.summaryQtyText}>{item.quantity}×</Text>
              </View>
              <Text style={styles.summaryItemName}>{item.name}</Text>
              <Text style={styles.summaryItemPrice}>₹{item.price * item.quantity}</Text>
            </View>
          ))}

          <View style={styles.summaryDivider} />
          <View style={styles.summaryTotalRow}>
            <Text style={styles.summaryTotalLabel}>Total</Text>
            <Text style={styles.summaryTotalValue}>₹{orderTotal}</Text>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Reached Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.reachedButton} onPress={handleReached} activeOpacity={0.85}>
          <Ionicons name="flag" size={22} color="#fff" style={{ marginRight: 10 }} />
          <Text style={styles.reachedButtonText}>I've Reached the Customer</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F9' },

  // Map
  mapContainer: { height: MAP_HEIGHT, width: '100%' },
  map: { ...StyleSheet.absoluteFillObject },
  mapBackBtn: {
    position: 'absolute', top: Platform.OS === 'android' ? 44 : 8, left: 16,
    zIndex: 10, width: 42, height: 42, borderRadius: 21,
    backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 8, elevation: 5,
  },

  // Markers
  markerContainer: { alignItems: 'center' },
  markerBubble: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.success, justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2, shadowRadius: 4, elevation: 5,
  },
  markerArrow: {
    width: 0, height: 0,
    borderLeftWidth: 8, borderRightWidth: 8, borderTopWidth: 10,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
    borderTopColor: Colors.success, marginTop: -2,
  },
  partnerMarker: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#3B82F6', justifyContent: 'center', alignItems: 'center',
    borderWidth: 3, borderColor: '#fff',
  },

  // Details Card
  detailsCard: {
    flex: 1, backgroundColor: '#fff',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    marginTop: -20,
    shadowColor: '#000', shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06, shadowRadius: 12, elevation: 8,
  },
  detailsContent: { padding: 20, paddingTop: 12 },
  handleBar: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: '#E2E8F0', alignSelf: 'center', marginBottom: 16,
  },

  // Customer header
  customerHeader: { flexDirection: 'row', marginBottom: 18 },
  customerAvatar: {
    width: 50, height: 50, borderRadius: 25,
    backgroundColor: `${Colors.primary}12`, justifyContent: 'center', alignItems: 'center',
    marginRight: 14,
  },
  customerInfo: { flex: 1 },
  customerName: { fontSize: 18, fontWeight: '800', color: Colors.text, marginBottom: 4 },
  customerAddress: { fontSize: 13, color: Colors.textSecondary, lineHeight: 18 },

  // Metrics
  metricsRow: {
    flexDirection: 'row', backgroundColor: '#F8FAFC',
    borderRadius: 14, padding: 16, marginBottom: 18,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  metricCard: { flex: 1, alignItems: 'center', gap: 4 },
  metricDivider: { width: 1, backgroundColor: '#E2E8F0' },
  metricValue: { fontSize: 20, fontWeight: '800', color: Colors.text },
  metricLabel: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },

  // Buttons
  buttonsRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  callButton: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 14, borderRadius: 12,
    borderWidth: 1.5, borderColor: Colors.primary,
  },
  callButtonText: { fontSize: 15, fontWeight: '700', color: Colors.primary },
  navigateButton: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 14, borderRadius: 12, backgroundColor: '#3B82F6',
  },
  navigateButtonText: { fontSize: 15, fontWeight: '700', color: '#fff' },

  // Summary
  summaryCard: {
    backgroundColor: '#F8FAFC', borderRadius: 14, padding: 18,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  summaryHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 14,
  },
  summaryTitle: { fontSize: 15, fontWeight: '800', color: Colors.text },
  paymentBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeCOD: { backgroundColor: '#FEE2E2' },
  badgePrepaid: { backgroundColor: '#DCFCE7' },
  paymentBadgeText: { fontSize: 12, fontWeight: '800' },
  summaryRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  summaryQty: {
    width: 28, height: 28, borderRadius: 7,
    backgroundColor: `${Colors.primary}15`, justifyContent: 'center', alignItems: 'center',
    marginRight: 10,
  },
  summaryQtyText: { fontSize: 12, fontWeight: '800', color: Colors.primary },
  summaryItemName: { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.text },
  summaryItemPrice: { fontSize: 14, fontWeight: '700', color: Colors.textSecondary },
  summaryDivider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 10 },
  summaryTotalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryTotalLabel: { fontSize: 15, fontWeight: '800', color: Colors.text },
  summaryTotalValue: { fontSize: 17, fontWeight: '800', color: Colors.primary },

  // Bottom
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff', padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 30 : 16,
    borderTopWidth: 1, borderTopColor: '#E2E8F0',
  },
  reachedButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.primary, paddingVertical: 17, borderRadius: 14,
  },
  reachedButtonText: { fontSize: 16, fontWeight: '800', color: '#fff' },
});

export default CustomerDetailsScreen;
