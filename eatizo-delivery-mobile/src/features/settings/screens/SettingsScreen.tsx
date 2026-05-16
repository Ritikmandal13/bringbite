// ─── Settings Screen ───────────────────────────────────────────────────────────
// Toggle switches for notifications, sound, appearance, location, and account.
// All settings are persisted immediately via SettingsService.
// ────────────────────────────────────────────────────────────────────────────────

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Platform, Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Colors from '../../../constants/Colors';
import SettingsService from '../../../services/SettingsService';
import type { AppSettings } from '../../../api/mockData/profile';
import { useAlert } from '../../../context/AlertContext';

const SettingsScreen = () => {
  const navigation = useNavigation();
  const { showAlert } = useAlert();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);

  // ── Load settings on mount ─────────────────────────────────────────────

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const s = await SettingsService.getInstance().getSettings();
    setSettings(s);
    setLoading(false);
  };

  // ── Toggle handler ─────────────────────────────────────────────────────

  const handleToggle = async (key: keyof AppSettings, value: boolean) => {
    if (!settings) return;
    const updated = await SettingsService.getInstance().updateSettings({ [key]: value });
    setSettings(updated);
  };

  // ── Delete account ─────────────────────────────────────────────────────

  const handleDeleteAccount = () => {
    showAlert({
      title: 'Delete Account',
      message: 'Are you sure you want to delete your account? This action is permanent and cannot be undone. All your data will be lost.',
      type: 'warning',
      buttons: [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            console.log('[Settings] Account deletion requested — would call API');
            showAlert({
              title: 'Request Submitted',
              message: 'Your account deletion request has been submitted. It will be processed within 48 hours.',
              type: 'success',
            });
          },
        },
      ],
    });
  };

  if (loading || !settings) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading settings...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── Render Components ──────────────────────────────────────────────────

  const ToggleRow = ({
    icon,
    label,
    subtitle,
    value,
    settingKey,
    iconColor = Colors.primary,
    iconBg = `${Colors.primary}12`,
  }: {
    icon: string;
    label: string;
    subtitle?: string;
    value: boolean;
    settingKey: keyof AppSettings;
    iconColor?: string;
    iconBg?: string;
  }) => (
    <View style={styles.row}>
      <View style={[styles.rowIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon as any} size={20} color={iconColor} />
      </View>
      <View style={styles.rowContent}>
        <Text style={styles.rowLabel}>{label}</Text>
        {subtitle && <Text style={styles.rowSubtitle}>{subtitle}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={(v) => handleToggle(settingKey, v)}
        trackColor={{ false: '#E2E8F0', true: `${Colors.primary}60` }}
        thumbColor={value ? Colors.primary : '#fff'}
        ios_backgroundColor="#E2E8F0"
      />
    </View>
  );

  const LinkRow = ({
    icon,
    label,
    subtitle,
    onPress,
    iconColor = Colors.primary,
    iconBg = `${Colors.primary}12`,
    textColor = Colors.text,
    showChevron = true,
    rightText,
  }: {
    icon: string;
    label: string;
    subtitle?: string;
    onPress: () => void;
    iconColor?: string;
    iconBg?: string;
    textColor?: string;
    showChevron?: boolean;
    rightText?: string;
  }) => (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.rowIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon as any} size={20} color={iconColor} />
      </View>
      <View style={styles.rowContent}>
        <Text style={[styles.rowLabel, { color: textColor }]}>{label}</Text>
        {subtitle && <Text style={styles.rowSubtitle}>{subtitle}</Text>}
      </View>
      {rightText && (
        <Text style={styles.rowRightText}>{rightText}</Text>
      )}
      {showChevron && (
        <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
      )}
    </TouchableOpacity>
  );

  const SectionHeader = ({ title }: { title: string }) => (
    <Text style={styles.sectionTitle}>{title}</Text>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBack}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 34 }} />
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>

        {/* Notifications */}
        <SectionHeader title="Notifications" />
        <View style={styles.card}>
          <ToggleRow
            icon="notifications"
            label="Order Notifications"
            subtitle="Get alerted when new orders arrive"
            value={settings.notificationsEnabled}
            settingKey="notificationsEnabled"
          />
          <View style={styles.divider} />
          <ToggleRow
            icon="megaphone"
            label="Promotional Notifications"
            subtitle="Bonuses, offers, and announcements"
            value={settings.notificationsEnabled}
            settingKey="notificationsEnabled"
            iconColor="#EC4899"
            iconBg="#FDF2F8"
          />
        </View>

        {/* Sound & Vibration */}
        <SectionHeader title="Sound & Vibration" />
        <View style={styles.card}>
          <ToggleRow
            icon="volume-high"
            label="Order Alert Sound"
            subtitle="Play sound when new orders arrive"
            value={settings.soundEnabled}
            settingKey="soundEnabled"
            iconColor="#3B82F6"
            iconBg="#EFF6FF"
          />
          <View style={styles.divider} />
          <ToggleRow
            icon="phone-portrait"
            label="Vibration"
            subtitle="Vibrate on new order alerts"
            value={settings.vibrationEnabled}
            settingKey="vibrationEnabled"
            iconColor="#8B5CF6"
            iconBg="#F5F3FF"
          />
        </View>

        {/* Appearance */}
        <SectionHeader title="Appearance" />
        <View style={styles.card}>
          <ToggleRow
            icon="moon"
            label="Dark Mode"
            subtitle="Switch to dark theme"
            value={settings.darkMode}
            settingKey="darkMode"
            iconColor="#6366F1"
            iconBg="#EEF2FF"
          />
        </View>

        {/* Location */}
        <SectionHeader title="Location" />
        <View style={styles.card}>
          <ToggleRow
            icon="location"
            label="Background Location"
            subtitle="Track location while delivering"
            value={settings.locationTracking}
            settingKey="locationTracking"
            iconColor={Colors.success}
            iconBg="#DCFCE7"
          />
        </View>

        {/* Account */}
        <SectionHeader title="Account" />
        <View style={styles.card}>
          <LinkRow
            icon="language"
            label="Language"
            rightText={settings.language === 'en' ? 'English' : settings.language}
            onPress={() => {
              showAlert({ title: 'Language', message: 'Multi-language support coming soon.', type: 'info' });
            }}
            iconColor="#0EA5E9"
            iconBg="#E0F2FE"
          />
          <View style={styles.divider} />
          <LinkRow
            icon="key"
            label="Change Password"
            onPress={() => {
              showAlert({ title: 'Change Password', message: 'Password change is managed through OTP verification.', type: 'info' });
            }}
            iconColor="#F59E0B"
            iconBg="#FEF3C7"
          />
          <View style={styles.divider} />
          <LinkRow
            icon="trash"
            label="Delete Account"
            onPress={handleDeleteAccount}
            iconColor={Colors.danger}
            iconBg="#FEE2E2"
            textColor={Colors.danger}
            showChevron={false}
          />
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>Eatizo Delivery Partner v1.0.0</Text>
          <Text style={styles.appInfoSub}>Made with ❤️ in India</Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F9' },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: Platform.OS === 'android' ? 44 : 8, paddingBottom: 12,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E2E8F0',
  },
  headerBack: { padding: 6 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: Colors.text },

  // Body
  body: { flex: 1 },
  bodyContent: { padding: 16 },

  // Loading
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { fontSize: 15, color: Colors.textSecondary },

  // Section
  sectionTitle: {
    fontSize: 13, fontWeight: '700', color: Colors.textSecondary,
    textTransform: 'uppercase', letterSpacing: 0.5,
    marginBottom: 10, marginTop: 20,
  },

  // Card
  card: {
    backgroundColor: '#fff', borderRadius: 16,
    borderWidth: 1, borderColor: '#E2E8F0', overflow: 'hidden',
  },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginLeft: 70 },

  // Row
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 14,
  },
  rowIcon: {
    width: 40, height: 40, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
    marginRight: 14,
  },
  rowContent: { flex: 1, marginRight: 10 },
  rowLabel: { fontSize: 15, fontWeight: '600', color: Colors.text },
  rowSubtitle: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  rowRightText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginRight: 6 },

  // App info
  appInfo: { alignItems: 'center', marginTop: 30 },
  appInfoText: { fontSize: 12, color: '#94A3B8', fontWeight: '600' },
  appInfoSub: { fontSize: 11, color: '#CBD5E1', marginTop: 4 },
});

export default SettingsScreen;
