import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, ShoppingBag, IndianRupee, Star, AlertCircle, CheckCheck } from 'lucide-react-native';
import { Colors } from '../constants/colors';

const MOCK_NOTIFICATIONS = [
  { id: '1', type: 'order', title: 'New Order Received', body: 'Order #BB1234 from Rahul Sharma — ₹450', time: '2 min ago', read: false },
  { id: '2', type: 'order', title: 'Order Picked Up', body: 'Order #BB1233 has been picked up by rider', time: '15 min ago', read: false },
  { id: '3', type: 'payment', title: 'Payout Processed', body: '₹12,500 has been transferred to your bank', time: '2 hrs ago', read: true },
  { id: '4', type: 'review', title: 'New Review', body: 'Priya gave you 5 stars — "Amazing food!"', time: '3 hrs ago', read: true },
  { id: '5', type: 'alert', title: 'Menu Item Out of Stock', body: 'Cheese Burger has been auto-disabled', time: '5 hrs ago', read: true },
  { id: '6', type: 'order', title: 'Order Cancelled', body: 'Order #BB1230 was cancelled by customer', time: 'Yesterday', read: true },
  { id: '7', type: 'payment', title: 'Weekly Summary', body: 'You earned ₹45,200 this week — up 12%', time: 'Yesterday', read: true },
];

const iconMap: Record<string, any> = {
  order: ShoppingBag,
  payment: IndianRupee,
  review: Star,
  alert: AlertCircle,
};

const colorMap: Record<string, string> = {
  order: Colors.primary,
  payment: Colors.success,
  review: Colors.warning,
  alert: Colors.error,
};

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [prefs, setPrefs] = useState({
    newOrders: true,
    orderUpdates: true,
    payouts: true,
    reviews: false,
    alerts: true,
  });

  const markAllRead = () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  const markRead = (id: string) => setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Notification List */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Recent</Text>
              {unreadCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unreadCount}</Text>
                </View>
              )}
            </View>
            {unreadCount > 0 && (
              <TouchableOpacity onPress={markAllRead} style={styles.markAllBtn}>
                <CheckCheck size={14} color={Colors.primary} />
                <Text style={styles.markAllText}>Mark all read</Text>
              </TouchableOpacity>
            )}
          </View>

          {notifications.map((notif) => {
            const Icon = iconMap[notif.type] || Bell;
            const color = colorMap[notif.type] || Colors.textSecondary;
            return (
              <TouchableOpacity
                key={notif.id}
                style={[styles.notifRow, !notif.read && styles.notifRowUnread]}
                onPress={() => markRead(notif.id)}
              >
                <View style={[styles.notifIcon, { backgroundColor: color + '15' }]}>
                  <Icon size={18} color={color} />
                </View>
                <View style={styles.notifBody}>
                  <Text style={[styles.notifTitle, !notif.read && styles.notifTitleUnread]}>{notif.title}</Text>
                  <Text style={styles.notifText} numberOfLines={2}>{notif.body}</Text>
                  <Text style={styles.notifTime}>{notif.time}</Text>
                </View>
                {!notif.read && <View style={styles.unreadDot} />}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <View style={styles.prefsCard}>
            {[
              { key: 'newOrders', label: 'New Orders', sub: 'Alert when order arrives' },
              { key: 'orderUpdates', label: 'Order Updates', sub: 'Status changes & pickups' },
              { key: 'payouts', label: 'Payouts', sub: 'Settlement notifications' },
              { key: 'reviews', label: 'Customer Reviews', sub: 'New ratings & feedback' },
              { key: 'alerts', label: 'System Alerts', sub: 'Stock & operational alerts' },
            ].map((pref, idx) => (
              <View key={pref.key} style={[styles.prefRow, idx < 4 && styles.prefRowBorder]}>
                <View>
                  <Text style={styles.prefLabel}>{pref.label}</Text>
                  <Text style={styles.prefSub}>{pref.sub}</Text>
                </View>
                <Switch
                  value={(prefs as any)[pref.key]}
                  onValueChange={(v) => setPrefs((p) => ({ ...p, [pref.key]: v }))}
                  trackColor={{ false: Colors.border, true: Colors.primary + '60' }}
                  thumbColor={(prefs as any)[pref.key] ? Colors.primary : Colors.textMuted}
                />
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 20, gap: 20, paddingBottom: 40 },
  section: { gap: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: Colors.dark, textTransform: 'uppercase', letterSpacing: 0.5 },
  badge: { backgroundColor: Colors.primary, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2 },
  badgeText: { fontSize: 10, fontWeight: '700', color: Colors.white },
  markAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  markAllText: { fontSize: 11, fontWeight: '700', color: Colors.primary },
  notifRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, backgroundColor: Colors.white, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: Colors.border },
  notifRowUnread: { borderColor: Colors.primary + '30', backgroundColor: Colors.primaryLight },
  notifIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  notifBody: { flex: 1, gap: 3 },
  notifTitle: { fontSize: 13, fontWeight: '600', color: Colors.dark },
  notifTitleUnread: { fontWeight: '800' },
  notifText: { fontSize: 12, color: Colors.textSecondary, lineHeight: 17 },
  notifTime: { fontSize: 10, color: Colors.textMuted, fontWeight: '500' },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary, marginTop: 4 },
  prefsCard: { backgroundColor: Colors.white, borderRadius: 20, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  prefRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  prefRowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  prefLabel: { fontSize: 14, fontWeight: '600', color: Colors.dark },
  prefSub: { fontSize: 11, color: Colors.textMuted, marginTop: 1 },
});
