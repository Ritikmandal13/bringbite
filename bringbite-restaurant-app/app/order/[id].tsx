import { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Phone, MapPin, Package } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/restaurant/orders/${id}`)
      .then((res) => setOrder(res.data.data))
      .catch(() => Alert.alert('Error', 'Failed to load order'))
      .finally(() => setLoading(false));
  }, [id]);

  const updateStatus = async (newStatus: string) => {
    try {
      await api.patch(`/restaurant/orders/${id}/status`, { status: newStatus.toUpperCase() });
      setOrder((prev: any) => ({ ...prev, status: newStatus }));
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to update');
    }
  };

  if (loading) return <ActivityIndicator color={Colors.primary} style={{ flex: 1, marginTop: 40 }} />;
  if (!order) return null;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Order ID & Status */}
        <View style={styles.topRow}>
          <Text style={styles.orderId}>#{order.orderNumber || id?.slice(-6)}</Text>
          <Badge status={order.status?.toLowerCase() || 'pending'} />
        </View>
        <Text style={styles.orderTime}>{new Date(order.createdAt || order.orderTime).toLocaleString()}</Text>

        {/* Customer */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>CUSTOMER</Text>
          <View style={styles.customerRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{(order.customerName || 'C')[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.customerName}>{order.customerName}</Text>
              <Text style={styles.customerPhone}>{order.customerPhone}</Text>
            </View>
            <TouchableOpacity style={styles.phoneBtn}>
              <Phone size={18} color={Colors.primary} />
            </TouchableOpacity>
          </View>
          <View style={styles.addressRow}>
            <MapPin size={14} color={Colors.textMuted} />
            <Text style={styles.address}>{order.deliveryAddress}</Text>
          </View>
        </View>

        {/* Items */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>ORDER ITEMS</Text>
          {(order.items || []).map((item: any, i: number) => (
            <View key={i} style={styles.itemRow}>
              <View style={styles.itemQty}>
                <Text style={styles.itemQtyText}>{item.quantity || item.qty}</Text>
              </View>
              <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.itemPrice}>₹{item.price}</Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>₹{order.subtotal || order.total}</Text>
          </View>
          {order.deliveryCharge > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Delivery</Text>
              <Text style={styles.totalValue}>₹{order.deliveryCharge}</Text>
            </View>
          )}
          <View style={[styles.totalRow, styles.grandTotal]}>
            <Text style={styles.grandTotalLabel}>TOTAL</Text>
            <Text style={styles.grandTotalValue}>₹{order.totalAmount || order.total}</Text>
          </View>
        </View>

        {/* Payment */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>PAYMENT</Text>
          <View style={styles.payRow}>
            <Text style={styles.payLabel}>Method</Text>
            <Text style={styles.payValue}>{order.paymentMethod}</Text>
          </View>
          <View style={styles.payRow}>
            <Text style={styles.payLabel}>Status</Text>
            <Text style={[styles.payValue, { color: order.paymentStatus === 'COMPLETED' ? Colors.success : Colors.warning }]}>
              {order.paymentStatus}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actions}>
        {order.status?.toLowerCase() === 'pending' && (
          <>
            <TouchableOpacity style={styles.rejectBtn} onPress={() => updateStatus('cancelled')}>
              <Text style={styles.rejectText}>REJECT</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.acceptBtn} onPress={() => updateStatus('preparing')}>
              <Text style={styles.acceptText}>ACCEPT ORDER</Text>
            </TouchableOpacity>
          </>
        )}
        {order.status?.toLowerCase() === 'preparing' && (
          <TouchableOpacity style={styles.readyBtn} onPress={() => updateStatus('ready')}>
            <Package size={18} color={Colors.white} />
            <Text style={styles.readyText}>MARK AS READY</Text>
          </TouchableOpacity>
        )}
        {order.status?.toLowerCase() === 'ready' && (
          <TouchableOpacity style={styles.doneBtn} onPress={() => updateStatus('completed')}>
            <Text style={styles.doneBtnText}>CONFIRM HANDOVER</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 20, gap: 16, paddingBottom: 100 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderId: { fontSize: 24, fontWeight: '800', color: Colors.dark },
  orderTime: { fontSize: 12, color: Colors.textMuted, marginTop: -8 },
  card: { backgroundColor: Colors.white, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: Colors.border, gap: 12 },
  cardTitle: { fontSize: 10, fontWeight: '800', color: Colors.textMuted, letterSpacing: 1 },
  customerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 12, backgroundColor: Colors.dark, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: Colors.white, fontWeight: '800', fontSize: 16 },
  customerName: { fontSize: 15, fontWeight: '700', color: Colors.dark },
  customerPhone: { fontSize: 12, color: Colors.textSecondary },
  phoneBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  addressRow: { flexDirection: 'row', gap: 6, alignItems: 'flex-start' },
  address: { flex: 1, fontSize: 12, color: Colors.textSecondary, lineHeight: 18 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  itemQty: { width: 28, height: 28, borderRadius: 8, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  itemQtyText: { fontSize: 12, fontWeight: '700', color: Colors.dark },
  itemName: { flex: 1, fontSize: 13, fontWeight: '600', color: Colors.dark },
  itemPrice: { fontSize: 13, fontWeight: '700', color: Colors.dark },
  divider: { height: 1, backgroundColor: Colors.border },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontSize: 12, color: Colors.textSecondary },
  totalValue: { fontSize: 12, fontWeight: '600', color: Colors.dark },
  grandTotal: { paddingTop: 8 },
  grandTotalLabel: { fontSize: 13, fontWeight: '800', color: Colors.dark, letterSpacing: 0.5 },
  grandTotalValue: { fontSize: 18, fontWeight: '800', color: Colors.primary },
  payRow: { flexDirection: 'row', justifyContent: 'space-between' },
  payLabel: { fontSize: 12, color: Colors.textSecondary },
  payValue: { fontSize: 12, fontWeight: '700', color: Colors.dark },
  actions: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border, flexDirection: 'row', gap: 10 },
  rejectBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, borderWidth: 1, borderColor: Colors.error, alignItems: 'center' },
  rejectText: { fontSize: 11, fontWeight: '800', color: Colors.error, letterSpacing: 0.5 },
  acceptBtn: { flex: 2, paddingVertical: 14, borderRadius: 14, backgroundColor: Colors.primary, alignItems: 'center' },
  acceptText: { fontSize: 11, fontWeight: '800', color: Colors.white, letterSpacing: 0.5 },
  readyBtn: { flex: 1, flexDirection: 'row', gap: 8, paddingVertical: 14, borderRadius: 14, backgroundColor: Colors.success, alignItems: 'center', justifyContent: 'center' },
  readyText: { fontSize: 11, fontWeight: '800', color: Colors.white, letterSpacing: 0.5 },
  doneBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  doneBtnText: { fontSize: 11, fontWeight: '800', color: Colors.dark, letterSpacing: 0.5 },
});
