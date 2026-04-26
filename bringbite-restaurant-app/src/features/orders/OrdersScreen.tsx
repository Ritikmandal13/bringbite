import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  RefreshControl, ActivityIndicator, StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Clock, CheckCircle, Package } from 'lucide-react-native';
import { useOrders } from '@/hooks';
import { COLORS } from '@/constants/colors';

const STATUS_TABS = [
  { key: undefined,   label: 'All' },
  { key: 'PENDING',   label: 'Pending' },
  { key: 'ACCEPTED',  label: 'Accepted' },
  { key: 'PREPARING', label: 'Preparing' },
  { key: 'READY',     label: 'Ready' },
  { key: 'COMPLETED', label: 'Done' },
] as const;

const STATUS_COLOR: Record<string, string> = {
  PENDING:   '#F59E0B',
  ACCEPTED:  '#3B82F6',
  PREPARING: '#8B5CF6',
  READY:     '#10B981',
  COMPLETED: '#6B7280',
  CANCELLED: '#EF4444',
};

export default function OrdersScreen() {
  const router = useRouter();
  const [activeStatus, setActiveStatus] = useState<string | undefined>(undefined);
  const { orders, loading, error, refetch, updateStatus, updating } = useOrders(activeStatus);

  const renderOrder = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/order/${item.id}`)}
      activeOpacity={0.8}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.orderId}>#{item.id?.slice(-6).toUpperCase()}</Text>
        <View style={[styles.badge, { backgroundColor: STATUS_COLOR[item.status] + '20' }]}>
          <Text style={[styles.badgeText, { color: STATUS_COLOR[item.status] }]}>
            {item.status}
          </Text>
        </View>
      </View>

      <Text style={styles.customerName}>{item.customerName}</Text>
      <Text style={styles.address} numberOfLines={1}>{item.customerAddress}</Text>

      <View style={styles.cardFooter}>
        <Text style={styles.amount}>₹{item.totalAmount}</Text>
        <View style={styles.actions}>
          {item.status === 'PENDING' && (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#10B981' }]}
              onPress={() => updateStatus(item.id, 'ACCEPTED')}
              disabled={updating}
            >
              <CheckCircle size={14} color="#fff" />
              <Text style={styles.actionText}>Accept</Text>
            </TouchableOpacity>
          )}
          {item.status === 'ACCEPTED' && (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#8B5CF6' }]}
              onPress={() => updateStatus(item.id, 'PREPARING')}
              disabled={updating}
            >
              <Clock size={14} color="#fff" />
              <Text style={styles.actionText}>Preparing</Text>
            </TouchableOpacity>
          )}
          {item.status === 'PREPARING' && (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#3B82F6' }]}
              onPress={() => updateStatus(item.id, 'READY')}
              disabled={updating}
            >
              <Package size={14} color="#fff" />
              <Text style={styles.actionText}>Ready</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        horizontal
        data={STATUS_TABS}
        keyExtractor={i => i.label}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabs}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.tab, activeStatus === item.key && styles.tabActive]}
            onPress={() => setActiveStatus(item.key)}
          >
            <Text style={[styles.tabText, activeStatus === item.key && styles.tabTextActive]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        )}
      />

      {loading && orders.length === 0 ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={refetch} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={i => i.id}
          renderItem={renderOrder}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} />}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>No orders found</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  tabs: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  tab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: '#E5E7EB' },
  tabActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabText: { fontSize: 13, fontWeight: '600', color: '#6B7280' },
  tabTextActive: { color: '#fff' },
  list: { padding: 16, gap: 12 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  orderId: { fontSize: 15, fontWeight: '800', color: '#111827' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  customerName: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 2 },
  address: { fontSize: 12, color: '#9CA3AF', marginBottom: 12 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  amount: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  actions: { flexDirection: 'row', gap: 8 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  actionText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  errorText: { color: '#EF4444', fontSize: 14, marginBottom: 12 },
  retryBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  retryText: { color: '#fff', fontWeight: '700' },
  emptyText: { color: '#9CA3AF', fontSize: 15 },
});
