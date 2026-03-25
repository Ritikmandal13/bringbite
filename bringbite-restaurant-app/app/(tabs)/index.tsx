import { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, RefreshControl, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Settings, ShoppingBag, IndianRupee, Clock, Star, TrendingUp, ArrowUp, ArrowDown } from 'lucide-react-native';
import { useAppSelector } from '../../store/hooks';
import { Colors } from '../../constants/colors';
import api from '../../services/api';

const TIME_RANGES = ['Today', 'Week', 'Month'] as const;
type TimeRange = typeof TIME_RANGES[number];

export default function DashboardScreen() {
  const router = useRouter();
  const { restaurant } = useAppSelector((s) => s.auth);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const [togglingStatus, setTogglingStatus] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>('Today');
  const [data, setData] = useState({
    stats: { totalOrders: 0, todayOrders: 0, totalRevenue: 0, activeMenuItems: 0, weeklyOrders: 0, monthlyOrders: 0, weeklyRevenue: 0, monthlyRevenue: 0 },
    recentOrders: [] as any[],
    bestSellers: [] as any[],
  });

  const fetchData = async () => {
    try {
      const [statsRes, recentRes, bestRes] = await Promise.all([
        api.get('/restaurant/dashboard/stats'),
        api.get('/restaurant/dashboard/recent-orders'),
        api.get('/restaurant/dashboard/best-sellers'),
      ]);
      const statsData = statsRes.data.data;
      setData({
        stats: statsData,
        recentOrders: recentRes.data.data,
        bestSellers: bestRes.data.data,
      });
      if (statsData.isOpen !== undefined) setIsOpen(statsData.isOpen);
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const toggleStoreStatus = async () => {
    setTogglingStatus(true);
    try {
      await api.patch('/restaurant/settings/toggle-status');
      setIsOpen((prev) => !prev);
    } catch (e) {
      Alert.alert('Error', 'Failed to update store status');
    } finally {
      setTogglingStatus(false);
    }
  };

  const getStatsByRange = () => {
    const s = data.stats;
    if (timeRange === 'Today') return { orders: s.todayOrders, revenue: s.totalRevenue };
    if (timeRange === 'Week') return { orders: s.weeklyOrders || s.todayOrders * 7, revenue: s.weeklyRevenue || s.totalRevenue };
    return { orders: s.monthlyOrders || s.todayOrders * 30, revenue: s.monthlyRevenue || s.totalRevenue };
  };

  const rangeStats = getStatsByRange();

  const stats = [
    { label: timeRange === 'Today' ? "Today's Orders" : timeRange === 'Week' ? 'Weekly Orders' : 'Monthly Orders', value: String(rangeStats.orders), icon: ShoppingBag, color: Colors.primary, bg: Colors.primaryFaint },
    { label: 'Revenue', value: `₹${rangeStats.revenue.toLocaleString()}`, icon: IndianRupee, color: Colors.success, bg: Colors.successLight },
    { label: 'Total Orders', value: String(data.stats.totalOrders), icon: Clock, color: Colors.blue, bg: Colors.blueLight },
    { label: 'Menu Items', value: String(data.stats.activeMenuItems), icon: Star, color: Colors.warning, bg: Colors.warningLight },
  ];

  const ownerFirstName = restaurant?.ownerName?.split(' ')[0] || 'Chef';

  const getTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={Colors.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.name}>{ownerFirstName} 👋</Text>
          </View>
          <TouchableOpacity style={styles.settingsBtn} onPress={() => router.push('/settings')}>
            <Settings size={20} color={Colors.text} />
          </TouchableOpacity>
        </View>

        {/* Store Status Toggle */}
        <TouchableOpacity
          style={[styles.statusCard, {
            backgroundColor: isOpen ? Colors.successLight : Colors.errorLight,
            borderColor: isOpen ? '#A7F3D0' : '#FECACA',
          }]}
          onPress={toggleStoreStatus}
          disabled={togglingStatus}
        >
          <View style={[styles.dot, { backgroundColor: isOpen ? Colors.success : Colors.error }]} />
          <Text style={[styles.statusText, { color: isOpen ? '#065F46' : Colors.error }]}>
            {togglingStatus ? 'UPDATING...' : isOpen ? 'LIVE & ACCEPTING ORDERS' : 'OFFLINE / NOT ACCEPTING'}
          </Text>
          <Text style={[styles.statusHint, { color: isOpen ? '#065F46' : Colors.error }]}>Tap to toggle</Text>
        </TouchableOpacity>

        {/* Time Range Selector */}
        <View style={styles.rangeRow}>
          {TIME_RANGES.map((r) => (
            <TouchableOpacity
              key={r}
              style={[styles.rangeBtn, timeRange === r && styles.rangeBtnActive]}
              onPress={() => setTimeRange(r)}
            >
              <Text style={[styles.rangeBtnText, timeRange === r && styles.rangeBtnTextActive]}>{r}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stats Grid */}
        {loading ? (
          <ActivityIndicator color={Colors.primary} style={{ marginVertical: 32 }} />
        ) : (
          <View style={styles.statsGrid}>
            {stats.map((s) => (
              <View key={s.label} style={[styles.statCard, { backgroundColor: s.bg }]}>
                <View style={[styles.statIcon, { backgroundColor: s.color + '20' }]}>
                  <s.icon size={20} color={s.color} />
                </View>
                <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Recent Orders */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Orders</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/orders')}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          {data.recentOrders.length === 0 ? (
            <View style={styles.empty}>
              <ShoppingBag size={32} color={Colors.textMuted} />
              <Text style={styles.emptyText}>No orders yet</Text>
            </View>
          ) : (
            data.recentOrders.slice(0, 5).map((order: any) => (
              <TouchableOpacity
                key={order.id}
                style={styles.orderRow}
                onPress={() => router.push(`/order/${order.id}`)}
              >
                <View style={styles.orderLeft}>
                  <Text style={styles.orderId}>#{order.orderNumber || order.id?.slice(-6)}</Text>
                  <Text style={styles.orderCustomer}>{order.customerName} · {getTimeAgo(order.createdAt)}</Text>
                </View>
                <View style={styles.orderRight}>
                  <Text style={styles.orderAmount}>₹{order.totalAmount || order.total}</Text>
                  <View style={[styles.orderBadge, { backgroundColor: order.status === 'PENDING' ? '#FFF7ED' : Colors.successLight }]}>
                    <Text style={[styles.orderStatus, { color: order.status === 'PENDING' ? '#C2410C' : '#065F46' }]}>
                      {order.status}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Best Sellers */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Best Sellers</Text>
          {data.bestSellers.length === 0 ? (
            <View style={styles.empty}>
              <TrendingUp size={32} color={Colors.textMuted} />
              <Text style={styles.emptyText}>No data yet</Text>
            </View>
          ) : (
            data.bestSellers.slice(0, 5).map((item: any, idx: number) => (
              <View key={item.name} style={styles.sellerRow}>
                <View style={styles.sellerRank}>
                  <Text style={styles.sellerRankText}>{idx + 1}</Text>
                </View>
                <Text style={styles.sellerName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.sellerOrders}>{item.totalSold} orders</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.cream },
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  greeting: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  name: { fontSize: 26, fontWeight: '800', color: Colors.dark, marginTop: 2, letterSpacing: -0.5 },
  settingsBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  statusCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16, borderRadius: 20, marginBottom: 16, borderWidth: 1 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  statusText: { flex: 1, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  statusHint: { fontSize: 10, fontWeight: '600', opacity: 0.7 },
  rangeRow: { flexDirection: 'row', gap: 4, marginBottom: 20, backgroundColor: Colors.white, borderRadius: 16, padding: 4, borderWidth: 1, borderColor: Colors.border, alignSelf: 'flex-start' },
  rangeBtn: { paddingHorizontal: 20, paddingVertical: 9, borderRadius: 12 },
  rangeBtnActive: { backgroundColor: Colors.dark, shadowColor: Colors.dark, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 4 },
  rangeBtnText: { fontSize: 11, fontWeight: '700', color: Colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  rangeBtnTextActive: { color: Colors.white },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  statCard: { width: '47%', borderRadius: 20, padding: 16, gap: 8, borderWidth: 1, borderColor: 'transparent' },
  statIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  statLabel: { fontSize: 11, color: Colors.textSecondary, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.3 },
  section: { backgroundColor: Colors.white, borderRadius: 20, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: Colors.border },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: Colors.dark, textTransform: 'uppercase', letterSpacing: 1 },
  seeAll: { fontSize: 12, color: Colors.primary, fontWeight: '700' },
  orderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.border },
  orderLeft: { gap: 2 },
  orderId: { fontSize: 13, fontWeight: '700', color: Colors.dark },
  orderCustomer: { fontSize: 11, color: Colors.textSecondary },
  orderRight: { alignItems: 'flex-end', gap: 4 },
  orderAmount: { fontSize: 14, fontWeight: '800', color: Colors.dark },
  orderBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  orderStatus: { fontSize: 9, fontWeight: '700', letterSpacing: 0.5 },
  sellerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.border },
  sellerRank: { width: 28, height: 28, borderRadius: 8, backgroundColor: Colors.slate50, alignItems: 'center', justifyContent: 'center' },
  sellerRankText: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary },
  sellerName: { flex: 1, fontSize: 13, fontWeight: '600', color: Colors.dark },
  sellerOrders: { fontSize: 11, color: Colors.textSecondary, fontWeight: '500' },
  empty: { alignItems: 'center', paddingVertical: 24, gap: 8 },
  emptyText: { fontSize: 13, color: Colors.textMuted, fontWeight: '500' },
});
