// ─── Store Details Screen ──────────────────────────────────────────────────────
// Shown when heading to restaurant. Map + restaurant details + navigate/call.
// ────────────────────────────────────────────────────────────────────────────────

import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  Platform, Linking, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useOrderModal } from '../../../context/OrderModalContext';
import { useLiveTracking } from '../../../context/LiveTrackingContext';
import Colors from '../../../constants/Colors';

const { width } = Dimensions.get('window');
const MAP_HEIGHT = Dimensions.get('window').height * 0.4;

const StoreDetailsScreen = () => {
  const navigation = useNavigation<any>();
  const { activeOrder, advanceDeliveryStep } = useOrderModal();
  const { partnerLocation } = useLiveTracking();

  if (!activeOrder) {
    navigation.goBack();
    return null;
  }

  const { restaurant } = activeOrder;

  const openMaps = () => {
    const url = Platform.select({
      ios: `maps:0,0?q=${restaurant.name}@${restaurant.latitude},${restaurant.longitude}`,
      android: `geo:0,0?q=${restaurant.latitude},${restaurant.longitude}(${restaurant.name})`,
    });
    if (url) Linking.openURL(url);
  };

  const callRestaurant = () => {
    Linking.openURL(`tel:${restaurant.phone}`);
  };

  const handleReached = () => {
    advanceDeliveryStep(); // heading_to_restaurant → reached_restaurant
    navigation.navigate('ProductVerification');
  };

  const mapRegion = {
    latitude: restaurant.latitude,
    longitude: restaurant.longitude,
    latitudeDelta: 0.015,
    longitudeDelta: 0.015,
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Back button overlay on map */}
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
          {/* Restaurant Marker */}
          <Marker
            coordinate={{ latitude: restaurant.latitude, longitude: restaurant.longitude }}
            title={restaurant.name}
          >
            <View style={styles.markerContainer}>
              <View style={styles.markerBubble}>
                <Ionicons name="restaurant" size={18} color="#fff" />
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
      <View style={styles.detailsCard}>
        <View style={styles.handleBar} />

        {/* Restaurant Header */}
        <View style={styles.restaurantHeader}>
          <View style={styles.restaurantIcon}>
            <Ionicons name="restaurant" size={22} color={Colors.primary} />
          </View>
          <View style={styles.restaurantInfo}>
            <Text style={styles.restaurantName}>{restaurant.name}</Text>
            <Text style={styles.restaurantAddress} numberOfLines={2}>{restaurant.address}</Text>
          </View>
        </View>

        {/* Distance & ETA */}
        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <Ionicons name="navigate-outline" size={20} color={Colors.primary} />
            <Text style={styles.metricValue}>{activeOrder.distanceToRestaurant} km</Text>
            <Text style={styles.metricLabel}>Distance</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricCard}>
            <Ionicons name="time-outline" size={20} color={Colors.primary} />
            <Text style={styles.metricValue}>{activeOrder.estimatedPickupTime} min</Text>
            <Text style={styles.metricLabel}>ETA</Text>
          </View>
        </View>

        {/* Action Buttons Row */}
        <View style={styles.buttonsRow}>
          <TouchableOpacity style={styles.callButton} onPress={callRestaurant} activeOpacity={0.8}>
            <Ionicons name="call" size={20} color={Colors.primary} />
            <Text style={styles.callButtonText}>Call</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navigateButton} onPress={openMaps} activeOpacity={0.8}>
            <Ionicons name="navigate" size={20} color="#fff" />
            <Text style={styles.navigateButtonText}>Navigate</Text>
          </TouchableOpacity>
        </View>

        {/* Primary Action */}
        <TouchableOpacity style={styles.reachedButton} onPress={handleReached} activeOpacity={0.85}>
          <Ionicons name="flag" size={22} color="#fff" style={{ marginRight: 10 }} />
          <Text style={styles.reachedButtonText}>I've Reached the Restaurant</Text>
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
    backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2, shadowRadius: 4, elevation: 5,
  },
  markerArrow: {
    width: 0, height: 0,
    borderLeftWidth: 8, borderRightWidth: 8, borderTopWidth: 10,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
    borderTopColor: Colors.primary, marginTop: -2,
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
    marginTop: -20, padding: 20, paddingTop: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06, shadowRadius: 12, elevation: 8,
  },
  handleBar: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: '#E2E8F0', alignSelf: 'center', marginBottom: 16,
  },

  // Restaurant header
  restaurantHeader: { flexDirection: 'row', marginBottom: 18 },
  restaurantIcon: {
    width: 50, height: 50, borderRadius: 14,
    backgroundColor: `${Colors.primary}12`, justifyContent: 'center', alignItems: 'center',
    marginRight: 14,
  },
  restaurantInfo: { flex: 1 },
  restaurantName: { fontSize: 18, fontWeight: '800', color: Colors.text, marginBottom: 4 },
  restaurantAddress: { fontSize: 13, color: Colors.textSecondary, lineHeight: 18 },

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

  // Buttons row
  buttonsRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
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

  // Primary action
  reachedButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.primary, paddingVertical: 17, borderRadius: 14,
  },
  reachedButtonText: { fontSize: 16, fontWeight: '800', color: '#fff' },
});

export default StoreDetailsScreen;
