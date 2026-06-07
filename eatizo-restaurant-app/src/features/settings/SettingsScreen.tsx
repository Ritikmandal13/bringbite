import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, Switch, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Store, Clock, Bell, CreditCard, LogOut } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { useSettings, useAuth } from '@/hooks';

const TABS = [
  { id: 'general',       label: 'General',    icon: Store },
  { id: 'operations',    label: 'Operations', icon: Clock },
  { id: 'notifications', label: 'Alerts',     icon: Bell },
  { id: 'payments',      label: 'Payments',   icon: CreditCard },
] as const;

type TabId = typeof TABS[number]['id'];

export default function SettingsScreen() {
  const router = useRouter();
  const { restaurant, logout } = useAuth();
  const { settings, bankDetails, loading, saving, savingBank, toggling, updateSettings, updateBankDetails, toggleStatus } = useSettings();

  const [activeTab, setActiveTab] = useState<TabId>('general');
  const [form, setForm] = useState({
    restaurantName: restaurant?.businessName || '',
    email: restaurant?.email || '',
    phone: restaurant?.phone || '',
    address: restaurant?.address || '',
    fssaiNumber: '',
    gstNumber: '',
    websiteUrl: '',
    openTime: '10:00',
    closeTime: '23:00',
    minOrder: '100',
    deliveryFee: '35',
    deliveryRadius: '5',
    avgPrepTime: '25',
    acceptingOrders: true,
    isBusyMode: false,
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    accountHolderName: '',
  });

  const set = (key: string, val: any) => setForm(p => ({ ...p, [key]: val }));

  // Populate form when settings load
  useEffect(() => {
    if (settings) {
      setForm(p => ({
        ...p,
        fssaiNumber: settings.fssaiNumber || '',
        gstNumber: settings.gstNumber || '',
        websiteUrl: settings.websiteUrl || '',
        openTime: settings.openingTime || '10:00',
        closeTime: settings.closingTime || '23:00',
        minOrder: String(settings.minOrderAmount || 100),
        deliveryFee: String(settings.deliveryFee || 35),
        deliveryRadius: String(settings.deliveryRadius || 5),
        avgPrepTime: String(settings.avgPrepTime || 25),
        acceptingOrders: settings.isOpen ?? true,
        isBusyMode: settings.isBusyMode ?? false,
      }));
    }
  }, [settings]);

  useEffect(() => {
    if (bankDetails?.bankDetails) {
      const b = bankDetails.bankDetails;
      setForm(p => ({
        ...p,
        bankName: b.bankName || '',
        accountNumber: b.accountNumber || '',
        ifscCode: b.ifscCode || '',
        accountHolderName: b.accountHolderName || '',
      }));
    }
  }, [bankDetails]);

  const handleSave = async () => {
    let result;
    if (activeTab === 'general') {
      result = await updateSettings({
        businessName: form.restaurantName,
        email: form.email,
        phone: form.phone,
        address: form.address,
        fssaiNumber: form.fssaiNumber,
        gstNumber: form.gstNumber,
        websiteUrl: form.websiteUrl,
      });
    } else if (activeTab === 'operations') {
      result = await updateSettings({
        openingTime: form.openTime,
        closingTime: form.closeTime,
        minOrderAmount: parseFloat(form.minOrder),
        deliveryFee: parseFloat(form.deliveryFee),
        deliveryRadius: parseFloat(form.deliveryRadius),
        avgPrepTime: parseInt(form.avgPrepTime),
        isOpen: form.acceptingOrders,
        isBusyMode: form.isBusyMode,
      });
    } else if (activeTab === 'notifications') {
      result = await updateSettings({
        emailNotifications: form.emailNotifications,
        smsNotifications: form.smsNotifications,
        pushNotifications: form.pushNotifications,
      });
    } else if (activeTab === 'payments') {
      result = await updateBankDetails({
        bankName: form.bankName,
        accountNumber: form.accountNumber,
        ifscCode: form.ifscCode,
        accountHolderName: form.accountHolderName,
      });
    }
    if (result) Alert.alert('Saved', 'Settings updated successfully');
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  const isSaving = saving || savingBank;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      {/* Tab Bar */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll} contentContainerStyle={styles.tabs}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.tabActive]}
            onPress={() => setActiveTab(tab.id)}
          >
            <tab.icon size={14} color={activeTab === tab.id ? Colors.white : Colors.textMuted} />
            <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        {/* ── GENERAL ── */}
        {activeTab === 'general' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Business Details</Text>
            {([
              { key: 'restaurantName', label: 'RESTAURANT NAME' },
              { key: 'email',          label: 'EMAIL',        keyboard: 'email-address' },
              { key: 'phone',          label: 'PHONE',        keyboard: 'phone-pad' },
              { key: 'address',        label: 'ADDRESS' },
              { key: 'websiteUrl',     label: 'WEBSITE URL',  keyboard: 'url', placeholder: 'https://yourrestaurant.com' },
            ] as any[]).map(f => (
              <View key={f.key} style={styles.field}>
                <Text style={styles.label}>{f.label}</Text>
                <TextInput
                  style={styles.input}
                  value={(form as any)[f.key]}
                  onChangeText={v => set(f.key, v)}
                  keyboardType={f.keyboard || 'default'}
                  placeholder={f.placeholder}
                  placeholderTextColor={Colors.textMuted}
                  autoCapitalize="none"
                />
              </View>
            ))}
            <Text style={[styles.sectionTitle, { marginTop: 8 }]}>Compliance</Text>
            <View style={styles.field}>
              <Text style={styles.label}>FSSAI LICENSE NUMBER</Text>
              <TextInput style={styles.input} value={form.fssaiNumber} onChangeText={v => set('fssaiNumber', v.replace(/\D/g, '').slice(0, 14))} placeholder="14-digit FSSAI number" placeholderTextColor={Colors.textMuted} keyboardType="numeric" maxLength={14} />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>GST NUMBER (OPTIONAL)</Text>
              <TextInput style={styles.input} value={form.gstNumber} onChangeText={v => set('gstNumber', v.toUpperCase())} placeholder="22AAAAA0000A1Z5" placeholderTextColor={Colors.textMuted} autoCapitalize="characters" maxLength={15} />
            </View>
          </View>
        )}

        {/* ── OPERATIONS ── */}
        {activeTab === 'operations' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Operating Hours</Text>
            <View style={styles.row}>
              <View style={[styles.field, { flex: 1 }]}>
                <Text style={styles.label}>OPEN TIME</Text>
                <TextInput style={styles.input} value={form.openTime} onChangeText={v => set('openTime', v)} placeholder="10:00" placeholderTextColor={Colors.textMuted} />
              </View>
              <View style={[styles.field, { flex: 1 }]}>
                <Text style={styles.label}>CLOSE TIME</Text>
                <TextInput style={styles.input} value={form.closeTime} onChangeText={v => set('closeTime', v)} placeholder="23:00" placeholderTextColor={Colors.textMuted} />
              </View>
            </View>
            <Text style={[styles.sectionTitle, { marginTop: 8 }]}>Delivery Settings</Text>
            <View style={styles.row}>
              {([
                { key: 'minOrder',       label: 'MIN ORDER (₹)' },
                { key: 'deliveryFee',    label: 'DELIVERY FEE (₹)' },
                { key: 'deliveryRadius', label: 'RADIUS (KM)' },
              ] as any[]).map(f => (
                <View key={f.key} style={[styles.field, { flex: 1 }]}>
                  <Text style={styles.label}>{f.label}</Text>
                  <TextInput style={styles.input} value={(form as any)[f.key]} onChangeText={v => set(f.key, v)} keyboardType="numeric" placeholderTextColor={Colors.textMuted} />
                </View>
              ))}
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>AVG PREP TIME (MINUTES)</Text>
              <TextInput style={styles.input} value={form.avgPrepTime} onChangeText={v => set('avgPrepTime', v)} keyboardType="numeric" placeholder="25" placeholderTextColor={Colors.textMuted} />
            </View>
            <View style={styles.togglesCard}>
              <View style={styles.toggleRow}>
                <View>
                  <Text style={styles.toggleLabel}>Accepting Orders</Text>
                  <Text style={styles.toggleDesc}>Toggle to start/stop orders</Text>
                </View>
                <Switch
                  value={form.acceptingOrders}
                  onValueChange={async v => {
                    set('acceptingOrders', v);
                    await toggleStatus(v);
                  }}
                  disabled={toggling}
                  trackColor={{ false: Colors.border, true: Colors.success + '60' }}
                  thumbColor={form.acceptingOrders ? Colors.success : Colors.textMuted}
                />
              </View>
              <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
                <View>
                  <Text style={styles.toggleLabel}>Busy Mode</Text>
                  <Text style={styles.toggleDesc}>Adds +10 min to ETA</Text>
                </View>
                <Switch
                  value={form.isBusyMode}
                  onValueChange={v => set('isBusyMode', v)}
                  trackColor={{ false: Colors.border, true: Colors.warning + '60' }}
                  thumbColor={form.isBusyMode ? Colors.warning : Colors.textMuted}
                />
              </View>
            </View>
          </View>
        )}

        {/* ── NOTIFICATIONS ── */}
        {activeTab === 'notifications' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notification Preferences</Text>
            <View style={styles.togglesCard}>
              {([
                { key: 'emailNotifications', label: 'Email Notifications', desc: 'Order updates via email' },
                { key: 'smsNotifications',   label: 'SMS Notifications',   desc: 'SMS alerts for new orders' },
                { key: 'pushNotifications',  label: 'Push Notifications',  desc: 'App push notifications' },
              ] as any[]).map((t, idx, arr) => (
                <View key={t.key} style={[styles.toggleRow, idx === arr.length - 1 && { borderBottomWidth: 0 }]}>
                  <View>
                    <Text style={styles.toggleLabel}>{t.label}</Text>
                    <Text style={styles.toggleDesc}>{t.desc}</Text>
                  </View>
                  <Switch
                    value={(form as any)[t.key]}
                    onValueChange={v => set(t.key, v)}
                    trackColor={{ false: Colors.border, true: Colors.primary + '60' }}
                    thumbColor={(form as any)[t.key] ? Colors.primary : Colors.textMuted}
                  />
                </View>
              ))}
            </View>
          </View>
        )}

        {/* ── PAYMENTS ── */}
        {activeTab === 'payments' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Bank Account Details</Text>
            {([
              { key: 'bankName',          label: 'BANK NAME',            placeholder: 'e.g. HDFC Bank India' },
              { key: 'accountHolderName', label: 'ACCOUNT HOLDER NAME',  placeholder: 'As per bank records' },
              { key: 'accountNumber',     label: 'ACCOUNT NUMBER',       placeholder: '12345678901234', keyboard: 'numeric' },
              { key: 'ifscCode',          label: 'IFSC CODE',            placeholder: 'HDFC0001234' },
            ] as any[]).map(f => (
              <View key={f.key} style={styles.field}>
                <Text style={styles.label}>{f.label}</Text>
                <TextInput
                  style={styles.input}
                  value={(form as any)[f.key]}
                  onChangeText={v => set(f.key, f.key === 'ifscCode' ? v.toUpperCase() : v)}
                  placeholder={f.placeholder}
                  placeholderTextColor={Colors.textMuted}
                  keyboardType={f.keyboard || 'default'}
                  autoCapitalize={f.key === 'ifscCode' ? 'characters' : 'words'}
                />
              </View>
            ))}
          </View>
        )}

        {/* Save Button */}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={isSaving}>
          {isSaving
            ? <ActivityIndicator color={Colors.white} />
            : <Text style={styles.saveBtnText}>SAVE CHANGES</Text>
          }
        </TouchableOpacity>

        {/* Sign Out */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={18} color={Colors.error} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  tabsScroll: { maxHeight: 52, borderBottomWidth: 1, borderBottomColor: Colors.border, backgroundColor: Colors.white },
  tabs: { paddingHorizontal: 16, gap: 8, alignItems: 'center', paddingVertical: 8 },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border },
  tabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabText: { fontSize: 11, fontWeight: '700', color: Colors.textMuted },
  tabTextActive: { color: Colors.white },
  content: { padding: 20, gap: 16, paddingBottom: 40 },
  section: { gap: 12 },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: Colors.dark, textTransform: 'uppercase', letterSpacing: 0.5 },
  field: { gap: 5 },
  label: { fontSize: 10, fontWeight: '700', color: Colors.textMuted, letterSpacing: 1, textTransform: 'uppercase' },
  input: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 14, fontWeight: '500', color: Colors.text },
  row: { flexDirection: 'row', gap: 10 },
  togglesCard: { backgroundColor: Colors.white, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.border, gap: 4 },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.border },
  toggleLabel: { fontSize: 14, fontWeight: '600', color: Colors.dark },
  toggleDesc: { fontSize: 11, color: Colors.textMuted, marginTop: 1 },
  saveBtn: { backgroundColor: Colors.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  saveBtnText: { color: Colors.white, fontWeight: '800', fontSize: 13, letterSpacing: 1.5 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: Colors.errorLight, borderRadius: 14, paddingVertical: 16, borderWidth: 1, borderColor: Colors.error + '30' },
  logoutText: { fontSize: 14, fontWeight: '700', color: Colors.error },
});
