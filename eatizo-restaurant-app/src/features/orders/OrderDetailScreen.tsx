import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, MapPin, Phone, Clock } from 'lucide-react-native';
import { useOrderDetail, useOrders } from '@/hooks';
import { COLORS } from '@/constants/colors';

const STATUS_FLOW = ['PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'COMPLETED'];

const STATUS_COLOR: Record<string, string> = {
  PENDING:   '#F59E0B',
  ACCEPTED:  '#3B82F6',
  PREPARING: '#8B5CF6',
  READY:     '#10B981',
  COMPLETED: '#6B7280',
  CANCELLED: '#EF4444',
};

interface Props {
  id: string;
}

export default function OrderDetailScreen({ id }: Props) {
  const router = useRouter();
  const { order, loading, error, refetch } = useOrderDetail(id);
  const { updateStatus, updating } = useOrders();

  const nextStatus = order
    ? STATUS_FLOW[STATUS_FLOW.indexOf(order.status) + 1]
    : null;

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );

  if (error || !order) return (
    <View style={styles.center}>
      <Text style={styles.errorText}>{error || 'Order not found'}</Text>
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Text style={styles.backBtnText}>Go Back</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backIcon}>
          <ChevronLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order #{id?.slice(-6).toUpperCase()}</Text>
        <View style={[styles.badge, { backgroundColor: STATUS_COLOR[order.status] + '20' }]}>
          <Text style={[styles.badgeText, { color: STATUS_COLOR[order.status] }]}>
            {order.status}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Customer</Text>
          <View style={styles.infoRow}>
            <Phone size={16} color="#6B7280" />
            <Text style={styles.infoText}>{order.customerName} · {order.customerPhone}</Text>
          </View>
          <View style={styles.infoRow}>
            <MapPin size={16} color="#6B7280" />
            <Text style={styles.infoText}>{order.customerAddress}</Text>
          </View>
          <View style={styles.infoRow}>
            <Clock size={16} color="#6B7280" />
            <Text style={styles.infoText}>{new Date(order.createdAt).toLocaleString()}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Items</Text>
          {order.order_items?.map((item: any) => (
            <View key={item.id} style={styles.itemRow}>
              <View style={styles.itemLeft}>
                <Text style={styles.itemQty}>{item.quantity}×</Text>
                <Text style={styles.itemName}>{item.name}</Text>
              </View>
              <Text style={styles.itemPrice}>₹{item.subtotal}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bill</Text>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Subtotal</Text>
            <Text style={styles.billValue}>₹{order.subtotal}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery</Text>
            <Text style={styles.billValue}>₹{order.deliveryCharge}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Tax</Text>
            <Text style={styles.billValue}>₹{order.tax}</Text>
          </View>
          <View style={[styles.billRow, styles.billTotal]}>
            <Text style={styles.billTotalLabel}>Total</Text>
            <Text style={styles.billTotalValue}>₹{order.totalAmount}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Payment</Text>
            <Text style={[styles.billValue, { fontWeight: '700' }]}>{order.paymentMethod}</Text>
          </View>
        </View>
      </ScrollView>

      {nextStatus && order.status !== 'COMPLETED' && order.status !== 'CANCELLED' && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: STATUS_COLOR[nextStatus] }]}
            onPress={async () => {
              await updateStatus(order.id, nextStatus);
              refetch();
            }}
            disabled={updating}
          >
            {updating
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.actionBtnText}>Mark as {nextStatus}</Text>
            }
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, paddingTop: 56, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  backIcon: { padding: 4 },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '800', color: '#111827' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  content: { padding: 16, gap: 12 },
  section: { backgroundColor: '#fff', borderRadius: 12, padding: 16, gap: 10 },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: '#111827', marginBottom: 4 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  infoText: { flex: 1, fontSize: 14, color: '#374151', lineHeight: 20 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  itemLeft: { flexDirection: 'row', gap: 8, flex: 1 },
  itemQty: { fontSize: 14, fontWeight: '700', color: COLORS.primary, width: 28 },
  itemName: { fontSize: 14, color: '#374151', flex: 1 },
  itemPrice: { fontSize: 14, fontWeight: '700', color: '#111827' },
  billRow: { flexDirection: 'row', justifyContent: 'space-between' },
  billLabel: { fontSize: 14, color: '#6B7280' },
  billValue: { fontSize: 14, color: '#374151' },
  billTotal: { borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 10, marginTop: 4 },
  billTotalLabel: { fontSize: 16, fontWeight: '800', color: '#111827' },
  billTotalValue: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  footer: { padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  actionBtn: { paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  actionBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  errorText: { color: '#EF4444', fontSize: 14, marginBottom: 12 },
  backBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  backBtnText: { color: '#fff', fontWeight: '700' },
});
