import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { fetchStats } from '../../../store/slices/riderSlice';
import Colors from '../../../constants/Colors';

const TIER_CONFIG: Record<string, { bg: string; text: string; badge: string }> = {
  Bronze:   { bg: '#92400E', text: '#FCD34D', badge: '#D97706' },
  Silver:   { bg: '#475569', text: '#CBD5E1', badge: '#64748B' },
  Gold:     { bg: '#D97706', text: '#FEF3C7', badge: '#F59E0B' },
  Platinum: { bg: '#0891B2', text: '#A5F3FC', badge: '#06B6D4' },
};

const StatsScreen = () => {
  const dispatch = useAppDispatch();
  const { performanceStats, statsLoading } = useAppSelector(s => s.rider);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    dispatch(fetchStats());
  }, []);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await dispatch(fetchStats());
    setRefreshing(false);
  }, []);

  if (statsLoading || !performanceStats) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading your stats...</Text>
      </View>
    );
  }

  const { overview, performance, tier, chart } = performanceStats;
  const tierStyle = TIER_CONFIG[tier.current] || TIER_CONFIG['Bronze'];

  const metrics = [
    {
      label: 'Completion Rate',
      value: `${performance.completionRate}%`,
      sub: `${performance.deliveredCount} delivered`,
      icon: 'checkmark-circle',
      color: Colors.success,
    },
    {
      label: 'Total Deliveries',
      value: overview.totalDeliveries,
      sub: `${performance.weekDeliveries} this week`,
      icon: 'cube',
      color: '#2563EB',
    },
    {
      label: 'Avg per Delivery',
      value: `₹${overview.avgPerDelivery}`,
      sub: `₹${Math.round(overview.totalEarnings).toLocaleString('en-IN')} total`,
      icon: 'cash',
      color: Colors.warning,
    },
    {
      label: 'Customer Rating',
      value: overview.rating > 0 ? overview.rating.toFixed(2) : 'N/A',
      sub: `${overview.totalRatings} ratings`,
      icon: 'star',
      color: '#F59E0B',
    },
  ];

  const maxCount = Math.max(...chart.last7Days.map((d: any) => d.count), 1);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Performance Stats</Text>
        <Text style={styles.subtitle}>Analyze your efficiency and growth</Text>
      </View>

      <View style={[styles.tierCard, { backgroundColor: tierStyle.bg }]}>
        <View style={styles.tierHeader}>
          <View style={styles.tierInfo}>
            <View style={styles.tierBadgeRow}>
              <Ionicons name="trophy" size={16} color={tierStyle.text} />
              <Text style={[styles.tierBadgeText, { color: tierStyle.text }]}>
                ELITE PARTNER STATUS
              </Text>
            </View>
            <Text style={styles.tierTitle}>{tier.current} Tier</Text>
            <Text style={styles.tierSubtitle}>
              {tier.current === 'Platinum'
                ? 'You have reached the highest tier!'
                : `${tier.target - overview.totalDeliveries} more deliveries to ${tier.next}`
              }
            </Text>
          </View>
          <View style={styles.tierIcon}>
            <Ionicons name="trending-up" size={28} color="#fff" />
          </View>
        </View>

        <View style={styles.tierProgress}>
          <View style={styles.tierProgressLabels}>
            <Text style={styles.tierProgressLabel}>Progress to {tier.next}</Text>
            <Text style={styles.tierProgressLabel}>
              {overview.totalDeliveries} / {tier.target} deliveries
            </Text>
          </View>
          <View style={styles.tierProgressBar}>
            <View style={[styles.tierProgressFill, { width: `${Math.min(tier.progress, 100)}%` }]} />
          </View>
        </View>

        <View style={styles.tierStats}>
          <View style={styles.tierStat}>
            <Text style={styles.tierStatLabel}>This Week</Text>
            <Text style={styles.tierStatValue}>{performance.weekDeliveries}</Text>
          </View>
          <View style={styles.tierStatDivider} />
          <View style={styles.tierStat}>
            <Text style={styles.tierStatLabel}>Completion</Text>
            <Text style={styles.tierStatValue}>{performance.completionRate}%</Text>
          </View>
          <View style={styles.tierStatDivider} />
          <View style={styles.tierStat}>
            <Text style={styles.tierStatLabel}>Rating</Text>
            <Text style={styles.tierStatValue}>
              {overview.rating > 0 ? overview.rating.toFixed(1) : '—'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.metricsGrid}>
        {metrics.map((metric) => (
          <View key={metric.label} style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: `${metric.color}15` }]}>
              <Ionicons name={metric.icon as any} size={18} color={metric.color} />
            </View>
            <Text style={styles.metricLabel}>{metric.label}</Text>
            <Text style={styles.metricValue}>{metric.value}</Text>
            <Text style={styles.metricSub}>{metric.sub}</Text>
          </View>
        ))}
      </View>

      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <View>
            <Text style={styles.chartTitle}>Orders Completed</Text>
            <Text style={styles.chartSubtitle}>Last 7 days performance</Text>
          </View>
          <View style={styles.chartBadge}>
            <Ionicons name="bar-chart" size={12} color={Colors.success} />
            <Text style={styles.chartBadgeText}>Total: {chart.weekTotal}</Text>
          </View>
        </View>

        {chart.weekTotal === 0 ? (
          <View style={styles.chartEmpty}>
            <Ionicons name="cube-outline" size={40} color={Colors.textSecondary} />
            <Text style={styles.chartEmptyText}>No deliveries in the last 7 days</Text>
          </View>
        ) : (
          <View style={styles.chart}>
            {chart.last7Days.map((stat: any) => {
              const heightPct = maxCount > 0 ? (stat.count / maxCount) * 100 : 0;
              const isToday = stat.day === 'Today';
              return (
                <View key={stat.day} style={styles.chartBar}>
                  <View style={styles.chartBarContainer}>
                    <View
                      style={[
                        styles.chartBarFill,
                        {
                          height: `${Math.max(heightPct, stat.count > 0 ? 6 : 0)}%`,
                          backgroundColor: isToday ? Colors.primary : Colors.lightGray
                        }
                      ]}
                    />
                  </View>
                  <Text style={[styles.chartBarLabel, isToday && { color: Colors.primary }]}>
                    {stat.day}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </View>

      <View style={styles.memberCard}>
        <View style={styles.memberIcon}>
          <Ionicons name="flash" size={26} color={Colors.primary} />
        </View>
        <View style={styles.memberInfo}>
          <Text style={styles.memberLabel}>Partner Since</Text>
          <Text style={styles.memberValue}>
            {new Date(overview.memberSince).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'long', year: 'numeric'
            })}
          </Text>
        </View>
        <View style={styles.memberEarnings}>
          <Text style={styles.memberEarningsLabel}>All Time</Text>
          <Text style={styles.memberEarningsValue}>
            ₹{Math.round(overview.totalEarnings).toLocaleString('en-IN')}
          </Text>
        </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '600',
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
  tierCard: {
    borderRadius: 32,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  tierHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  tierInfo: {
    flex: 1,
  },
  tierBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  tierBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  tierTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  tierSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  tierIcon: {
    width: 56,
    height: 56,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  tierProgress: {
    marginBottom: 24,
  },
  tierProgressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  tierProgressLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  tierProgressBar: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    overflow: 'hidden',
  },
  tierProgressFill: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 20,
  },
  tierStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  tierStat: {
    alignItems: 'center',
  },
  tierStatLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.6)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  tierStatValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
  },
  tierStatDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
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
    marginBottom: 2,
  },
  metricSub: {
    fontSize: 10,
    color: Colors.textSecondary,
  },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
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
    alignItems: 'flex-start',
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
  chartBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: `${Colors.success}15`,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: `${Colors.success}30`,
  },
  chartBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.success,
  },
  chartEmpty: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  chartEmptyText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginTop: 12,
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
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  chartBarLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
  },
  memberCard: {
    backgroundColor: Colors.text,
    borderRadius: 24,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  memberIcon: {
    width: 56,
    height: 56,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  memberInfo: {
    flex: 1,
  },
  memberLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  memberValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  memberEarnings: {
    alignItems: 'flex-end',
  },
  memberEarningsLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  memberEarningsValue: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.success,
  },
});

export default StatsScreen;
