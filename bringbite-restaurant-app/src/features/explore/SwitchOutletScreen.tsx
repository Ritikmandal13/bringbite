import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Search, Power, CheckSquare, Square, Store, LogOut } from 'lucide-react-native';
import { THEME } from '@/constants/theme';

export default function SwitchOutletScreen() {
  const router = useRouter();
  const [showOffline, setShowOffline] = useState(true);

  const outlets = [
    {
      id: '20959122',
      name: 'Kadhai Chammach Restaurant',
      address: 'By Pass Road (South)',
      status: 'Offline',
      isOffline: true,
    }
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color={THEME.colors.secondary} />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Switch outlet</Text>
            <Text style={styles.headerSubtitle}>You are mapped to 1 outlet</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.iconButton}>
          <Search size={22} color={THEME.colors.secondary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <TouchableOpacity 
          style={styles.offlineToggle} 
          onPress={() => setShowOffline(!showOffline)}
          activeOpacity={0.7}
        >
          {showOffline ? (
            <CheckSquare size={20} color={THEME.colors.status.error} fill={THEME.colors.status.error} />
          ) : (
            <Square size={20} color={THEME.colors.text.muted} />
          )}
          <Text style={[styles.offlineToggleText, showOffline && styles.offlineToggleTextActive]}>
            Show outlets currently offline
          </Text>
        </TouchableOpacity>

        {outlets.map((outlet) => (
          <TouchableOpacity key={outlet.id} style={styles.outletCard} activeOpacity={0.8}>
            <View style={styles.outletMainInfo}>
              <View style={styles.outletIconWrapper}>
                <Store size={24} color={THEME.colors.primary} />
              </View>
              <View style={styles.outletTextInfo}>
                <Text style={styles.outletName}>{outlet.name}</Text>
                <Text style={styles.outletAddress}>{outlet.address}</Text>
                <Text style={styles.outletId}>Outlet ID: {outlet.id}</Text>
              </View>
            </View>
            
            <View style={[styles.statusBanner, outlet.isOffline && styles.statusBannerOffline]}>
              <Power size={14} color={THEME.colors.status.error} />
              <Text style={styles.statusText}>{outlet.status}</Text>
            </View>
          </TouchableOpacity>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Couldn't find the outlet you are looking for? Logout and try again with a different account.
          </Text>
          
          <TouchableOpacity style={styles.logoutButton} activeOpacity={0.7}>
            <LogOut size={20} color={THEME.colors.status.error} />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.colors.secondary,
    marginLeft: 8,
  },
  headerSubtitle: {
    fontSize: 12,
    color: THEME.colors.text.light,
    marginLeft: 8,
    marginTop: 0,
  },
  scrollContent: {
    padding: THEME.spacing.md,
    paddingBottom: 40,
  },
  offlineToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 0,
    paddingVertical: 8,
  },
  offlineToggleText: {
    fontSize: 14,
    color: THEME.colors.text.light,
    marginLeft: 10,
    fontWeight: '500',
  },
  offlineToggleTextActive: {
    color: THEME.colors.status.error,
  },
  outletCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: THEME.borderRadius.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  outletMainInfo: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  outletIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  outletTextInfo: {
    flex: 1,
  },
  outletName: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.text.main,
    marginBottom: 2,
  },
  outletAddress: {
    fontSize: 13,
    color: THEME.colors.text.light,
    marginBottom: 2,
  },
  outletId: {
    fontSize: 12,
    color: THEME.colors.text.muted,
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F8FAFC',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  statusBannerOffline: {
    backgroundColor: '#FEF2F2',
    borderTopColor: '#FEE2E2',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.colors.status.error,
    marginLeft: 8,
  },
  footer: {
    marginTop: 10,
  },
  footerText: {
    fontSize: 14,
    color: THEME.colors.text.main,
    lineHeight: 20,
    marginBottom: 20,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: THEME.colors.status.error,
    marginLeft: 10,
  },
});
