import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  RefreshControl, ActivityIndicator, StyleSheet,
} from 'react-native';
import { IndianRupee, TrendingUp, ShoppingBag } from 'lucide-react-native';
import { useEarnings } from '@/hooks';
import { COLORS } from '@/constants/colors';

const PERIODS = [
  { key: 'week',  label: 'This Week' },
  { key: 'month', label: 'This Month' },
  { key: 'year',  label: 'This Year' },
] as const;

export default function EarningsScreen() {
  const { earnings, loading, period, setPeriod, refetch } = useEarnings();

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} />}
    >
      <Text style={styles.title}>Earnings</Text>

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
          <View style={styles.summaryRow}>
            <View style={[styles.summaryCard, { backgroundColor: COLORS.primary }]}>
              <IndianRupee size={24} color="#fff" />
              <Text style={styles.summaryValue}>₹{earnings?.totalRevenue ?? 0}</Text>
              <Text style={styles.summaryLabel}>Total Revenue</Text>
            </View>
            <View style={[styles.summaryCard, { backgroundColor: '#10B981' }]}>
              <ShoppingBag size={24} color="#fff" />
              <Text style={styles.summaryValue}>{earnings?.totalOrders ?? 0}</Text>
              <Text style={styles.summaryLabel}>Total Orders</Text>
            </View>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: '#8B5CF6', marginHorizontal: 16, marginBottom: 16 }]}>
            <TrendingUp size={24} color="#fff" />
            <Text style={styles.summaryValue}>₹{earnings?.avgOrderValue ?? 0}</Text>
            <Text style={styles.summaryLabel}>Avg Order Value</Text>
          </View>

          {earnings?.payouts?.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Payout History</Text>
              {earnings.payouts.map((p: any) => (
                <View key={p.id} style={styles.payoutRow}>
                  <View>
                    <Text style={styles.payoutDate}>{new Date(p.createdAt).toLocaleDateString()}</Text>
                    <Text style={styles.payoutStatus}>{p.status}</Text>
                  </View>
                  <Text style={styles.payoutAmount}>₹{p.amount}</Text>
                </View>
              ))}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  title: { fontSize: 24, fontWeight: '800', color: '#111827', padding: 20, paddingTop: 60 },
  periodRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 16 },
  periodBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: '#fff', alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB' },
  periodBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  periodText: { fontSize: 12, fontWeight: '600', color: '#6B7280' },
  periodTextActive: { color: '#fff' },
  summaryRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 12, marginBottom: 12 },
  summaryCard: { flex: 1, borderRadius: 16, padding: 20, alignItems: 'center', gap: 8 },
  summaryValue: { fontSize: 22, fontWeight: '800', color: '#fff' },
  summaryLabel: { fontSize: 12, color: 'rgba(255,255,255,0.8)', fontWeight: '500' },
  section: { backgroundColor: '#fff', margin: 16, borderRadius: 16, padding: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#111827', marginBottom: 12 },
  payoutRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  payoutDate: { fontSize: 14, fontWeight: '600', color: '#111827' },
  payoutStatus: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  payoutAmount: { fontSize: 16, fontWeight: '800', color: '#10B981' },
});
