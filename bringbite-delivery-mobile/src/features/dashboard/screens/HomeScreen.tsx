import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Platform,
  TouchableOpacity,
  Animated,
  Alert,
  Image,
  StatusBar,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  fetchSummary,
  fetchActiveTask,
  fetchOrderHistory,
} from '../../../store/slices/riderSlice';
import OnlineStatusCard from '../components/OnlineStatusCard';
import PartnerLocationMap from '../components/PartnerLocationMap';
import NewOrderSheet from '../components/NewOrderSheet';
import ActiveOrderSheet from '../components/ActiveOrderSheet';
import VerificationPendingCard from '../components/VerificationPendingCard';
import { MOCK_ORDER_REQUEST, MOCK_ACTIVE_DELIVERY } from '../../../data/mockData';
import type { ActiveDelivery } from '../../../data/mockData';

// ─── Constants ────────────────────────────────────────────────────────────────

const ONLINE_STATUS_KEY = '@bringbite_delivery_isOnline';

// Types imported from ../../../data/mockData

// ─── Component ────────────────────────────────────────────────────────────────

const HomeScreen = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { stats, earnings } = useAppSelector((state) => state.rider);

  // Phase 1 local state
  const [isOnline, setIsOnline] = useState(false);
  const [currentLocationName, setCurrentLocationName] = useState('');
  const [isLocationLoading, setIsLocationLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Phase 2 — partner coordinates from map
  const [partnerCoords, setPartnerCoords] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);


  // Phase 4 & 5 — Active Delivery state
  const [showOrderSheet, setShowOrderSheet] = useState(false);
  const [activeDelivery, setActiveDelivery] = useState<ActiveDelivery | null>(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);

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

  // Pulse animation for offline waiting indicator
  const radarPulseAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
     Animated.loop(
        Animated.sequence([
          Animated.timing(radarPulseAnim, { toValue: 1.5, duration: 800, useNativeDriver: true }),
          Animated.timing(radarPulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      ).start();
  }, [radarPulseAnim]);

  // ── Restore persisted online status on mount ──────────────────────────────
  useEffect(() => {
    const restoreOnlineStatus = async () => {
      try {
        const saved = await AsyncStorage.getItem(ONLINE_STATUS_KEY);
        if (saved === 'true') {
          // Silently try to go online on restore
          handleGoOnline(true);
        }
      } catch {
        // Ignore storage read errors
      }
    };
    restoreOnlineStatus();
  }, []);

  // ── Load data from Redux thunks ───────────────────────────────────────────
  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    dispatch(fetchSummary());
    dispatch(fetchActiveTask());
    dispatch(fetchOrderHistory());
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    loadData();
    // If online, refresh location too
    if (isOnline) {
      await fetchCurrentLocation();
    }
    setRefreshing(false);
  }, [isOnline]);

  // ── Location helpers ──────────────────────────────────────────────────────

  const fetchCurrentLocation = async (): Promise<boolean> => {
    setIsLocationLoading(true);
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      // Reverse geocode to get area name
      const [geocoded] = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (geocoded) {
        const parts: string[] = [];
        if (geocoded.city) parts.push(geocoded.city);
        if (geocoded.subregion) parts.push(geocoded.subregion);
        else if (geocoded.district) parts.push(geocoded.district);
        else if (geocoded.region) parts.push(geocoded.region);
        setCurrentLocationName(parts.join(', ') || 'Location unavailable');
      } else {
        setCurrentLocationName('Location found');
      }

      setIsLocationLoading(false);
      return true;
    } catch (error) {
      setIsLocationLoading(false);
      setCurrentLocationName('');
      console.warn('Location fetch error:', error);
      return false;
    }
  };

  const requestLocationPermission = async (): Promise<boolean> => {
    try {
      const { status: existingStatus } =
        await Location.getForegroundPermissionsAsync();

      if (existingStatus === 'granted') {
        return true;
      }

      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Location Required',
          'Location permission is required to receive delivery orders. Please enable location access in your device settings to go online.',
          [{ text: 'OK' }]
        );
        return false;
      }

      return true;
    } catch (error) {
      Alert.alert(
        'Location Error',
        'Unable to request location permission. Please try again.',
        [{ text: 'OK' }]
      );
      return false;
    }
  };

  // ── Toggle handler ────────────────────────────────────────────────────────

  const handleGoOnline = async (silent = false) => {
    // Request location permission
    const granted = await requestLocationPermission();
    if (!granted) return;

    // Check if location services are enabled
    const enabled = await Location.hasServicesEnabledAsync();
    if (!enabled) {
      if (!silent) {
        Alert.alert(
          'Location Services Disabled',
          'Please enable GPS/Location services on your device to go online and receive delivery orders.',
          [{ text: 'OK' }]
        );
      }
      return;
    }

    setIsOnline(true);
    await AsyncStorage.setItem(ONLINE_STATUS_KEY, 'true');

    // Fetch location in background
    await fetchCurrentLocation();
  };

  const handleGoOffline = async () => {
    setIsOnline(false);
    setCurrentLocationName('');
    setPartnerCoords(null);
    await AsyncStorage.setItem(ONLINE_STATUS_KEY, 'false');
  };

  const handleToggleOnline = async () => {
    if (isOnline) {
      handleGoOffline();
    } else {
      handleGoOnline();
    }
  };

  // ── Phase 2: Handle location updates from map ─────────────────────────────

  const handleMapLocationUpdate = useCallback(
    (coords: { latitude: number; longitude: number }) => {
      setPartnerCoords(coords);
    },
    []
  );

  // ── Phase 4: Order request handlers ───────────────────────────────────────

  const handleTestOrderRequest = () => {
    // TODO: Replace with WebSocket/push notification event
    setShowOrderSheet(true);
  };

  const handleAcceptOrder = (orderId: string) => {
    setShowOrderSheet(false);
    // TODO: Call POST /delivery/orders/{orderId}/accept API
    // Setting up mock active delivery
    setActiveDelivery({
      ...MOCK_ACTIVE_DELIVERY,
      order: MOCK_ORDER_REQUEST // Pass the accepted order
    });
    console.log('Order accepted:', orderId);
  };

  const handleDeclineOrder = (orderId: string) => {
    setShowOrderSheet(false);
    // TODO: Call POST /delivery/orders/{orderId}/decline API
    console.log('Order declined:', orderId);
  };

  // ── Phase 5: Active delivery handlers ──────────────────────────────────────

  const handleDeliveryStepChange = (step: 'heading_to_restaurant' | 'picking_up' | 'delivering') => {
    if (activeDelivery) {
      setActiveDelivery({ ...activeDelivery, currentStep: step });
    }
  };

  const handleDeliveryComplete = () => {
    // TODO: API call to complete order
    setActiveDelivery(null);
    setShowCompleteModal(true);
    // In real app, trigger refresh of stats
    loadData();
  };

  const dismissCompleteModal = () => {
    setShowCompleteModal(false);
  };

  // ── Render ────────────────────────────────────────────────────────────────

  const firstName = user?.fullName?.split(' ')[0] || 'Partner';
  const isVerified = true; // Temporary override for testing // user?.isVerified ?? false;

  return (
    <View style={styles.rootContainer}>
      <StatusBar 
        barStyle="dark-content" 
        translucent 
        backgroundColor="transparent" 
      />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#E8500A']}
            tintColor="#E8500A"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header Section */}
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <View style={styles.greetingRow}>
              <Text style={styles.greeting}>
                {getGreeting()}, {firstName}
              </Text>
              <View style={styles.earningsChip}>
                <Ionicons name="wallet-outline" size={12} color="#10B981" />
                <Text style={styles.earningsChipText}>₹{earnings.today} today</Text>
              </View>
            </View>
            
            <View style={styles.statusRow}>
              {!isVerified ? (
                <Text style={styles.statusSubtext}>⏳ Account verification pending</Text>
              ) : isOnline ? (
                <>
                  <Animated.View style={[styles.activeDot, { opacity: dotPulseAnim }]} />
                  <Text style={[styles.statusSubtext, { color: '#10B981', fontWeight: '600' }]}>
                    Active and ready for deliveries
                  </Text>
                </>
              ) : (
                <>
                  <View style={[styles.activeDot, { backgroundColor: '#94A3B8' }]} />
                  <Text style={styles.statusSubtext}>You are currently offline</Text>
                </>
              )}
            </View>
          </View>

          <View style={styles.headerButtons}>
            <TouchableOpacity style={styles.bellBtn} onPress={handleTestOrderRequest}>
              <Ionicons name="notifications-outline" size={24} color="#1C1C2E" />
              <View style={styles.bellBadge} />
            </TouchableOpacity>
          </View>
        </View>

        {!isVerified ? (
          /* Phase 6: Verification Pending Card */
          <VerificationPendingCard />
        ) : (
          <>
            {/* Phase 1/8: Online/Offline Status Card */}
            <View style={styles.cardSpacing}>
              <OnlineStatusCard
                isOnline={isOnline}
                onToggle={handleToggleOnline}
                isLoading={isLocationLoading}
                locationName={currentLocationName || 'Location unavailable'}
              />
              {isOnline && (
                 <View style={styles.receivingStrip}>
                    <Animated.View style={[styles.receivingDot, { transform: [{ scale: radarPulseAnim }] }]} />
                    <Text style={styles.receivingText}>Receiving delivery requests...</Text>
                 </View>
              )}
            </View>

            {isOnline ? (
              /* Phase 2: Partner Location Map (only visible when online) */
              <View style={styles.mapSpacing}>
                <PartnerLocationMap
                  isOnline={isOnline}
                  onLocationUpdate={handleMapLocationUpdate}
                  activeDelivery={activeDelivery}
                />
              </View>
            ) : (
              /* Offline State: Stats & Motivational Nudge */
              <View style={styles.offlineState}>
                 <Image 
                   source={require('../../../../assets/bringbite_delivery_splash.png')}
                   style={{ width: 140, height: 140, marginBottom: 16 }}
                   resizeMode="contain"
                 />
                 
                 <Text style={styles.offlineMotivationText}>
                   Go online to start earning today
                 </Text>

                 {/* 2x2 Stats Grid */}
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
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Phase 5: Active Order Bottom Sheet */}
      {activeDelivery && (
        <ActiveOrderSheet
          delivery={activeDelivery}
          onStepChange={handleDeliveryStepChange}
          onComplete={handleDeliveryComplete}
        />
      )}

      {/* Phase 4: New Order Request Bottom Sheet */}
      <NewOrderSheet
        visible={showOrderSheet}
        order={MOCK_ORDER_REQUEST}
        onAccept={handleAcceptOrder}
        onDecline={handleDeclineOrder}
      />

      {/* Custom Delivery Complete Modal */}
      <Modal
        visible={showCompleteModal}
        transparent
        animationType="fade"
        onRequestClose={dismissCompleteModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {/* Success Icon */}
            <View style={styles.modalIconCircle}>
              <Ionicons name="checkmark-circle" size={56} color="#10B981" />
            </View>
            
            <Text style={styles.modalTitle}>Delivery Complete! 🎉</Text>
            <Text style={styles.modalMessage}>
              Great job! You delivered the order successfully. Keep up the amazing work!
            </Text>

            {/* Earnings pill */}
            <View style={styles.modalEarningsPill}>
              <Ionicons name="wallet-outline" size={16} color="#E8500A" />
              <Text style={styles.modalEarningsText}>₹{MOCK_ORDER_REQUEST.earnings} earned</Text>
            </View>

            <TouchableOpacity style={styles.modalBtn} onPress={dismissCompleteModal}>
              <Text style={styles.modalBtnText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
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

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 44) + 12 : 60,
    paddingBottom: 100,
    flexGrow: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  headerLeft: {
    flex: 1,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  devBtn: {
    padding: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
  },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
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
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    flexWrap: 'wrap',
  },
  greeting: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1C1C2E',
    marginRight: 8,
  },
  earningsChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  earningsChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10B981',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
    marginRight: 6,
  },
  statusSubtext: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  cardSpacing: {
    marginBottom: 10,
  },
  mapSpacing: {
    marginBottom: 20,
    flex: 1,
    minHeight: 400,
  },
  receivingStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 12,
    gap: 6,
  },
  receivingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E8500A',
  },
  receivingText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  
  // Offline State Styles
  offlineState: {
    alignItems: 'center',
    marginTop: 20,
  },
  offlineIllustrationCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  moonIcon: {
    position: 'absolute',
    top: 20,
    right: 20,
  },
  offlineMotivationText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 30,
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
  testOrderBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(28, 28, 46, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  modalIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1C1C2E',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  modalEarningsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginBottom: 32,
  },
  modalEarningsText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#E8500A',
    marginLeft: 8,
  },
  modalBtn: {
    backgroundColor: '#E8500A',
    width: '100%',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  modalBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
});

export default HomeScreen;
