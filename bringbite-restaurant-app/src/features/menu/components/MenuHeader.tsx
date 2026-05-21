import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Menu as MenuIcon } from 'lucide-react-native';

export function MenuHeader() {
  return (
    <View style={styles.header}>
      <View style={styles.headerInfo}>
        <Text style={styles.title}>Arjun</Text>
        <View style={styles.locationRow}>
          <Text style={styles.locationText} numberOfLines={1}>
            nagpur, wardha, Maharashtra, 442001
          </Text>
        </View>
      </View>
      <TouchableOpacity style={styles.iconBtn}>
        <MenuIcon size={28} color="#0F172A" strokeWidth={2.5} />
      </TouchableOpacity>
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
    backgroundColor: '#fff',
  },
  headerInfo: { flex: 1 },
  title: { 
    fontSize: 24, 
    fontWeight: '900', 
    color: '#0F172A', 
    letterSpacing: -0.5,
  },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  locationText: { fontSize: 13, color: '#64748B', fontWeight: '600' },
  iconBtn: { padding: 4 },
});
