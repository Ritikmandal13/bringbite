import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { fetchSummary, fetchEarningsHistory } from '../../../store/slices/riderSlice';
import Colors from '../../../constants/Colors';

const getLast7Days = () => {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({
      label: i === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' }),
      date: d.toISOString().split('T')[0],
    });
  }
  return days;
};

const EarningsScreen = () => {
  const dispatch = useAppDispatch();
  const { earnings, stats, earningsHistory, earningsLoading } = useAppSelector(s => s.rider);
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month'>('week');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    dispatch(fetchSummary());
    dispatch(fetchEarningsHistory());
  };

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  const last7Days = getLast7Days();
  const weeklyData = last7Days.map(({ label, date }) => {
    const dayEarnings = earningsHistory
      .filter((e: any) => {
        const eDate = new Date(e.createdAt).toISOString().split('T')[0];
        return eDate === date;
      })
      .reduce((sum: number, e: any) => sum + (e.totalAmount || 0), 0);
    return { day: label, earning: dayEarnings };
  });

  const maxEarning = Math.max(...weeklyData.map(d => d.earning), 1);
  const avgPerDelivery = stats.totalDeliveries > 0
    ? Math.round(stats.totalEarnings / stats.totalDeliveries)
    : 0;

  const summaryAmount =
    timeRange === 'today' ? earnings.today :
    timeRange === 'week' ? earnings.week :
    earnings.month;

  const summaryDeliveries =
    timeRange === 'today' ? earnings.todayDeliveries :
    timeRange === 'week' ? earnings.weekDeliveries :
    earnings.monthDeliveries;

  const statusColor = (status: string) => {
    if (status === 'SETTLED') return { bg: `${Colors.success}15`, text: Colors.success };
    if (status === 'PROCESSING') return { bg: '#DBEAFE', text: '#2563EB' };
    if (status === 'FAILED') return { bg: '#FEE2E2', text: '#DC2626' };
    return { bg: '#FEF3C7', text: '#D97706' };
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Earnings</Text>
        <Text style={styles.subtitle}>Track your income and performance</Text>
      </View>

      <View style={styles.timeRangeTabs}>
        {(['today', 'week', 'month'] as const).map((range) => (
          <TouchableOpacity
            key={range}
            style={[styles.timeTab, timeRange === range && styles.timeTabActive]}
            onPress={() => setTimeRange(range)}
          >
            <Text style={[styles.timeTabText, timeRange === range && styles.timeTabTextActive]}>
              {range.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.balanceCard}>
        <View style={styles.balanceHeader}>
          <View style={styles.balanceInfo}>
            <Text style={styles.balanceLabel}>
              {timeRange === 'today' ? "Today's Earnings" : timeRange === 'week' ? 'This Week' : 'This Month'}
            </Text>
            <Text style={styles.balanceAmount}>₹{summaryAmount.toLocaleString('en-IN')}</Text>
            <Text style={styles.balanceDeliveries}>
              {summaryDeliveries} {summaryDeliveries === 1 ? 'delivery' : 'deliveries'}
            </Text>
          </View>
          <View style={styles.balanceIcon}>
            <Ionicons name="cash" size={32} color="#fff" />
          </View>
        </View>

        <View style={styles.balanceDivider} />

        <View style={styles.balanceStats}>
          <View style={styles.balanceStat}>
            <Text style={styles.balanceStatLabel}>All Time</Text>
            <Text style={styles.balanceStatValue}>₹{stats.totalEarnings.toLocaleString('en-IN')}</Text>
          </View>
          <View style={styles.balanceStat}>
            <Text style={styles.balanceStatLabel}>Deliveries</Text>
            <Text style={styles.balanceStatValue}>{stats.totalDeliveries}</Text>
          </View>
          <View style={styles.balanceStat}>
            <Text style={styles.balanceStatLabel}>Rating</Text>
            <Text style={styles.balanceStatValue}>
              {stats.rating > 0 ? stats.rating.toFixed(1) : 'N/A'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.metricsGrid}>
        {[
          { label: 'Total Deliveries', value: stats.totalDeliveries, icon: 'cube-outline', color: '#2563EB' },
          { label: 'Avg per Delivery', value: `₹${avgPerDelivery}`, icon: 'cash-outline', color: Colors.success },
          { label: 'All Time Earned', value: `₹${stats.totalEarnings.toLocaleString('en-IN')}`, icon: 'trending-up', color: Colors.warning },
          { label: 'Ride Rating', value: stats.rating > 0 ? `${stats.rating.toFixed(1)} ★` : 'N/A', icon: 'star', color: '#A855F7' }
        ].map((metric, index) => (
          <View key={metric.label} style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: `${metric.color}15` }]}>
              <Ionicons name={metric.icon as any} size={18} color={metric.color} />
            </View>
            <Text style={styles.metricLabel}>{metric.label}</Text>
            <Text style={styles.metricValue}>{metric.value}</Text>
          </View>
        ))}
      </View>

      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <View>
            <Text style={styles.chartTitle}>Last 7 Days</Text>
            <Text style={styles.chartSubtitle}>Daily earnings breakdown</Text>
          </View>
          <View style={styles.chartPeak}>
            <Text style={styles.chartPeakLabel}>Peak Day</Text>
            <Text style={styles.chartPeakValue}>
              ₹{Math.max(...weeklyData.map(d => d.earning)).toLocaleString('en-IN')}
            </Text>
          </View>
        </View>

        <View style={styles.chart}>
          {weeklyData.map((data) => {
            const heightPct = maxEarning > 0 ? (data.earning / maxEarning) * 100 : 0;
            return (
              <View key={data.day} style={styles.chartBar}>
                <View style={styles.chartBarContainer}>
                  <View style={[styles.chartBarFill, { height: `${Math.max(heightPct, data.earning > 0 ? 6 : 0)}%` }]}>
                    {data.earning > 0 && (
                      <Text style={styles.chartBarValue}>₹{data.earning}</Text>
                    )}
                  </View>
                </View>
                <Text style={styles.chartBarLabel}>{data.day}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.transactionsSection}>
        <View style={styles.transactionsHeader}>
          <Text style={styles.transactionsTitle}>Transaction History</Text>
          <Text style={styles.transactionsCount}>{earningsHistory.length} records</Text>
        </View>

        {earningsLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        ) : earningsHistory.length > 0 ? (
          <View style={styles.transactionsList}>
            {earningsHistory.map((item: any) => {
              const statusStyle = statusColor(item.status);
              return (
                <View key={item.id} style={styles.transactionCard}>
                  <View style={styles.transactionContent}>
                    <View style={styles.transactionIcon}>
                      <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
                    </View>
                    <View style={styles.transactionInfo}>
                      <Text style={styles.transactionRestaurant} numberOfLines={1}>
                        {item.order?.restaurant?.businessName || 'Delivery'}
                      </Text>
                      <Text style={styles.transactionDetails} numberOfLines={1}>
                        {item.order?.customerName || '—'}
                        {item.order?.deliveryAddress ? ` · ${item.order.deliveryAddress}` : ''}
                      </Text>
                      <Text style={styles.transactionTime}>
                        {new Date(item.createdAt).toLocaleString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric',
                          hour: '2-digit', minute: '2-digit'
                        })}
                      </Text>
                    </View>
                    <View style={styles.transactionRight}>
                      <Text style={styles.transactionAmount}>₹{item.totalAmount}</Text>
                      {item.bonusAmount > 0 && (
                        <Text style={styles.transactionBonus}>+₹{item.bonusAmount} bonus</Text>
                      )}
                      <View style={[styles.transactionStatus, { backgroundColor: statusStyle.bg }]}>
                        <Text style={[styles.transactionStatusText, { color: statusStyle.text }]}>
                          {item.status}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={48} color={Colors.textSecondary} />
            <Text style={styles.emptyTitle}>No transactions yet</Text>
            <Text style={styles.emptySubtitle}>Complete deliveries to see your earnings here</Text>
          </View>
        )}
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
    gap: 20,
  },
  header: {
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  timeRangeTabs: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#fff',
    padding: 6,
    borderRadius: 12,
  },
  timeTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  timeTabActive: {
    backgroundColor: Colors.text,
  },
  timeTabText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 1.5,
  },
  timeTabTextActive: {
    color: '#fff',
  },
  balanceCard: {
    backgroundColor: Colors.success,
    borderRadius: 24,
    padding: 24,
    shadowColor: Colors.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  balanceInfo: {
    flex: 1,
  },
  balanceLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.8)',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 40,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  balanceDeliveries: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  balanceIcon: {
    width: 64,
    height: 64,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginBottom: 16,
  },
  balanceStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  balanceStat: {
    alignItems: 'center',
  },
  balanceStatLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  balanceStatValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#fff',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    width: '48%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  metricIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  chartSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  chartPeak: {
    alignItems: 'flex-end',
  },
  chartPeakLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  chartPeakValue: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.success,
  },
  chart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    height: 140,
    gap: 4,
  },
  chartBar: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  chartBarContainer: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
  },
  chartBarFill: {
    backgroundColor: Colors.success,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 4,
  },
  chartBarValue: {
    fontSize: 9,
    fontWeight: '700',
    color: '#fff',
  },
  chartBarLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
  },
  transactionsSection: {
    marginBottom: 20,
  },
  transactionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  transactionsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  transactionsCount: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  transactionsList: {
    gap: 12,
  },
  transactionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  transactionContent: {
    flexDirection: 'row',
    gap: 12,
  },
  transactionIcon: {
    width: 44,
    height: 44,
    backgroundColor: `${Colors.success}15`,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transactionInfo: {
    flex: 1,
  },
  transactionRestaurant: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  transactionDetails: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  transactionTime: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.success,
    marginBottom: 4,
  },
  transactionBonus: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.warning,
    marginBottom: 8,
  },
  transactionStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  transactionStatusText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  emptyState: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 48,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});

export default EarningsScreen;
