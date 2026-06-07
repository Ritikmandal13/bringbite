import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Bell, ShoppingBag, IndianRupee, AlertCircle } from 'lucide-react-native';
import { COLORS } from '@/constants/colors';

// Mock notifications - replace with API when backend is ready
const MOCK_NOTIFICATIONS = [
  { id: '1', type: 'order',   title: 'New Order Received',       body: 'Order #A1B2C3 from Rahul Sharma - ₹450',  time: '2 min ago',  read: false },
  { id: '2', type: 'payment', title: 'Payment Received',         body: 'Payment of ₹1,200 credited to your account', time: '1 hr ago', read: false },
  { id: '3', type: 'order',   title: 'Order Completed',          body: 'Order #D4E5F6 has been delivered',         time: '3 hr ago',  read: true },
  { id: '4', type: 'alert',   title: 'Low Stock Alert',          body: 'Paneer Tikka is running low',              time: '5 hr ago',  read: true },
  { id: '5', type: 'payment', title: 'Weekly Payout Processed',  body: '₹8,450 has been transferred',             time: 'Yesterday', read: true },
];

const ICON_MAP: Record<string, any> = {
  order:   { Icon: ShoppingBag, color: COLORS.primary,  bg: COLORS.primary + '15' },
  payment: { Icon: IndianRupee, color: '#10B981',        bg: '#10B98115' },
  alert:   { Icon: AlertCircle, color: '#F59E0B',        bg: '#F59E0B15' },
};

export default function NotificationsScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backIcon}>
          <ChevronLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <Bell size={20} color="#9CA3AF" />
      </View>

      <FlatList
        data={MOCK_NOTIFICATIONS}
        keyExtractor={i => i.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const { Icon, color, bg } = ICON_MAP[item.type] ?? ICON_MAP.alert;
          return (
            <TouchableOpacity style={[styles.card, !item.read && styles.cardUnread]} activeOpacity={0.8}>
              <View style={[styles.iconWrap, { backgroundColor: bg }]}>
                <Icon size={20} color={color} />
              </View>
              <View style={styles.content}>
                <View style={styles.titleRow}>
                  <Text style={styles.title}>{item.title}</Text>
                  {!item.read && <View style={styles.unreadDot} />}
                </View>
                <Text style={styles.body}>{item.body}</Text>
                <Text style={styles.time}>{item.time}</Text>
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Bell size={40} color="#E5E7EB" />
            <Text style={styles.emptyText}>No notifications yet</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, paddingTop: 56, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  backIcon: { padding: 4 },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '800', color: '#111827' },
  list: { padding: 16, gap: 10 },
  card: { flexDirection: 'row', gap: 12, backgroundColor: '#fff', borderRadius: 14, padding: 14, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  cardUnread: { borderLeftWidth: 3, borderLeftColor: COLORS.primary },
  iconWrap: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  content: { flex: 1, gap: 3 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontSize: 14, fontWeight: '700', color: '#111827', flex: 1 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary },
  body: { fontSize: 13, color: '#6B7280', lineHeight: 18 },
  time: { fontSize: 11, color: '#9CA3AF', fontWeight: '600' },
  empty: { alignItems: 'center', paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, color: '#9CA3AF' },
});
