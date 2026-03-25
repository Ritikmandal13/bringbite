import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Store, Settings, Bell, CreditCard, HelpCircle,
  LogOut, ChevronRight, Shield, FileText, Star,
  Phone, Mail, MapPin, Edit,
} from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout } from '../../store/slices/authSlice';
import api from '../../services/api';

export default function ProfileScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { restaurant } = useAppSelector((s) => s.auth);
  const [isOpen, setIsOpen] = useState(true);
  const [isBusy, setIsBusy] = useState(false);

  const toggleStoreStatus = async (val: boolean) => {
    setIsOpen(val);
    try {
      await api.patch('/restaurant/settings/status', { acceptingOrders: val });
    } catch { setIsOpen(!val); }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out', style: 'destructive', onPress: () => {
          dispatch(logout());
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const menuSections = [
    {
      title: 'Store Management',
      items: [
        { icon: Settings, label: 'Settings', sub: 'Hours, delivery, operations', onPress: () => router.push('/settings') },
        { icon: Bell, label: 'Notifications', sub: 'Alerts & preferences', onPress: () => router.push('/notifications') },
        { icon: CreditCard, label: 'Payments & Bank', sub: 'Settlement account', onPress: () => router.push('/settings') },
      ],
    },
    {
      title: 'Support',
      items: [
        { icon: HelpCircle, label: 'Help Center', sub: 'FAQs & guides', onPress: () => {} },
        { icon: Phone, label: 'Contact Support', sub: '24/7 partner support', onPress: () => {} },
        { icon: FileText, label: 'Terms & Policies', sub: 'Legal documents', onPress: () => {} },
      ],
    },
    {
      title: 'Account',
      items: [
        { icon: Shield, label: 'Privacy & Security', sub: 'Password, 2FA', onPress: () => {} },
        { icon: Star, label: 'Rate the App', sub: 'Share your feedback', onPress: () => {} },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Account</Text>
          <TouchableOpacity style={styles.editBtn} onPress={() => router.push('/settings')}>
            <Edit size={18} color={Colors.text} />
          </TouchableOpacity>
        </View>

        {/* Restaurant Card */}
        <View style={styles.restaurantCard}>
          <View style={styles.restaurantAvatar}>
            <Store size={32} color={Colors.white} />
          </View>
          <View style={styles.restaurantInfo}>
            <Text style={styles.restaurantName} numberOfLines={1}>
              {restaurant?.businessName || 'Your Restaurant'}
            </Text>
            <View style={styles.restaurantMeta}>
              <Mail size={11} color={Colors.textMuted} />
              <Text style={styles.restaurantMetaText} numberOfLines={1}>{restaurant?.email || 'email@restaurant.com'}</Text>
            </View>
            {restaurant?.phone && (
              <View style={styles.restaurantMeta}>
                <Phone size={11} color={Colors.textMuted} />
                <Text style={styles.restaurantMetaText}>{restaurant.phone}</Text>
              </View>
            )}
            {restaurant?.address && (
              <View style={styles.restaurantMeta}>
                <MapPin size={11} color={Colors.textMuted} />
                <Text style={styles.restaurantMetaText} numberOfLines={1}>{restaurant.address}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Quick Toggles */}
        <View style={styles.togglesCard}>
          <View style={styles.toggleRow}>
            <View style={styles.toggleLeft}>
              <View style={[styles.toggleDot, { backgroundColor: isOpen ? Colors.success : Colors.error }]} />
              <View>
                <Text style={styles.toggleLabel}>Accepting Orders</Text>
                <Text style={styles.toggleSub}>Toggle to go online/offline</Text>
              </View>
            </View>
            <Switch
              value={isOpen}
              onValueChange={toggleStoreStatus}
              trackColor={{ false: Colors.border, true: Colors.success + '60' }}
              thumbColor={isOpen ? Colors.success : Colors.textMuted}
            />
          </View>
          <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
            <View style={styles.toggleLeft}>
              <View style={[styles.toggleDot, { backgroundColor: isBusy ? Colors.warning : Colors.border }]} />
              <View>
                <Text style={styles.toggleLabel}>Busy Mode</Text>
                <Text style={styles.toggleSub}>Adds +10 min to ETA</Text>
              </View>
            </View>
            <Switch
              value={isBusy}
              onValueChange={setIsBusy}
              trackColor={{ false: Colors.border, true: Colors.warning + '60' }}
              thumbColor={isBusy ? Colors.warning : Colors.textMuted}
            />
          </View>
        </View>

        {/* Menu Sections */}
        {menuSections.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionCard}>
              {section.items.map((item, idx) => (
                <TouchableOpacity
                  key={item.label}
                  style={[styles.menuRow, idx < section.items.length - 1 && styles.menuRowBorder]}
                  onPress={item.onPress}
                >
                  <View style={styles.menuIcon}>
                    <item.icon size={18} color={Colors.textSecondary} />
                  </View>
                  <View style={styles.menuText}>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                    <Text style={styles.menuSub}>{item.sub}</Text>
                  </View>
                  <ChevronRight size={16} color={Colors.textMuted} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={18} color={Colors.error} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>BringBite Restaurant v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 20, paddingBottom: 40, gap: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 28, fontWeight: '800', color: Colors.dark },
  editBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  restaurantCard: { backgroundColor: Colors.dark, borderRadius: 24, padding: 20, flexDirection: 'row', gap: 16, alignItems: 'flex-start' },
  restaurantAvatar: { width: 64, height: 64, borderRadius: 18, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  restaurantInfo: { flex: 1, gap: 6 },
  restaurantName: { fontSize: 18, fontWeight: '800', color: Colors.white },
  restaurantMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  restaurantMetaText: { fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: '500', flex: 1 },
  togglesCard: { backgroundColor: Colors.white, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: Colors.border },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.border },
  toggleLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  toggleDot: { width: 10, height: 10, borderRadius: 5 },
  toggleLabel: { fontSize: 14, fontWeight: '600', color: Colors.dark },
  toggleSub: { fontSize: 11, color: Colors.textMuted, marginTop: 1 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 10, fontWeight: '700', color: Colors.textMuted, letterSpacing: 1, textTransform: 'uppercase', paddingLeft: 4 },
  sectionCard: { backgroundColor: Colors.white, borderRadius: 20, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  menuRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  menuRowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  menuIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  menuText: { flex: 1 },
  menuLabel: { fontSize: 14, fontWeight: '600', color: Colors.dark },
  menuSub: { fontSize: 11, color: Colors.textMuted, marginTop: 1 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: Colors.errorLight, borderRadius: 16, paddingVertical: 16, borderWidth: 1, borderColor: Colors.error + '30' },
  logoutText: { fontSize: 14, fontWeight: '700', color: Colors.error },
  version: { textAlign: 'center', fontSize: 11, color: Colors.textMuted, fontWeight: '500' },
});
