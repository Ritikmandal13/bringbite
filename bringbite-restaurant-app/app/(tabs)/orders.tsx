import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, RefreshControl, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Search, RefreshCw, Phone, Package } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';

const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'New' },
  { key: 'preparing', label: 'Kitchen' },
  { key: 'ready', label: 'Ready' },
  { key: 'completed', label: 'Done' },
];

export default function OrdersScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');

  const fetchOrders = useCallback(async () => {
    try {
      const res = await api.get('/restaurant/orders');
      setOrders(res.data.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { fetchOrders(); }, []);

  const updateStatus = async (orderId: string, newStatus: string) => {
    try {
      await api.patch(`/restaurant/orders/${orderId}/status`, { status: newStatus.toUpperCase() });
      setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: newStatus } : o));
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to update');
    }
  };

  const filtered = orders.filter((o) => {
    const matchTab = activeTab === 'all' || o.status?.toLowerCase() === activeTab;
    const matchSearch = !search || o.orderNumber?.toLowerCase().includes(search.toLowerCase()) || o.customerName?.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const countFor = (key: string) => key === 'all' ? orders.length : orders.filter((o) => o.status?.toLowerCase() === key).length;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Orders</Text>
        <TouchableOpacity onPress={() => { setRefreshing(true); fetchOrders(); }} style={styles.refreshBtn}>
          <RefreshCw size={18} color={Colors.text} />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <Search size={16} color={Colors.textMuted} style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search order or customer..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Status Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll} contentContainerStyle={styles.tabs}>
        {STATUS_TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label} ({countFor(tab.key)})
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <ActivityIndicator color={Colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchOrders(); }} tintColor={Colors.primary} />}
        >
          {filtered.length === 0 ? (
            <View style={styles.empty}>
              <Package size={40} color={Colors.textMuted} />
              <Text style={styles.emptyText}>No orders found</Text>
            </View>
          ) : (
            filtered.map((order) => (
              <TouchableOpacity key={order.id} style={styles.card} onPress={() => router.push(`/order/${order.id}`)}>
                {/* Card Header */}
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.orderId}>#{order.orderNumber || order.id?.slice(-6)}</Text>
                    <Text style={styles.orderTime}>{new Date(order.createdAt || order.orderTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                  </View>
                  <View style={styles.cardHeaderRight}>
                    <Text style={styles.orderAmount}>₹{order.totalAmount || order.total}</Text>
                    <Badge status={order.status?.toLowerCase() || 'pending'} />
                  </View>
                </View>

                {/* Customer */}
                <View style={styles.customerRow}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{(order.customerName || 'C')[0]}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.customerName}>{order.customerName}</Text>
                    <Text style={styles.customerAddr} numberOfLines={1}>{order.deliveryAddress}</Text>
                  </View>
                  <TouchableOpacity style={styles.phoneBtn}>
                    <Phone size={16} color={Colors.primary} />
                  </TouchableOpacity>
                </View>

                {/* Items */}
                <View style={styles.itemsList}>
                  {(order.items || []).slice(0, 3).map((item: any, i: number) => (
                    <Text key={i} style={styles.itemText}>• {item.quantity || item.qty}x {item.name}</Text>
                  ))}
                  {(order.items || []).length > 3 && (
                    <Text style={styles.itemMore}>+{order.items.length - 3} more items</Text>
                  )}
                </View>

                {/* Actions */}
                {order.status?.toLowerCase() === 'pending' && (
                  <View style={styles.actions}>
                    <TouchableOpacity style={styles.rejectBtn} onPress={() => updateStatus(order.id, 'cancelled')}>
                      <Text style={styles.rejectText}>REJECT</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.acceptBtn} onPress={() => updateStatus(order.id, 'preparing')}>
                      <Text style={styles.acceptText}>ACCEPT ORDER</Text>
                    </TouchableOpacity>
                  </View>
                )}
                {order.status?.toLowerCase() === 'preparing' && (
                  <TouchableOpacity style={styles.readyBtn} onPress={() => updateStatus(order.id, 'ready')}>
                    <Package size={16} color={Colors.white} />
                    <Text style={styles.readyText}>MARK AS READY</Text>
                  </TouchableOpacity>
                )}
                {order.status?.toLowerCase() === 'ready' && (
                  <TouchableOpacity style={styles.doneBtn} onPress={() => updateStatus(order.id, 'completed')}>
                    <Text style={styles.doneBtnText}>CONFIRM HANDOVER</Text>
                  </TouchableOpacity>
                )}
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.dark },
  refreshBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, backgroundColor: Colors.white, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: Colors.border, marginBottom: 12 },
  searchInput: { flex: 1, fontSize: 13, color: Colors.text, fontWeight: '500' },
  tabsScroll: { maxHeight: 48 },
  tabs: { paddingHorizontal: 20, gap: 8, alignItems: 'center' },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border },
  tabActive: { backgroundColor: Colors.dark, borderColor: Colors.dark },
  tabText: { fontSize: 11, fontWeight: '700', color: Colors.textSecondary },
  tabTextActive: { color: Colors.white },
  list: { padding: 20, gap: 16, paddingBottom: 32 },
  card: { backgroundColor: Colors.white, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: Colors.border, gap: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  orderId: { fontSize: 16, fontWeight: '800', color: Colors.dark },
  orderTime: { fontSize: 11, color: Colors.textMuted, marginTop: 2 },
  cardHeaderRight: { alignItems: 'flex-end', gap: 4 },
  orderAmount: { fontSize: 18, fontWeight: '800', color: Colors.dark },
  customerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: Colors.background, borderRadius: 12, padding: 10 },
  avatar: { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.dark, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: Colors.white, fontWeight: '700', fontSize: 14 },
  customerName: { fontSize: 13, fontWeight: '700', color: Colors.dark },
  customerAddr: { fontSize: 11, color: Colors.textSecondary, marginTop: 1 },
  phoneBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  itemsList: { gap: 3 },
  itemText: { fontSize: 12, color: Colors.textSecondary, fontWeight: '500' },
  itemMore: { fontSize: 11, color: Colors.textMuted, fontStyle: 'italic' },
  actions: { flexDirection: 'row', gap: 10 },
  rejectBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: Colors.error, alignItems: 'center' },
  rejectText: { fontSize: 11, fontWeight: '800', color: Colors.error, letterSpacing: 0.5 },
  acceptBtn: { flex: 2, paddingVertical: 12, borderRadius: 12, backgroundColor: Colors.primary, alignItems: 'center' },
  acceptText: { fontSize: 11, fontWeight: '800', color: Colors.white, letterSpacing: 0.5 },
  readyBtn: { flexDirection: 'row', gap: 8, paddingVertical: 14, borderRadius: 12, backgroundColor: Colors.success, alignItems: 'center', justifyContent: 'center' },
  readyText: { fontSize: 11, fontWeight: '800', color: Colors.white, letterSpacing: 0.5 },
  doneBtn: { paddingVertical: 14, borderRadius: 12, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  doneBtnText: { fontSize: 11, fontWeight: '800', color: Colors.dark, letterSpacing: 0.5 },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 14, color: Colors.textMuted, fontWeight: '500' },
});
