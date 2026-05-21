// ─── Trip History Screen ───────────────────────────────────────────────────────
// Daily / Weekly / Monthly trip summaries with bar chart and tappable trip cards.
// ────────────────────────────────────────────────────────────────────────────────

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Platform, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Colors from '../../../constants/Colors';
import {
  MOCK_DAILY_TRIPS,
  MOCK_WEEKLY_TRIPS,
  MOCK_MONTHLY_TRIPS,
} from '../../../api/mockData';

const { width } = Dimensions.get('window');
type TabKey = 'daily' | 'weekly' | 'monthly';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
];

const TripHistoryScreen = () => {
  const navigation = useNavigation<any>();
  const [activeTab, setActiveTab] = useState<TabKey>('daily');

  const weeklyData = MOCK_WEEKLY_TRIPS.data;
  const monthlyData = MOCK_MONTHLY_TRIPS.data;
  const dailyData = MOCK_DAILY_TRIPS.data;

  // ── Chart helpers ──────────────────────────────────────────────────────

  const maxEarning = Math.max(...weeklyData.days.map(d => d.totalEarnings), 1);

  const formatTime = (hours: number) => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  // ── Trip Card (reused across tabs) ─────────────────────────────────────

  const TripCard = ({ trip, index }: { trip: typeof weeklyData.days[0]; index: number }) => (
    <TouchableOpacity
      style={styles.tripCard}
      activeOpacity={0.7}
      onPress={() => navigation.navigate('TripDetails', { tripId: `TRIP-${index}` })}
    >
      <View style={styles.tripCardLeft}>
        <View style={styles.tripIconCircle}>
          <Ionicons name="bicycle" size={18} color={Colors.primary} />
        </View>
        <View style={styles.tripCardInfo}>
          <Text style={styles.tripCardTitle}>
            {trip.dayLabel === 'Today' ? 'Today' : trip.dayLabel} — {trip.date}
          </Text>
          <Text style={styles.tripCardSub}>
            {trip.totalTrips} trips · {trip.totalDistance.toFixed(1)} km · {formatTime(trip.onlineHours)}
          </Text>
        </View>
      </View>
      <View style={styles.tripCardRight}>
        <Text style={styles.tripCardEarnings}>₹{trip.totalEarnings}</Text>
        <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
      </View>
    </TouchableOpacity>
  );

  // ── Summary Header ─────────────────────────────────────────────────────

  const SummaryHeader = ({ data }: { data: typeof weeklyData }) => (
    <View style={styles.summaryRow}>
      <View style={styles.summaryItem}>
        <Text style={styles.summaryValue}>{data.totalTrips}</Text>
        <Text style={styles.summaryLabel}>Trips</Text>
      </View>
      <View style={styles.summaryDivider} />
      <View style={styles.summaryItem}>
        <Text style={styles.summaryValue}>{data.totalDistance.toFixed(1)} km</Text>
        <Text style={styles.summaryLabel}>Distance</Text>
      </View>
      <View style={styles.summaryDivider} />
      <View style={styles.summaryItem}>
        <Text style={styles.summaryValue}>₹{data.totalEarnings}</Text>
        <Text style={styles.summaryLabel}>Earned</Text>
      </View>
      <View style={styles.summaryDivider} />
      <View style={styles.summaryItem}>
        <Text style={styles.summaryValue}>{formatTime(data.totalOnlineHours)}</Text>
        <Text style={styles.summaryLabel}>Online</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBack}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Trip History</Text>
        <View style={{ width: 34 }} />
      </View>

      {/* Tab Bar */}
      <View style={styles.tabBar}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
            activeOpacity={0.7}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>

        {/* ── Daily Tab ───────────────────────────────────────── */}
        {activeTab === 'daily' && (
          <>
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="today-outline" size={20} color={Colors.primary} />
                <Text style={styles.cardHeaderText}>Today's Summary</Text>
              </View>
              <View style={styles.todayGrid}>
                <View style={styles.todayGridItem}>
                  <Text style={styles.todayGridValue}>{dailyData.totalTrips}</Text>
                  <Text style={styles.todayGridLabel}>Trips</Text>
                </View>
                <View style={styles.todayGridItem}>
                  <Text style={styles.todayGridValue}>{dailyData.totalDistance.toFixed(1)}</Text>
                  <Text style={styles.todayGridLabel}>Km</Text>
                </View>
                <View style={styles.todayGridItem}>
                  <Text style={styles.todayGridValue}>₹{dailyData.totalEarnings}</Text>
                  <Text style={styles.todayGridLabel}>Earned</Text>
                </View>
                <View style={styles.todayGridItem}>
                  <Text style={styles.todayGridValue}>{formatTime(dailyData.onlineHours)}</Text>
                  <Text style={styles.todayGridLabel}>Online</Text>
                </View>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Today's Trips</Text>
            {/* Generate individual trip cards from daily data */}
            {Array.from({ length: dailyData.totalTrips }).map((_, i) => (
              <TouchableOpacity
                key={i}
                style={styles.tripCard}
                activeOpacity={0.7}
                onPress={() => navigation.navigate('TripDetails', { tripId: `TRIP-TODAY-${i}` })}
              >
                <View style={styles.tripCardLeft}>
                  <View style={styles.tripIconCircle}>
                    <Text style={styles.tripNumber}>#{i + 1}</Text>
                  </View>
                  <View style={styles.tripCardInfo}>
                    <Text style={styles.tripCardTitle}>Trip #{i + 1}</Text>
                    <Text style={styles.tripCardSub}>
                      {(dailyData.totalDistance / dailyData.totalTrips).toFixed(1)} km · {Math.round((dailyData.onlineHours / dailyData.totalTrips) * 60)} min
                    </Text>
                  </View>
                </View>
                <View style={styles.tripCardRight}>
                  <Text style={styles.tripCardEarnings}>
                    ₹{Math.round(dailyData.totalEarnings / dailyData.totalTrips)}
                  </Text>
                  <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}

        {/* ── Weekly Tab ──────────────────────────────────────── */}
        {activeTab === 'weekly' && (
          <>
            <View style={styles.card}>
              <SummaryHeader data={weeklyData} />
            </View>

            {/* Bar Chart */}
            <View style={styles.chartCard}>
              <Text style={styles.chartTitle}>Earnings — Last 7 Days</Text>
              <View style={styles.chartContainer}>
                {weeklyData.days.slice().reverse().map((day, i) => {
                  const barHeight = Math.max((day.totalEarnings / maxEarning) * 120, 8);
                  const isToday = day.dayLabel === 'Today';
                  return (
                    <View key={i} style={styles.chartBarColumn}>
                      <Text style={styles.chartBarValue}>₹{day.totalEarnings}</Text>
                      <View style={[
                        styles.chartBar,
                        { height: barHeight },
                        isToday && styles.chartBarToday,
                      ]} />
                      <Text style={[styles.chartBarLabel, isToday && styles.chartBarLabelToday]}>
                        {day.dayLabel.slice(0, 3)}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>

            <Text style={styles.sectionTitle}>Daily Breakdown</Text>
            {weeklyData.days.map((day, i) => (
              <TripCard key={i} trip={day} index={i} />
            ))}
          </>
        )}

        {/* ── Monthly Tab ─────────────────────────────────────── */}
        {activeTab === 'monthly' && (
          <>
            <View style={styles.card}>
              <SummaryHeader data={monthlyData} />
            </View>

            <Text style={styles.sectionTitle}>Last 30 Days</Text>
            {monthlyData.days.map((day, i) => (
              <TripCard key={i} trip={day} index={i} />
            ))}
          </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F9' },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: Platform.OS === 'android' ? 44 : 8, paddingBottom: 12,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E2E8F0',
  },
  headerBack: { padding: 6 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: Colors.text },

  // Tabs
  tabBar: {
    flexDirection: 'row', backgroundColor: '#fff',
    paddingHorizontal: 16, paddingBottom: 12, gap: 8,
  },
  tab: {
    flex: 1, paddingVertical: 10, borderRadius: 10,
    backgroundColor: '#F1F5F9', alignItems: 'center',
  },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { fontSize: 14, fontWeight: '700', color: Colors.textSecondary },
  tabTextActive: { color: '#fff' },

  // Body
  body: { flex: 1 },
  bodyContent: { padding: 16, gap: 12 },

  // Card
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 18,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  cardHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14,
  },
  cardHeaderText: { fontSize: 15, fontWeight: '700', color: Colors.text },

  // Today grid
  todayGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  todayGridItem: { alignItems: 'center', flex: 1 },
  todayGridValue: { fontSize: 18, fontWeight: '800', color: Colors.text },
  todayGridLabel: { fontSize: 11, fontWeight: '600', color: Colors.textSecondary, marginTop: 4 },

  // Summary
  summaryRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  summaryItem: { alignItems: 'center', flex: 1 },
  summaryValue: { fontSize: 16, fontWeight: '800', color: Colors.text },
  summaryLabel: { fontSize: 11, fontWeight: '600', color: Colors.textSecondary, marginTop: 4 },
  summaryDivider: { width: 1, height: 30, backgroundColor: '#E2E8F0' },

  // Chart
  chartCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 18,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  chartTitle: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 16 },
  chartContainer: {
    flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between',
    height: 170, paddingTop: 20,
  },
  chartBarColumn: { alignItems: 'center', flex: 1 },
  chartBar: {
    width: 24, borderRadius: 6, backgroundColor: `${Colors.primary}30`,
    marginBottom: 8,
  },
  chartBarToday: { backgroundColor: Colors.primary },
  chartBarValue: { fontSize: 10, fontWeight: '700', color: Colors.textSecondary, marginBottom: 4 },
  chartBarLabel: { fontSize: 11, fontWeight: '600', color: Colors.textSecondary },
  chartBarLabelToday: { color: Colors.primary, fontWeight: '800' },

  // Section
  sectionTitle: { fontSize: 16, fontWeight: '800', color: Colors.text, marginTop: 8 },

  // Trip card
  tripCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#fff', borderRadius: 14, padding: 16,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  tripCardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  tripIconCircle: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: `${Colors.primary}12`, justifyContent: 'center', alignItems: 'center',
    marginRight: 12,
  },
  tripNumber: { fontSize: 14, fontWeight: '800', color: Colors.primary },
  tripCardInfo: { flex: 1 },
  tripCardTitle: { fontSize: 14, fontWeight: '700', color: Colors.text },
  tripCardSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 3 },
  tripCardRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tripCardEarnings: { fontSize: 16, fontWeight: '800', color: Colors.primary },
});

export default TripHistoryScreen;
