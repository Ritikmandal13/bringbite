import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  TouchableOpacity,
  Animated,
  Image,
  StatusBar,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  fetchSummary,
  fetchActiveTask,
  fetchOrderHistory,
} from '../../../store/slices/riderSlice';
import PartnerLocationMap from '../components/PartnerLocationMap';

import { useOrderModal } from '../../../context/OrderModalContext';
import { useOnlineStatus } from '../../../context/OnlineStatusContext';
import OnlineStatusCard from '../components/OnlineStatusCard';
import CompactStatsStrip from '../components/CompactStatsStrip';
import GigsBannerCard from '../components/GigsBannerCard';
import NewOrderBottomSheet from '../components/NewOrderBottomSheet';
import ActiveOrderBottomSheet from '../components/ActiveOrderBottomSheet';
import HelpBottomSheet from '../components/HelpBottomSheet';

// Types imported from ../../../data/mockData

// ─── Component ────────────────────────────────────────────────────────────────

const HomeScreen = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();
  const { user } = useAppSelector((state) => state.auth);
  const { stats, earnings } = useAppSelector((state) => state.rider);
  const { activeOrder, showOrderModal, incomingOrder } = useOrderModal();
  const { isOnline, toggleOnline, locationName, isTogglingStatus } = useOnlineStatus();
  const [showHelp, setShowHelp] = useState(false);

  // Pulse animation for header active dot
  const dotPulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isOnline) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(dotPulseAnim, { toValue: 0.4, duration: 800, useNativeDriver: true }),
          Animated.timing(dotPulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    } else {
      dotPulseAnim.setValue(1);
    }
  }, [isOnline]);

  // Pulse animation for "looking for orders" pill
  const radarPulseAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
     Animated.loop(
        Animated.sequence([
          Animated.timing(radarPulseAnim, { toValue: 1.5, duration: 800, useNativeDriver: true }),
          Animated.timing(radarPulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      ).start();
  }, [radarPulseAnim]);



  // ── Load data from Redux thunks ───────────────────────────────────────────
  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    dispatch(fetchSummary());
    dispatch(fetchActiveTask());
    dispatch(fetchOrderHistory());
  };


  // ── Render ────────────────────────────────────────────────────────────────

  const firstName = user?.fullName?.split(' ')[0] || 'Karan';
  const toTitleCase = (str: string) => {
    if (!str) return '';
    return str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };
  const isVerified = true; // Temporary override for testing // user?.isVerified ?? false;

  // ── ONLINE Layout ─────────────────────────────────────────────────────────
  if (isOnline) {
    return (
      <SafeAreaView style={styles.rootContainer} edges={['top']}>
        <StatusBar 
          barStyle="dark-content" 
          translucent 
          backgroundColor="transparent" 
        />

        {/* ── HEADER CARD ── */}
        <View style={styles.headerGlass}>
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <Text style={styles.greeting}>
                {getGreeting()}, {toTitleCase(firstName)}
              </Text>
            </View>

            <View style={styles.headerButtons}>
              <TouchableOpacity style={styles.earningsChip} onPress={() => navigation.navigate('Earnings')} activeOpacity={0.7}>
                <Ionicons name="wallet-outline" size={14} color="#10B981" />
                <Text style={styles.earningsChipText}>₹{activeOrder ? earnings.today + activeOrder.earnings.total : earnings.today}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.helpBtn} onPress={() => setShowHelp(true)} activeOpacity={0.7}>
                <Ionicons name="help-circle-outline" size={22} color="#1C1C2E" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.bellBtn} onPress={() => {}}>
                <Ionicons name="notifications-outline" size={22} color="#1C1C2E" />
                <View style={styles.bellBadge} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Second Row: Status Card */}
          <View style={{ marginTop: 12 }}>
            <OnlineStatusCard
              isOnline={isOnline}
              onToggle={toggleOnline}
              isLoading={isTogglingStatus}
              locationName={locationName}
            />
          </View>
        </View>

        {/* ── MAP — 50-55% of screen ── */}
        <View style={styles.mapSection}>
          <View style={styles.mapContainer}>
            <View style={styles.mapWrapper}>
              <PartnerLocationMap
                isOnline={isOnline}
                onLocationUpdate={() => {}}
                activeOrder={activeOrder}
                incomingOrder={showOrderModal ? incomingOrder : null}
              />
            </View>
            
            {/* "Looking for orders" pill overlaid on map */}
            {!activeOrder && !showOrderModal && (
              <View style={styles.lookingForOrdersPill}>
                <Animated.View style={[styles.pulsingDot, { opacity: radarPulseAnim }]} />
                <Text style={styles.lookingForOrdersText}>Looking for orders nearby...</Text>
              </View>
            )}
          </View>
        </View>

        {/* ── STATS + GIGS STRIP below map ── */}
        {!activeOrder && !showOrderModal && (
          <ScrollView 
            style={{ flex: 1 }} 
            contentContainerStyle={styles.onlineScrollContent} 
            showsVerticalScrollIndicator={false}
          >
            <CompactStatsStrip
              earnings={earnings.today}
              deliveries={earnings.todayDeliveries}
              hours="8.5"
            />
            <View style={{ marginTop: 10 }}>
              <GigsBannerCard />
            </View>
          </ScrollView>
        )}

        {/* ── Bottom Sheets (overlay on top of everything) ── */}
        <NewOrderBottomSheet />
        {activeOrder && !showOrderModal && <ActiveOrderBottomSheet />}
        <HelpBottomSheet visible={showHelp} onClose={() => setShowHelp(false)} />
      </SafeAreaView>
    );
  }

  // ── OFFLINE Layout ────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.rootContainer} edges={['top']}>
      <StatusBar 
        barStyle="dark-content" 
        translucent 
        backgroundColor="transparent" 
      />

      {/* ── HEADER CARD ── */}
      <View style={styles.headerGlass}>
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>
              {getGreeting()}, {toTitleCase(firstName)}
            </Text>
          </View>

          <View style={styles.headerButtons}>
            <TouchableOpacity style={styles.earningsChip} onPress={() => navigation.navigate('Earnings')} activeOpacity={0.7}>
              <Ionicons name="wallet-outline" size={14} color="#10B981" />
              <Text style={styles.earningsChipText}>₹{earnings.today}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.helpBtn} onPress={() => setShowHelp(true)} activeOpacity={0.7}>
              <Ionicons name="help-circle-outline" size={22} color="#1C1C2E" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.bellBtn} onPress={() => {}}>
              <Ionicons name="notifications-outline" size={22} color="#1C1C2E" />
              <View style={styles.bellBadge} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Second Row: Status Card */}
        <View style={{ marginTop: 12 }}>
          <OnlineStatusCard
            isOnline={isOnline}
            onToggle={toggleOnline}
            isLoading={isTogglingStatus}
            locationName={locationName}
          />
        </View>
      </View>

      {/* ── OFFLINE CONTENT (scrollable) ── */}
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.offlineScrollContent}
        style={{ flex: 1 }}
      >
        {/* Compact Offline Status Card */}
        <View style={styles.offlineStatusCard}>
          <Image 
            source={require('../../../../assets/off_state_illus.png')}
            style={{ width: 300, height: 240 }}
            resizeMode="contain"
          />
          <Text style={styles.offlineMotivationText}>Go online to start earning today</Text>
        </View>

        {/* Large 2x2 Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Ionicons name="cash" size={22} color="#E8500A" style={styles.statIcon} />
            <Text style={styles.statValue}>₹{stats.totalEarnings}</Text>
            <Text style={styles.statLabel}>Earnings</Text>
          </View>
          <View style={styles.statBox}>
            <Ionicons name="cube" size={22} color="#10B981" style={styles.statIcon} />
            <Text style={styles.statValue}>{stats.totalDeliveries}</Text>
            <Text style={styles.statLabel}>Deliveries</Text>
          </View>
          <View style={styles.statBox}>
            <Ionicons name="time" size={22} color="#3B82F6" style={styles.statIcon} />
            <Text style={styles.statValue}>8.5h</Text>
            <Text style={styles.statLabel}>Hours</Text>
          </View>
          <View style={styles.statBox}>
            <Ionicons name="star" size={22} color="#F59E0B" style={styles.statIcon} />
            <Text style={styles.statValue}>{stats.rating.toFixed(1)}</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
        </View>

        {/* Gigs Banner Card */}
        <View style={{ marginTop: 16 }}>
          <GigsBannerCard />
        </View>



        {/* Bottom spacing for tab bar */}
        <View style={{ height: 100 }} />
      </ScrollView>
      <HelpBottomSheet visible={showHelp} onClose={() => setShowHelp(false)} />
    </SafeAreaView>
  );
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  headerGlass: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flex: 1,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  helpBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bellBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    borderWidth: 1.5,
    borderColor: '#fff',
  },
  greeting: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1C1C2E',
  },
  earningsChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  earningsChipText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#10B981',
  },

  // ── Online Map Section ──
  mapSection: {
    height: SCREEN_HEIGHT * 0.55,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  mapContainer: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  mapWrapper: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  lookingForOrdersPill: {
    position: 'absolute',
    bottom: 24,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C2E',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    gap: 10,
  },
  pulsingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10B981',
  },
  lookingForOrdersText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },

  // ── Online Bottom Content (stats + gigs) ──
  onlineScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: Platform.OS === 'ios' ? 100 : 90,
  },

  // ── Offline Content ──
  offlineScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 0,
  },
  offlineStatusCard: {
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 0,
    marginBottom: 20,
  },
  offlineMotivationText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  statBox: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 2,
  },
  statIcon: {
    marginBottom: 12,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1C1C2E',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
  },
  nudgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    padding: 14,
    borderRadius: 14,
    marginTop: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  nudgeText: {
    flex: 1,
    fontSize: 13,
    color: '#92400E',
    fontWeight: '500',
    lineHeight: 18,
  },
});

export default HomeScreen;
