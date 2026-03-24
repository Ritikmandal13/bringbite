import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { toggleAvailability, fetchSummary, fetchActiveTask, fetchOrderHistory } from '../../../store/slices/riderSlice';
import OnlineStatusCard from '../components/OnlineStatusCard';
import ActiveMissionCard from '../components/ActiveMissionCard';
import TodayStatsCard from '../components/TodayStatsCard';
import RecentDeliveriesList from '../components/RecentDeliveriesList';
import Colors from '../../../constants/Colors';

const HomeScreen = () => {
  const dispatch = useAppDispatch();
  const { isOnline, stats, earnings, currentTask, orderHistory, isLoading, error } = useAppSelector((state) => state.rider);
  const { user } = useAppSelector((state) => state.auth);
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    dispatch(fetchSummary());
    dispatch(fetchActiveTask());
    dispatch(fetchOrderHistory());
  };

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  const handleToggleOnline = () => {
    dispatch(toggleAvailability());
  };

  const todayStats = {
    earnings: earnings.today,
    deliveries: earnings.todayDeliveries,
    hours: 0,
    rating: stats.rating || 0
  };

  const recentDeliveries = orderHistory.slice(0, 5).map((order: any) => ({
    id: order.id,
    restaurant: order.restaurant?.businessName || 'Restaurant',
    customer: order.customerName || 'Customer',
    amount: order.deliveryEarningAmount || 40,
    time: order.deliveredAt
      ? new Date(order.deliveredAt).toLocaleString('en-IN', {
          day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
        })
      : 'N/A',
    status: order.deliveryStatus,
  }));

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Welcome, {user?.fullName || 'Rider'}</Text>
        <Text style={styles.statusText}>You are {isOnline ? 'Online' : 'Offline'}</Text>
      </View>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <View style={styles.cardSpacing}>
        <OnlineStatusCard
          isOnline={isOnline}
          onToggle={handleToggleOnline}
          isLoading={isLoading}
        />
      </View>

      {currentTask && (
        <View style={styles.cardSpacing}>
          <ActiveMissionCard 
            mission={{
              id: currentTask.id,
              restaurant: currentTask?.restaurant?.businessName || 'Restaurant',
              customer: currentTask?.customerName || 'Customer',
              distance: 'N/A',
              status: currentTask?.deliveryStatus === 'ASSIGNED' ? 'pickup' : 'delivery'
            }} 
          />
        </View>
      )}

      <View style={styles.cardSpacing}>
        <TodayStatsCard stats={todayStats} />
      </View>

      <View style={styles.cardSpacing}>
        <RecentDeliveriesList deliveries={recentDeliveries} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 120,
  },
  header: {
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  errorContainer: {
    backgroundColor: '#FEE2E2',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    marginBottom: 20,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '700',
  },
  cardSpacing: {
    marginBottom: 20,
  },
});

export default HomeScreen;
