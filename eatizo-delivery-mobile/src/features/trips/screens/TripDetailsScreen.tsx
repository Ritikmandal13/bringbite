// ─── Trip Details Screen ───────────────────────────────────────────────────────
// Timeline view of a single trip with stops, earnings, distance, and map.
// ────────────────────────────────────────────────────────────────────────────────

import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Platform, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import Colors from '../../../constants/Colors';
import { MOCK_TRIP_DETAIL } from '../../../api/mockData';

const MAP_HEIGHT = 200;

const TripDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  // In production: fetch trip by (route.params as any)?.tripId
  const trip = MOCK_TRIP_DETAIL.data;

  const formatTimeStr = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDuration = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m} min`;
  };

  // Polyline coordinates from stops
  const routeCoords = trip.stops.map(s => ({
    latitude: s.latitude,
    longitude: s.longitude,
  }));

  // Map region fitting all stops
  const latitudes = trip.stops.map(s => s.latitude);
  const longitudes = trip.stops.map(s => s.longitude);
  const centerLat = (Math.min(...latitudes) + Math.max(...latitudes)) / 2;
  const centerLng = (Math.min(...longitudes) + Math.max(...longitudes)) / 2;
  const deltaLat = Math.max(Math.abs(Math.max(...latitudes) - Math.min(...latitudes)) * 1.8, 0.015);
  const deltaLng = Math.max(Math.abs(Math.max(...longitudes) - Math.min(...longitudes)) * 1.8, 0.015);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBack}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Trip Details</Text>
          <Text style={styles.headerSub}>{trip.tripId}</Text>
        </View>
        <View style={[
          styles.statusBadge,
          trip.status === 'COMPLETED' ? styles.statusCompleted : styles.statusCancelled,
        ]}>
          <Text style={[
            styles.statusText,
            trip.status === 'COMPLETED' ? { color: Colors.success } : { color: Colors.danger },
          ]}>{trip.status}</Text>
        </View>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>

        {/* Map */}
        <View style={styles.mapCard}>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: centerLat,
              longitude: centerLng,
              latitudeDelta: deltaLat,
              longitudeDelta: deltaLng,
            }}
            provider={PROVIDER_GOOGLE}
            scrollEnabled={false}
            zoomEnabled={false}
            pitchEnabled={false}
            rotateEnabled={false}
          >
            {trip.stops.map((stop, i) => (
              <Marker
                key={stop.stopId}
                coordinate={{ latitude: stop.latitude, longitude: stop.longitude }}
                title={stop.name}
              >
                <View style={[
                  styles.mapMarker,
                  stop.type === 'restaurant' ? styles.markerRestaurant : styles.markerCustomer,
                ]}>
                  <Ionicons
                    name={stop.type === 'restaurant' ? 'restaurant' : 'home'}
                    size={14}
                    color="#fff"
                  />
                </View>
              </Marker>
            ))}
            {routeCoords.length >= 2 && (
              <Polyline
                coordinates={routeCoords}
                strokeColor={Colors.primary}
                strokeWidth={3}
                lineDashPattern={[6, 4]}
              />
            )}
          </MapView>
        </View>

        {/* Summary Metrics */}
        <View style={styles.metricsCard}>
          <View style={styles.metricItem}>
            <View style={[styles.metricIcon, { backgroundColor: `${Colors.primary}15` }]}>
              <Ionicons name="time-outline" size={20} color={Colors.primary} />
            </View>
            <Text style={styles.metricValue}>{formatDuration(trip.totalDuration)}</Text>
            <Text style={styles.metricLabel}>Duration</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricItem}>
            <View style={[styles.metricIcon, { backgroundColor: '#DBEAFE' }]}>
              <Ionicons name="navigate-outline" size={20} color="#3B82F6" />
            </View>
            <Text style={styles.metricValue}>{trip.totalDistance.toFixed(1)} km</Text>
            <Text style={styles.metricLabel}>Distance</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricItem}>
            <View style={[styles.metricIcon, { backgroundColor: '#DCFCE7' }]}>
              <Ionicons name="wallet-outline" size={20} color={Colors.success} />
            </View>
            <Text style={styles.metricValue}>₹{trip.earnings}</Text>
            <Text style={styles.metricLabel}>Earned</Text>
          </View>
        </View>

        {/* Timeline */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Trip Timeline</Text>

          {trip.stops.map((stop, i) => {
            const isLast = i === trip.stops.length - 1;
            const isRestaurant = stop.type === 'restaurant';
            return (
              <View key={stop.stopId} style={styles.timelineRow}>
                {/* Line and dot */}
                <View style={styles.timelineLeft}>
                  <View style={[
                    styles.timelineDot,
                    isRestaurant ? styles.dotRestaurant : styles.dotCustomer,
                  ]}>
                    <Ionicons
                      name={isRestaurant ? 'restaurant' : 'home'}
                      size={14}
                      color="#fff"
                    />
                  </View>
                  {!isLast && <View style={styles.timelineLine} />}
                </View>

                {/* Content */}
                <View style={[styles.timelineContent, isLast && { paddingBottom: 0 }]}>
                  <View style={styles.timelineHeader}>
                    <Text style={styles.timelineType}>
                      {isRestaurant ? 'Pickup' : 'Delivery'}
                    </Text>
                    <Text style={styles.timelineEarnings}>₹{stop.earnings}</Text>
                  </View>
                  <Text style={styles.timelineName}>{stop.name}</Text>
                  <Text style={styles.timelineAddress}>{stop.address}</Text>
                  <View style={styles.timeTimesRow}>
                    <View style={styles.timeChip}>
                      <Ionicons name="enter-outline" size={12} color={Colors.textSecondary} />
                      <Text style={styles.timeChipText}>
                        Arrived {formatTimeStr(stop.arrivedAt)}
                      </Text>
                    </View>
                    <View style={styles.timeChip}>
                      <Ionicons name="exit-outline" size={12} color={Colors.textSecondary} />
                      <Text style={styles.timeChipText}>
                        Left {formatTimeStr(stop.completedAt)}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {/* Earnings Breakdown */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Earnings Breakdown</Text>
          <View style={styles.earningsRow}>
            <Text style={styles.earningsLabel}>Base Earnings</Text>
            <Text style={styles.earningsValue}>₹{trip.earnings}</Text>
          </View>
          {trip.tips > 0 && (
            <View style={styles.earningsRow}>
              <Text style={styles.earningsLabel}>Tips</Text>
              <Text style={[styles.earningsValue, { color: Colors.success }]}>+₹{trip.tips}</Text>
            </View>
          )}
          {trip.surge > 0 && (
            <View style={styles.earningsRow}>
              <Text style={styles.earningsLabel}>Surge Bonus</Text>
              <Text style={[styles.earningsValue, { color: Colors.primary }]}>+₹{trip.surge}</Text>
            </View>
          )}
          <View style={styles.earningsDivider} />
          <View style={styles.earningsRow}>
            <Text style={styles.earningsTotalLabel}>Total</Text>
            <Text style={styles.earningsTotalValue}>₹{trip.earnings + trip.tips + trip.surge}</Text>
          </View>
        </View>

        {/* Time Window */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Trip Window</Text>
          <View style={styles.timeWindowRow}>
            <View style={styles.timeWindowItem}>
              <Text style={styles.timeWindowLabel}>Start</Text>
              <Text style={styles.timeWindowValue}>{formatTimeStr(trip.startTime)}</Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color="#CBD5E1" />
            <View style={styles.timeWindowItem}>
              <Text style={styles.timeWindowLabel}>End</Text>
              <Text style={styles.timeWindowValue}>{formatTimeStr(trip.endTime)}</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F9' },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: Platform.OS === 'android' ? 44 : 8, paddingBottom: 12,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E2E8F0',
  },
  headerBack: { padding: 6 },
  headerCenter: { flex: 1, marginLeft: 12 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: Colors.text },
  headerSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 1 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusCompleted: { backgroundColor: '#DCFCE7' },
  statusCancelled: { backgroundColor: '#FEE2E2' },
  statusText: { fontSize: 11, fontWeight: '800' },

  body: { flex: 1 },
  bodyContent: { padding: 16, gap: 14 },

  // Map
  mapCard: {
    height: MAP_HEIGHT, borderRadius: 16, overflow: 'hidden',
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  map: { ...StyleSheet.absoluteFillObject },
  mapMarker: {
    width: 28, height: 28, borderRadius: 14,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#fff',
  },
  markerRestaurant: { backgroundColor: Colors.primary },
  markerCustomer: { backgroundColor: Colors.success },

  // Metrics
  metricsCard: {
    flexDirection: 'row', backgroundColor: '#fff', borderRadius: 16,
    padding: 18, borderWidth: 1, borderColor: '#E2E8F0',
  },
  metricItem: { flex: 1, alignItems: 'center', gap: 6 },
  metricIcon: {
    width: 40, height: 40, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
  },
  metricValue: { fontSize: 16, fontWeight: '800', color: Colors.text },
  metricLabel: { fontSize: 11, fontWeight: '600', color: Colors.textSecondary },
  metricDivider: { width: 1, backgroundColor: '#E2E8F0' },

  // Card
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 18,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  cardTitle: { fontSize: 16, fontWeight: '800', color: Colors.text, marginBottom: 16 },

  // Timeline
  timelineRow: { flexDirection: 'row' },
  timelineLeft: { alignItems: 'center', width: 36, marginRight: 14 },
  timelineDot: {
    width: 30, height: 30, borderRadius: 15,
    justifyContent: 'center', alignItems: 'center',
  },
  dotRestaurant: { backgroundColor: Colors.primary },
  dotCustomer: { backgroundColor: Colors.success },
  timelineLine: {
    flex: 1, width: 2, backgroundColor: '#E2E8F0',
    marginVertical: 4, minHeight: 40,
  },
  timelineContent: { flex: 1, paddingBottom: 24 },
  timelineHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 4,
  },
  timelineType: { fontSize: 12, fontWeight: '700', color: Colors.primary, textTransform: 'uppercase' },
  timelineEarnings: { fontSize: 14, fontWeight: '800', color: Colors.primary },
  timelineName: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  timelineAddress: { fontSize: 12, color: Colors.textSecondary, lineHeight: 17, marginBottom: 8 },
  timeTimesRow: { flexDirection: 'row', gap: 10 },
  timeChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6,
  },
  timeChipText: { fontSize: 11, fontWeight: '600', color: Colors.textSecondary },

  // Earnings
  earningsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  earningsLabel: { fontSize: 14, color: Colors.textSecondary },
  earningsValue: { fontSize: 14, fontWeight: '700', color: Colors.text },
  earningsDivider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 8 },
  earningsTotalLabel: { fontSize: 15, fontWeight: '800', color: Colors.text },
  earningsTotalValue: { fontSize: 18, fontWeight: '800', color: Colors.primary },

  // Time window
  timeWindowRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around',
  },
  timeWindowItem: { alignItems: 'center' },
  timeWindowLabel: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary, marginBottom: 4 },
  timeWindowValue: { fontSize: 20, fontWeight: '800', color: Colors.text },
});

export default TripDetailsScreen;
