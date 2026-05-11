import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { THEME } from '@/constants/theme';

interface StatusTabsProps {
  tabs: string[];
  activeStatus: string;
  onTabPress: (status: string) => void;
}

export function StatusTabs({ tabs, activeStatus, onTabPress }: StatusTabsProps) {
  return (
    <View style={styles.tabsContainer}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab}
            onPress={() => onTabPress(tab)}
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
  );
}

const styles = StyleSheet.create({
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
});
