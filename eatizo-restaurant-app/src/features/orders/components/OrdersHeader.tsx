import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ChevronRight, MapPin, Search, Menu as MenuIcon } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { THEME } from '@/constants/theme';

interface OrdersHeaderProps {
  isOnline: boolean;
  onStatusPress: () => void;
}

export function OrdersHeader({ isOnline, onStatusPress }: OrdersHeaderProps) {
  const router = useRouter();

  return (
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
          onPress={onStatusPress}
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
          <MenuIcon size={26} color="#0F172A" strokeWidth={2.5} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
});
