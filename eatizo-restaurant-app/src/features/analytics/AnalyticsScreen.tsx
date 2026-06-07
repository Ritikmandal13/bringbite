import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  RefreshControl, ActivityIndicator, StyleSheet,
} from 'react-native';
import { TrendingUp, IndianRupee, ShoppingBag, Users, ArrowUp, ArrowDown } from 'lucide-react-native';
import { useAnalytics } from '@/hooks';
import { COLORS } from '@/constants/colors';

const PERIODS = [
  { key: 'week',  label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'year',  label: 'Year' },
] as const;

// Simple bar chart component
function BarChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <View style={chart.container}>
      {data.map(item => (
        <View key={item.label} style={chart.row}>
          <Text style={chart.label}>{item.label}</Text>
          <View style={chart.barBg}>
            <View style={[chart.bar, { width: `${(item.value / max) * 100}%` }]} />
          </View>
          <Text style={chart.value}>₹{item.value.toLocaleString()}</Text>
        </View>
      ))}
    </View>
  );
}

const chart = StyleSheet.create({
  container: { gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { width: 32, fontSize: 11, fontWeight: '700', color: '#9CA3AF' },
  barBg: { flex: 1, height: 28, backgroundColor: '#F3F4F6', borderRadius: 8, overflow: 'hidden' },
  bar: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 8, minWidth: 4 },
  value: { width: 64, fontSize: 11, fontWeight: '700', color: '#374151', textAlign: 'right' },
});

export default function AnalyticsScreen() {
  const { stats, topItems, loading, error, period, setPeriod, refetch } = useAnalytics();

  const statCards = [
    { label: 'Total Revenue', value: `₹${stats?.totalRevenue?.toLocaleString() ?? 0}`, change: stats?.revenueChange ?? '+0%', up: true, icon: IndianRupee, color: COLORS.primary },
    { label: 'Total Orders', value: stats?.totalOrders ?? 0, change: stats?.ordersChange ?? '+0%', up: true, icon: ShoppingBag, color: '#10B981' },
    { label: 'New Customers', value: stats?.newCustomers ?? 0, change: stats?.customersChange ?? '+0%', up: true, icon: Users, color: '#3B82F6' },
    { label: 'Avg Order Value', value: `₹${stats?.avgOrderValue ?? 0}`, change: stats?.avgChange ?? '0%', up: false, icon: TrendingUp, color: '#F59E0B' },
  ];

  const revenueChartData = stats?.revenueByDay ?? [
    { label: 'Mon', value: 0 }, { label: 'Tue', value: 0 }, { label: 'Wed', value: 0 },
    { label: 'Thu', value: 0 }, { label: 'Fri', value: 0 }, { label: 'Sat', value: 0 }, { label: 'Sun', value: 0 },
  ];

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Analytics</Text>
        <Text style={styles.subtitle}>Performance Insights</Text>
      </View>

      {/* Period Selector */}
      <View style={styles.periodRow}>
        {PERIODS.map(p => (
          <TouchableOpacity
            key={p.key}
            style={[styles.periodBtn, period === p.key && styles.periodBtnActive]}
            onPress={() => setPeriod(p.key)}
          >
            <Text style={[styles.periodText, period === p.key && styles.periodTextActive]}>
              {p.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <>
          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            {statCards.map(card => (
              <View key={card.label} style={styles.statCard}>
                <View style={styles.statCardHeader}>
                  <View style={[styles.statIcon, { backgroundColor: card.color + '15' }]}>
                    <card.icon size={18} color={card.color} />
                  </View>
                  <View style={[styles.changeBadge, { backgroundColor: card.up ? '#ECFDF5' : '#FEF2F2' }]}>
                    {card.up
                      ? <ArrowUp size={10} color="#10B981" />
                      : <ArrowDown size={10} color="#EF4444" />
                    }
                    <Text style={[styles.changeText, { color: card.up ? '#10B981' : '#EF4444' }]}>
                      {card.change}
                    </Text>
                  </View>
                </View>
                <Text style={styles.statValue}>{card.value}</Text>
                <Text style={styles.statLabel}>{card.label}</Text>
              </View>
            ))}
          </View>

          {/* Revenue Chart */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Revenue Overview</Text>
            <Text style={styles.sectionSub}>Daily performance</Text>
            <View style={{ marginTop: 16 }}>
              <BarChart data={revenueChartData} />
            </View>
          </View>

          {/* Top Selling Items */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Top Selling Items</Text>
            {topItems.length === 0 ? (
              <Text style={styles.emptyText}>No data yet</Text>
            ) : (
              topItems.slice(0, 5).map((item: any, idx: number) => {
                const max = topItems[0]?.totalSold || 1;
                const pct = Math.round((item.totalSold / max) * 100);
                return (
                  <View key={item.id ?? idx} style={styles.topItem}>
                    <View style={styles.topItemHeader}>
                      <View style={styles.topItemRank}>
                        <Text style={styles.topItemRankText}>{idx + 1}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.topItemName}>{item.name}</Text>
                        <Text style={styles.topItemOrders}>{item.totalSold} orders</Text>
                      </View>
                      <Text style={styles.topItemRevenue}>₹{(item.totalSold * (item.price ?? 150)).toLocaleString()}</Text>
                    </View>
                    <View style={styles.progressBg}>
                      <View style={[styles.progressBar, { width: `${pct}%` }]} />
                    </View>
                  </View>
                );
              })
            )}
          </View>

          {/* Peak Hours */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Peak Hours</Text>
            {(stats?.peakHours ?? [
              { time: '12:00 PM - 2:00 PM', orders: 0, pct: 60 },
              { time: '7:00 PM - 9:00 PM',  orders: 0, pct: 100 },
              { time: '9:00 PM - 11:00 PM', orders: 0, pct: 70 },
            ]).map((slot: any) => (
              <View key={slot.time} style={styles.peakRow}>
                <View style={styles.peakInfo}>
                  <Text style={styles.peakTime}>{slot.time}</Text>
                  <Text style={styles.peakOrders}>{slot.orders} orders</Text>
                </View>
                <View style={styles.progressBg}>
                  <View style={[styles.progressBar, { width: `${slot.pct}%`, backgroundColor: '#10B981' }]} />
                </View>
              </View>
            ))}
          </View>

          {/* Ratings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Customer Ratings</Text>
            <View style={styles.ratingCenter}>
              <Text style={styles.ratingBig}>{stats?.avgRating ?? '4.8'}</Text>
              <Text style={styles.ratingStars}>★★★★★</Text>
              <Text style={styles.ratingCount}>Based on {stats?.totalReviews ?? 0} reviews</Text>
            </View>
            {[5, 4, 3, 2, 1].map(star => {
              const pct = star === 5 ? 75 : star === 4 ? 15 : star === 3 ? 7 : star === 2 ? 2 : 1;
              return (
                <View key={star} style={styles.ratingRow}>
                  <Text style={styles.ratingLabel}>{star}★</Text>
                  <View style={styles.progressBg}>
                    <View style={[styles.progressBar, { width: `${pct}%`, backgroundColor: '#F59E0B' }]} />
                  </View>
                  <Text style={styles.ratingPct}>{pct}%</Text>
                </View>
              );
            })}
          </View>

          {/* Order Sources */}
          <View style={[styles.section, { marginBottom: 32 }]}>
            <Text style={styles.sectionTitle}>Order Sources</Text>
            {[
              { source: 'Mobile App', pct: 68, color: COLORS.primary },
              { source: 'Website',    pct: 26, color: '#10B981' },
              { source: 'Phone',      pct: 6,  color: '#F59E0B' },
            ].map(s => (
              <View key={s.source} style={styles.sourceRow}>
                <View style={styles.sourceInfo}>
                  <Text style={styles.sourceName}>{s.source}</Text>
                  <Text style={styles.sourcePct}>{s.pct}%</Text>
                </View>
                <View style={styles.progressBg}>
                  <View style={[styles.progressBar, { width: `${s.pct}%`, backgroundColor: s.color }]} />
                </View>
              </View>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { padding: 20, paddingTop: 60, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  title: { fontSize: 28, fontWeight: '800', color: '#111827' },
  subtitle: { fontSize: 11, fontWeight: '700', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 1, marginTop: 2 },
  periodRow: { flexDirection: 'row', margin: 16, gap: 8 },
  periodBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: '#fff', alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB' },
  periodBtnActive: { backgroundColor: '#111827', borderColor: '#111827' },
  periodText: { fontSize: 12, fontWeight: '700', color: '#6B7280' },
  periodTextActive: { color: '#fff' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 12, marginBottom: 4 },
  statCard: { width: '47%', backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 8, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  statCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  changeBadge: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 6, paddingVertical: 3, borderRadius: 8 },
  changeText: { fontSize: 10, fontWeight: '700' },
  statValue: { fontSize: 22, fontWeight: '800', color: '#111827' },
  statLabel: { fontSize: 11, color: '#9CA3AF', fontWeight: '600' },
  section: { backgroundColor: '#fff', margin: 16, marginBottom: 0, borderRadius: 16, padding: 16, gap: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#111827' },
  sectionSub: { fontSize: 11, color: '#9CA3AF', fontWeight: '600', marginTop: -4 },
  emptyText: { color: '#9CA3AF', fontSize: 13, textAlign: 'center', paddingVertical: 12 },
  topItem: { gap: 8, paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  topItemHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  topItemRank: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  topItemRankText: { fontSize: 13, fontWeight: '800', color: '#6B7280' },
  topItemName: { fontSize: 13, fontWeight: '700', color: '#111827' },
  topItemOrders: { fontSize: 11, color: '#9CA3AF', marginTop: 1 },
  topItemRevenue: { fontSize: 13, fontWeight: '800', color: '#111827' },
  progressBg: { height: 8, backgroundColor: '#F3F4F6', borderRadius: 4, overflow: 'hidden' },
  progressBar: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 4, minWidth: 4 },
  peakRow: { gap: 6, paddingVertical: 6, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  peakInfo: { flexDirection: 'row', justifyContent: 'space-between' },
  peakTime: { fontSize: 13, fontWeight: '600', color: '#374151' },
  peakOrders: { fontSize: 13, fontWeight: '700', color: '#111827' },
  ratingCenter: { alignItems: 'center', paddingVertical: 12 },
  ratingBig: { fontSize: 48, fontWeight: '800', color: '#111827' },
  ratingStars: { fontSize: 20, color: '#F59E0B', letterSpacing: 2 },
  ratingCount: { fontSize: 12, color: '#9CA3AF', marginTop: 4 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  ratingLabel: { width: 28, fontSize: 12, fontWeight: '700', color: '#6B7280' },
  ratingPct: { width: 36, fontSize: 11, fontWeight: '700', color: '#9CA3AF', textAlign: 'right' },
  sourceRow: { gap: 6, paddingVertical: 6, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  sourceInfo: { flexDirection: 'row', justifyContent: 'space-between' },
  sourceName: { fontSize: 13, fontWeight: '600', color: '#374151' },
  sourcePct: { fontSize: 13, fontWeight: '700', color: '#111827' },
});
