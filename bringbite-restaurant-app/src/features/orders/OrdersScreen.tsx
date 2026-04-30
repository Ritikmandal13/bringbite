import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity,
  StyleSheet, ScrollView, SafeAreaView, Platform, StatusBar
} from 'react-native';
import { useRouter } from 'expo-router';
import { 
  Search, 
  Menu, 
  MapPin, 
  ChevronRight,
} from 'lucide-react-native';
import { THEME } from '@/constants/theme';

const STATUS_TABS = ['Preparing', 'Ready', 'Out for delivery'];

export default function OrdersScreen() {
  const router = useRouter();
  const [activeStatus, setActiveStatus] = useState('Preparing');
  const [isOnline, setIsOnline] = useState(false);

  return (
    <View style={styles.outerContainer}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          {/* --- HEADER --- */}
          <View style={styles.header}>
            <View style={styles.headerInfo}>
              <View style={styles.row}>
                <Text style={styles.title}>Arjun</Text>
                <ChevronRight size={20} color={THEME.colors.primary} strokeWidth={4} />
              </View>
              <View style={styles.locationRow}>
                <MapPin size={12} color="#94A3B8" />
                <Text style={styles.locationText} numberOfLines={1}>
                  nagpur, wardha, Mah...
                </Text>
              </View>
            </View>

            <View style={styles.headerActions}>
              <TouchableOpacity 
                onPress={() => router.push('/manage/status')}
                style={styles.statusPill}
              >
                <View style={[styles.dot, { backgroundColor: isOnline ? '#10B981' : '#94A3B8' }]} />
                <Text style={styles.statusText}>{isOnline ? 'Online' : 'Offline'}</Text>
                <ChevronRight size={14} color="#94A3B8" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn}>
                <Search size={26} color="#0F172A" strokeWidth={2.5} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn}>
                <Menu size={26} color="#0F172A" strokeWidth={2.5} />
              </TouchableOpacity>
            </View>
          </View>

          {/* --- TABS (PRIMARY ORANGE THEME) --- */}
          <View style={styles.tabsContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
              {STATUS_TABS.map(tab => (
                <TouchableOpacity
                  key={tab}
                  onPress={() => setActiveStatus(tab)}
                  style={[
                    styles.tab,
                    activeStatus === tab && styles.tabActive
                  ]}
                >
                  <Text style={[
                    styles.tabText,
                    activeStatus === tab && styles.tabActiveText
                  ]}>
                    {tab}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* --- CONTENT --- */}
          <View style={styles.content}>
            <View style={styles.contentHeader}>
              <Text style={styles.contentTitle}>{activeStatus} orders</Text>
              <Text style={styles.countText}>0 active</Text>
            </View>

            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                 <MapPin size={40} color={THEME.colors.primary + '40'} />
              </View>
              <Text style={styles.emptyText}>No orders in {activeStatus.toLowerCase()}</Text>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: { flex: 1, backgroundColor: '#fff' },
  safeArea: { 
    flex: 1, 
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 
  },
  container: { flex: 1 },
  
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerInfo: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  title: { 
    fontSize: 28, 
    fontWeight: '900', 
    color: THEME.colors.secondary, 
    marginRight: 2,
    letterSpacing: -1,
  },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  locationText: { fontSize: 12, color: THEME.colors.text.muted, fontWeight: 'bold', marginLeft: 4, maxWidth: 160 },
  
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.white,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: THEME.borderRadius.lg,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 13, fontWeight: '800', color: '#1E293B' },
  iconBtn: { padding: 4 },

  tabsContainer: { backgroundColor: THEME.colors.white },
  tabsScroll: { paddingHorizontal: THEME.spacing.md, paddingVertical: 15, gap: 12 },
  tab: {
    paddingHorizontal: 28,
    paddingVertical: 16,
    borderRadius: THEME.borderRadius.xl,
    backgroundColor: THEME.colors.background,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  tabActive: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  tabText: { fontSize: 15, fontWeight: '800', color: THEME.colors.text.light },
  tabActiveText: { color: THEME.colors.white },

  content: { flex: 1, paddingHorizontal: THEME.spacing.md, paddingTop: 30 },
  contentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 50 },
  contentTitle: { fontSize: 20, fontWeight: '900', color: THEME.colors.text.main },
  countText: { fontSize: 13, fontWeight: '800', color: THEME.colors.text.muted },
  
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 150 },
  emptyIconCircle: { 
    width: 80, 
    height: 80, 
    borderRadius: 40, 
    backgroundColor: THEME.colors.primary + '10', 
    alignItems: 'center', 
    justifyContent: 'center',
    marginBottom: 20 
  },
  emptyText: { fontSize: 18, fontWeight: '800', color: '#CBD5E1', textAlign: 'center' },
});
