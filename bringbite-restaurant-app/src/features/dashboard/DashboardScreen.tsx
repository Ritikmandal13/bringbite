import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  RefreshControl, ActivityIndicator, StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ShoppingBag, IndianRupee, Star, Clock, ChevronRight, TrendingUp } from 'lucide-react-native';
import { useDashboard, useOrders, useAuth, useSettings } from '@/hooks';
import { StatCard } from '@/components/ui/StatCard';
import { COLORS } from '@/constants/colors';

export default function DashboardScreen() {
  const router = useRouter();
  const { restaurant } = useAuth();
  const { stats, loading: statsLoading, refetch: refetchStats } = useDashboard();
  const { orders, loading: ordersLoading, refetch: refetchOrders } = useOrders('PENDING');
  const { settings, toggleStatus, toggling } = useSettings();

  const isLoading = statsLoading || ordersLoading;
  const refetch = () => { refetchStats(); refetchOrders(); };

  const isOpen = settings?.isOpen ?? true;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good morning 👋</Text>
          <Text style={styles.restaurantName}>{restaurant?.businessName || 'Restaurant'}</Text>
        </View>
        {/* Toggle Status Button */}
        <TouchableOpacity
          style={[styles.statusBtn, { backgroundColor: isOpen ? '#ECFDF5' : '#FEF2F2' }]}
          onPress={() => toggleStatus(!isOpen)}
          disabled={toggling}
        >
          <View style={[styles.statusDot, { backgroundColor: isOpen ? '#10B981' : '#EF4444' }]} />
          <Text style={[styles.statusText, { color: isOpen ? '#10B981' : '#EF4444' }]}>
            {toggling ? '...' : isOpen ? 'LIVE' : 'OFFLINE'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      {statsLoading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 20 }} />
      ) : (
        <View style={styles.statsGrid}>
          <StatCard icon={<ShoppingBag size={20} color={COLORS.primary} />} label="Today's Orders" value={stats?.todayOrders ?? 0} color={COLORS.primary} />
          <StatCard icon={<IndianRupee size={20} color="#10B981" />} label="Today's Revenue" value={`₹${stats?.todayRevenue ?? 0}`} color="#10B981" />
          <StatCard icon={<Star size={20} color="#F59E0B" />} label="Rating" value={stats?.rating ?? '—'} color="#F59E0B" />
          <StatCard icon={<Clock size={20} color="#8B5CF6" />} label="Pending" value={stats?.pendingOrders ?? 0} color="#8B5CF6" />
        </View>
      )}

      {/* Pending Orders */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Pending Orders</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/orders')}>
            <View style={styles.seeAll}>
              <Text style={styles.seeAllText}>See all</Text>
              <ChevronRight size={14} color={COLORS.primary} />
            </View>
          </TouchableOpacity>
        </View>

        {ordersLoading ? (
          <ActivityIndicator color={COLORS.primary} />
        ) : orders.length === 0 ? (
          <Text style={styles.emptyText}>No pending orders 🎉</Text>
        ) : (
          orders.slice(0, 3).map((order: any) => (
            <TouchableOpacity
              key={order.id}
              style={styles.orderRow}
              onPress={() => router.push(`/order/${order.id}`)}
            >
              <View>
                <Text style={styles.orderRowId}>#{order.id?.slice(-6).toUpperCase()}</Text>
                <Text style={styles.orderRowName}>{order.customerName}</Text>
              </View>
              <Text style={styles.orderRowAmount}>₹{order.totalAmount}</Text>
            </TouchableOpacity>
          ))
        )}
      </View>

      {/* Best Sellers */}
      {stats?.bestSellers?.length > 0 && (
        <View style={[styles.section, { marginBottom: 24 }]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Best Sellers</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/analytics')}>
              <View style={styles.seeAll}>
                <Text style={styles.seeAllText}>Analytics</Text>
                <ChevronRight size={14} color={COLORS.primary} />
              </View>
            </TouchableOpacity>
          </View>
          {stats.bestSellers.slice(0, 3).map((item: any, idx: number) => (
            <View key={item.id ?? idx} style={styles.bestSellerRow}>
              <View style={styles.bestSellerRank}>
                <Text style={styles.bestSellerRankText}>{idx + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.bestSellerName}>{item.name}</Text>
                <Text style={styles.bestSellerOrders}>{item.totalSold} orders</Text>
              </View>
              <TrendingUp size={16} color="#10B981" />
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 60, backgroundColor: '#fff' },
  greeting: { fontSize: 13, color: '#9CA3AF', fontWeight: '500' },
  restaurantName: { fontSize: 22, fontWeight: '800', color: '#111827', marginTop: 2 },
  statusBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 16, gap: 12 },
  section: { backgroundColor: '#fff', margin: 16, marginBottom: 0, borderRadius: 16, padding: 16 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#111827' },
  seeAll: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  seeAllText: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  orderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  orderRowId: { fontSize: 13, fontWeight: '700', color: '#111827' },
  orderRowName: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  orderRowAmount: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  emptyText: { color: '#9CA3AF', fontSize: 14, textAlign: 'center', paddingVertical: 16 },
  bestSellerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  bestSellerRank: { width: 28, height: 28, borderRadius: 8, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  bestSellerRankText: { fontSize: 12, fontWeight: '800', color: '#6B7280' },
  bestSellerName: { fontSize: 13, fontWeight: '700', color: '#111827' },
  bestSellerOrders: { fontSize: 11, color: '#9CA3AF', marginTop: 1 },
});
