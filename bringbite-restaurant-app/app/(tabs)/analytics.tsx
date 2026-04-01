import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TrendingUp, IndianRupee, ShoppingBag, Users, ArrowUp, ArrowDown } from 'lucide-react-native';
import { Colors } from '../../constants/colors';

const { width } = Dimensions.get('window');

const REVENUE_DATA = [
  { day: 'Mon', revenue: 12500 },
  { day: 'Tue', revenue: 15800 },
  { day: 'Wed', revenue: 18200 },
  { day: 'Thu', revenue: 16500 },
  { day: 'Fri', revenue: 21000 },
  { day: 'Sat', revenue: 24500 },
  { day: 'Sun', revenue: 16000 },
];

const TOP_ITEMS = [
  { name: 'Cheese Burger', orders: 124, revenue: 22320, pct: 36 },
  { name: 'Margherita Pizza', orders: 98, revenue: 44100, pct: 28 },
  { name: 'Chicken Biryani', orders: 76, revenue: 22800, pct: 22 },
  { name: 'Paneer Tikka', orders: 44, revenue: 14080, pct: 14 },
];

export default function AnalyticsScreen() {
  const [timeRange, setTimeRange] = useState('week');
  const maxRevenue = Math.max(...REVENUE_DATA.map((d) => d.revenue));
  const chartWidth = width - 80;

  const stats = [
    { label: 'Total Revenue', value: '₹1,24,500', change: '+12.5%', up: true, icon: IndianRupee },
    { label: 'Total Orders', value: '342', change: '+8.2%', up: true, icon: ShoppingBag },
    { label: 'New Customers', value: '89', change: '+15.3%', up: true, icon: Users },
    { label: 'Avg Order Value', value: '₹364', change: '-2.1%', up: false, icon: TrendingUp },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Analytics</Text>
          <View style={styles.rangePicker}>
            {['week', 'month', 'year'].map((r) => (
              <TouchableOpacity
                key={r}
                style={[styles.rangeBtn, timeRange === r && styles.rangeBtnActive]}
                onPress={() => setTimeRange(r)}
              >
                <Text style={[styles.rangeBtnText, timeRange === r && styles.rangeBtnTextActive]}>
                  {r.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {stats.map((s) => (
            <View key={s.label} style={styles.statCard}>
              <View style={styles.statTop}>
                <View style={styles.statIcon}>
                  <s.icon size={18} color={Colors.textSecondary} />
                </View>
                <View style={[styles.changeBadge, { backgroundColor: s.up ? Colors.successLight : Colors.errorLight }]}>
                  {s.up ? <ArrowUp size={10} color={Colors.success} /> : <ArrowDown size={10} color={Colors.error} />}
                  <Text style={[styles.changeText, { color: s.up ? Colors.success : Colors.error }]}>{s.change}</Text>
                </View>
              </View>
              <Text style={styles.statLabel}>{s.label}</Text>
              <Text style={styles.statValue}>{s.value}</Text>
            </View>
          ))}
        </View>

        {/* Revenue Chart */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.sectionTitle}>Revenue Overview</Text>
            <Text style={styles.chartTotal}>₹1,24,500</Text>
          </View>
          <View style={styles.chart}>
            {REVENUE_DATA.map((d) => {
              const barWidth = (chartWidth / REVENUE_DATA.length) - 8;
              const barHeight = (d.revenue / maxRevenue) * 120;
              return (
                <View key={d.day} style={styles.barWrapper}>
                  <Text style={styles.barValue}>₹{(d.revenue / 1000).toFixed(0)}k</Text>
                  <View style={[styles.bar, { width: barWidth, height: barHeight }]} />
                  <Text style={styles.barDay}>{d.day}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Top Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top Selling Items</Text>
          {TOP_ITEMS.map((item, idx) => (
            <View key={item.name} style={styles.topItem}>
              <View style={styles.topItemRank}>
                <Text style={styles.topItemRankText}>{idx + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.topItemHeader}>
                  <Text style={styles.topItemName}>{item.name}</Text>
                  <Text style={styles.topItemRevenue}>₹{item.revenue.toLocaleString()}</Text>
                </View>
                <Text style={styles.topItemOrders}>{item.orders} orders</Text>
                <View style={styles.progressBg}>
                  <View style={[styles.progressFill, { width: `${item.pct}%` }]} />
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Peak Hours */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Peak Hours</Text>
          {[
            { time: '12 PM – 2 PM', orders: 89, pct: 72 },
            { time: '7 PM – 9 PM', orders: 124, pct: 100 },
            { time: '9 PM – 11 PM', orders: 67, pct: 54 },
          ].map((slot) => (
            <View key={slot.time} style={styles.peakRow}>
              <Text style={styles.peakTime}>{slot.time}</Text>
              <View style={styles.peakBarBg}>
                <View style={[styles.peakBarFill, { width: `${slot.pct}%` }]} />
              </View>
              <Text style={styles.peakOrders}>{slot.orders}</Text>
            </View>
          ))}
        </View>

        {/* Ratings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Customer Ratings</Text>
          <View style={styles.ratingCenter}>
            <Text style={styles.ratingBig}>4.8</Text>
            <Text style={styles.ratingStars}>★★★★★</Text>
            <Text style={styles.ratingCount}>Based on 1,234 reviews</Text>
          </View>
          {[5, 4, 3, 2, 1].map((r) => {
            const pct = r === 5 ? 75 : r === 4 ? 15 : r === 3 ? 7 : r === 2 ? 2 : 1;
            return (
              <View key={r} style={styles.ratingRow}>
                <Text style={styles.ratingLabel}>{r}★</Text>
                <View style={styles.ratingBarBg}>
                  <View style={[styles.ratingBarFill, { width: `${pct}%` }]} />
                </View>
                <Text style={styles.ratingPct}>{pct}%</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 20, paddingBottom: 32, gap: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 28, fontWeight: '800', color: Colors.dark },
  rangePicker: { flexDirection: 'row', backgroundColor: Colors.white, borderRadius: 12, padding: 3, borderWidth: 1, borderColor: Colors.border },
  rangeBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 9 },
  rangeBtnActive: { backgroundColor: Colors.dark },
  rangeBtnText: { fontSize: 9, fontWeight: '700', color: Colors.textMuted, letterSpacing: 0.5 },
  rangeBtnTextActive: { color: Colors.white },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: { width: '47%', backgroundColor: Colors.white, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: Colors.border, gap: 6 },
  statTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  changeBadge: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6 },
  changeText: { fontSize: 9, fontWeight: '700' },
  statLabel: { fontSize: 10, color: Colors.textMuted, fontWeight: '600' },
  statValue: { fontSize: 20, fontWeight: '800', color: Colors.dark },
  chartCard: { backgroundColor: Colors.white, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: Colors.border },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  chartTotal: { fontSize: 18, fontWeight: '800', color: Colors.dark },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 160 },
  barWrapper: { alignItems: 'center', gap: 4 },
  barValue: { fontSize: 8, color: Colors.textMuted, fontWeight: '600' },
  bar: { backgroundColor: Colors.primary, borderRadius: 6 },
  barDay: { fontSize: 9, color: Colors.textMuted, fontWeight: '600' },
  section: { backgroundColor: Colors.white, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: Colors.border, gap: 12 },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: Colors.dark, textTransform: 'uppercase', letterSpacing: 0.3 },
  topItem: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  topItemRank: { width: 32, height: 32, borderRadius: 10, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  topItemRankText: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary },
  topItemHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  topItemName: { fontSize: 13, fontWeight: '700', color: Colors.dark },
  topItemRevenue: { fontSize: 12, fontWeight: '700', color: Colors.dark },
  topItemOrders: { fontSize: 10, color: Colors.textMuted, marginBottom: 4 },
  progressBg: { height: 6, backgroundColor: Colors.background, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 3 },
  peakRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  peakTime: { fontSize: 11, color: Colors.textSecondary, fontWeight: '500', width: 90 },
  peakBarBg: { flex: 1, height: 8, backgroundColor: Colors.background, borderRadius: 4, overflow: 'hidden' },
  peakBarFill: { height: '100%', backgroundColor: Colors.success, borderRadius: 4 },
  peakOrders: { fontSize: 11, fontWeight: '700', color: Colors.dark, width: 30, textAlign: 'right' },
  ratingCenter: { alignItems: 'center', paddingVertical: 8 },
  ratingBig: { fontSize: 48, fontWeight: '800', color: Colors.dark },
  ratingStars: { fontSize: 20, color: Colors.warning },
  ratingCount: { fontSize: 12, color: Colors.textMuted, marginTop: 4 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ratingLabel: { fontSize: 11, fontWeight: '600', color: Colors.textSecondary, width: 24 },
  ratingBarBg: { flex: 1, height: 8, backgroundColor: Colors.background, borderRadius: 4, overflow: 'hidden' },
  ratingBarFill: { height: '100%', backgroundColor: Colors.warning, borderRadius: 4 },
  ratingPct: { fontSize: 10, fontWeight: '600', color: Colors.textMuted, width: 32, textAlign: 'right' },
});
