import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { THEME } from '@/constants/theme';

interface MenuTabsProps {
  activeTab: string;
  onTabPress: (tab: string) => void;
  itemCount: number;
}

export function MenuTabs({ activeTab, onTabPress, itemCount }: MenuTabsProps) {
  return (
    <View style={styles.tabsWrapper}>
      <TouchableOpacity 
        onPress={() => onTabPress('All items')}
        style={[styles.pillTab, activeTab === 'All items' && styles.pillTabActive]}
      >
        <Text style={[styles.pillText, activeTab === 'All items' && styles.pillTextActive]}>
          All items
        </Text>
        <View style={[styles.badge, activeTab === 'All items' ? styles.badgeActive : styles.badgeInactive]}>
          <Text style={[styles.badgeText, activeTab === 'All items' && styles.badgeTextActive]}>
            {itemCount}
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity 
        onPress={() => onTabPress('Add ons')}
        style={[styles.pillTab, activeTab === 'Add ons' && styles.pillTabActive]}
      >
        <Text style={[styles.pillText, activeTab === 'Add ons' && styles.pillTextActive]}>
          Add ons
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  tabsWrapper: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 12,
  },
  pillTab: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 35,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  pillTabActive: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  pillText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  pillTextActive: {
    color: '#fff',
  },
  badge: {
    marginLeft: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeActive: { backgroundColor: '#fff' },
  badgeInactive: { backgroundColor: '#F1F5F9' },
  badgeText: { fontSize: 12, fontWeight: '900', color: '#64748B' },
  badgeTextActive: { color: '#000' },
});
