// ─── Notification Screen ───────────────────────────────────────────────────────
// Grouped notifications by date with type icons, read/unread states, and actions.
// ────────────────────────────────────────────────────────────────────────────────

import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Colors from '../../../constants/Colors';
import { MOCK_NOTIFICATIONS } from '../../../api/mockData';
import type { AppNotification, NotificationType } from '../../../api/mockData';

// ─── Icon Config ──────────────────────────────────────────────────────────────

const NOTIF_CONFIG: Record<NotificationType, {
  icon: string;
  bgColor: string;
  iconColor: string;
}> = {
  new_order: { icon: 'restaurant', bgColor: '#FFF7ED', iconColor: Colors.primary },
  order_assigned: { icon: 'bicycle', bgColor: '#EFF6FF', iconColor: '#3B82F6' },
  payment_received: { icon: 'wallet', bgColor: '#DCFCE7', iconColor: Colors.success },
  withdrawal_processed: { icon: 'cash', bgColor: '#F0FDF4', iconColor: '#16A34A' },
  gig_reminder: { icon: 'time', bgColor: '#FEF3C7', iconColor: '#D97706' },
  system_alert: { icon: 'information-circle', bgColor: '#F1F5F9', iconColor: '#64748B' },
  promotion: { icon: 'gift', bgColor: '#FDF2F8', iconColor: '#EC4899' },
  rating_received: { icon: 'star', bgColor: '#FFFBEB', iconColor: '#F59E0B' },
};

// ─── Component ────────────────────────────────────────────────────────────────

const NotificationScreen = () => {
  const navigation = useNavigation<any>();
  const [notifications, setNotifications] = useState<AppNotification[]>(
    MOCK_NOTIFICATIONS.data
  );

  // ── Group by date ──────────────────────────────────────────────────────

  const grouped = useMemo(() => {
    const now = new Date();
    const today = now.toDateString();
    const yesterday = new Date(now.getTime() - 86400000).toDateString();

    const groups: { title: string; items: AppNotification[] }[] = [
      { title: 'Today', items: [] },
      { title: 'Yesterday', items: [] },
      { title: 'Earlier', items: [] },
    ];

    notifications.forEach(n => {
      const d = new Date(n.createdAt).toDateString();
      if (d === today) groups[0].items.push(n);
      else if (d === yesterday) groups[1].items.push(n);
      else groups[2].items.push(n);
    });

    return groups.filter(g => g.items.length > 0);
  }, [notifications]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // ── Time ago ───────────────────────────────────────────────────────────

  const timeAgo = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  // ── Mark read ──────────────────────────────────────────────────────────

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => n.notificationId === id ? { ...n, isRead: true } : n)
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  // ── Handle tap ─────────────────────────────────────────────────────────

  const handleTap = (notif: AppNotification) => {
    markAsRead(notif.notificationId);

    // Navigate based on type
    switch (notif.type) {
      case 'new_order':
      case 'order_assigned':
        // Could navigate to OrderDetails if we had an orderId
        break;
      case 'payment_received':
      case 'withdrawal_processed':
        navigation.navigate('Main', { screen: 'Earnings' });
        break;
      case 'gig_reminder':
        // Would navigate to Gigs screen when built
        break;
      case 'rating_received':
        navigation.navigate('Main', { screen: 'Stats' });
        break;
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBack}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Notifications</Text>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={markAllAsRead} activeOpacity={0.7}>
            <Text style={styles.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      {notifications.length === 0 ? (
        /* Empty state */
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons name="notifications-off-outline" size={56} color="#CBD5E1" />
          </View>
          <Text style={styles.emptyTitle}>No Notifications</Text>
          <Text style={styles.emptySubtitle}>
            You're all caught up! New notifications will appear here.
          </Text>
        </View>
      ) : (
        <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
          {grouped.map(group => (
            <View key={group.title}>
              <Text style={styles.groupTitle}>{group.title}</Text>

              {group.items.map(notif => {
                const config = NOTIF_CONFIG[notif.type] || NOTIF_CONFIG.system_alert;
                return (
                  <TouchableOpacity
                    key={notif.notificationId}
                    style={[styles.notifRow, !notif.isRead && styles.notifRowUnread]}
                    onPress={() => handleTap(notif)}
                    activeOpacity={0.7}
                  >
                    {/* Unread dot */}
                    {!notif.isRead && <View style={styles.unreadDot} />}

                    {/* Icon */}
                    <View style={[styles.notifIcon, { backgroundColor: config.bgColor }]}>
                      <Ionicons name={config.icon as any} size={20} color={config.iconColor} />
                    </View>

                    {/* Content */}
                    <View style={styles.notifContent}>
                      <View style={styles.notifHeader}>
                        <Text style={[
                          styles.notifTitle,
                          !notif.isRead && styles.notifTitleUnread,
                        ]} numberOfLines={1}>
                          {notif.title}
                        </Text>
                        <Text style={styles.notifTime}>{timeAgo(notif.createdAt)}</Text>
                      </View>
                      <Text style={styles.notifBody} numberOfLines={2}>
                        {notif.body}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F9' },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: Platform.OS === 'android' ? 44 : 8, paddingBottom: 12,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E2E8F0',
  },
  headerBack: { padding: 6 },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', marginLeft: 12, gap: 8 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: Colors.text },
  unreadBadge: {
    backgroundColor: Colors.primary, borderRadius: 10,
    paddingHorizontal: 7, paddingVertical: 2,
  },
  unreadBadgeText: { fontSize: 11, fontWeight: '800', color: '#fff' },
  markAllText: { fontSize: 13, fontWeight: '700', color: Colors.primary },

  // Body
  body: { flex: 1 },
  bodyContent: { padding: 16, gap: 4 },

  // Group
  groupTitle: {
    fontSize: 13, fontWeight: '700', color: Colors.textSecondary,
    textTransform: 'uppercase', letterSpacing: 0.5,
    marginBottom: 10, marginTop: 12,
  },

  // Notification row
  notifRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: '#fff', borderRadius: 14, padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: '#E2E8F0',
  },
  notifRowUnread: {
    backgroundColor: '#FFFBF5',
    borderColor: `${Colors.primary}30`,
  },
  unreadDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: Colors.primary,
    position: 'absolute', left: 6, top: 6,
  },
  notifIcon: {
    width: 44, height: 44, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
    marginRight: 12,
  },
  notifContent: { flex: 1 },
  notifHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 4,
  },
  notifTitle: { fontSize: 14, fontWeight: '600', color: Colors.text, flex: 1, marginRight: 8 },
  notifTitleUnread: { fontWeight: '800' },
  notifTime: { fontSize: 11, fontWeight: '600', color: Colors.textSecondary },
  notifBody: { fontSize: 13, color: Colors.textSecondary, lineHeight: 18 },

  // Empty
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon: { marginBottom: 20 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: Colors.text, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20 },
});

export default NotificationScreen;
