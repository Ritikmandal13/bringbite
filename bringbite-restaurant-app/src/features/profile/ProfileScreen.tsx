import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Store, MapPin, Phone, Mail, LogOut, ChevronRight, Settings, Bell, HelpCircle } from 'lucide-react-native';
import { useAuth } from '@/hooks';
import { COLORS, Colors } from '@/constants/colors';

export default function ProfileScreen() {
  const router = useRouter();
  const { restaurant, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  const MenuItem = ({ icon, label, onPress, danger = false }: any) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.menuIcon, danger && styles.menuIconDanger]}>{icon}</View>
      <Text style={[styles.menuLabel, danger && styles.menuLabelDanger]}>{label}</Text>
      <ChevronRight size={16} color={danger ? '#EF4444' : '#9CA3AF'} />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.infoCard}>
        <View style={styles.avatar}>
          <Store size={32} color={COLORS.primary} />
        </View>
        <Text style={styles.restaurantName}>{restaurant?.businessName ?? '—'}</Text>
        <View style={[styles.statusBadge, { backgroundColor: restaurant?.isActive ? '#ECFDF5' : '#FEF2F2' }]}>
          <View style={[styles.statusDot, { backgroundColor: restaurant?.isActive ? '#10B981' : '#EF4444' }]} />
          <Text style={[styles.statusText, { color: restaurant?.isActive ? '#10B981' : '#EF4444' }]}>
            {restaurant?.isActive ? 'Active' : 'Inactive'}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Details</Text>
        {restaurant?.email && (
          <View style={styles.detailRow}>
            <Mail size={16} color="#6B7280" />
            <Text style={styles.detailText}>{restaurant.email}</Text>
          </View>
        )}
        {restaurant?.phone && (
          <View style={styles.detailRow}>
            <Phone size={16} color="#6B7280" />
            <Text style={styles.detailText}>{restaurant.phone}</Text>
          </View>
        )}
        {restaurant?.address && (
          <View style={styles.detailRow}>
            <MapPin size={16} color="#6B7280" />
            <Text style={styles.detailText}>{restaurant.address}, {restaurant.city}</Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Settings</Text>
        <MenuItem icon={<Settings size={18} color={COLORS.primary} />} label="Restaurant Settings" onPress={() => router.push('/settings')} />
        <MenuItem icon={<Bell size={18} color={COLORS.primary} />} label="Notifications" onPress={() => router.push('/notifications')} />
        <MenuItem icon={<HelpCircle size={18} color={COLORS.primary} />} label="Help & Support" onPress={() => {}} />
      </View>

      <View style={styles.section}>
        <MenuItem icon={<LogOut size={18} color="#EF4444" />} label="Logout" onPress={handleLogout} danger />
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  infoCard: { backgroundColor: '#fff', alignItems: 'center', padding: 32, paddingTop: 60, gap: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  restaurantName: { fontSize: 22, fontWeight: '800', color: '#111827', textAlign: 'center' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 13, fontWeight: '700' },
  section: { backgroundColor: '#fff', margin: 16, marginBottom: 0, borderRadius: 12, padding: 16, gap: 4 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 6 },
  detailText: { flex: 1, fontSize: 14, color: '#374151', lineHeight: 20 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#F9FAFB' },
  menuIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.primaryFaint, alignItems: 'center', justifyContent: 'center' },
  menuIconDanger: { backgroundColor: '#FEF2F2' },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: '#111827' },
  menuLabelDanger: { color: '#EF4444' },
});
