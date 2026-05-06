import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { THEME } from '@/constants/theme';

interface FeedbackTabsProps {
  activeTab: string;
  onTabPress: (tab: string) => void;
}

export function FeedbackTabs({ activeTab, onTabPress }: FeedbackTabsProps) {
  return (
    <View style={styles.tabsWrapper}>
      <TouchableOpacity 
        onPress={() => onTabPress('Complaints')}
        style={[styles.pillTab, activeTab === 'Complaints' && styles.pillTabActive]}
      >
        <Text style={[styles.pillText, activeTab === 'Complaints' && styles.pillTextActive]}>
          Complaints
        </Text>
      </TouchableOpacity>

      <TouchableOpacity 
        onPress={() => onTabPress('Reviews')}
        style={[styles.pillTab, activeTab === 'Reviews' && styles.pillTabActive]}
      >
        <Text style={[styles.pillText, activeTab === 'Reviews' && styles.pillTextActive]}>
          Reviews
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
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 18,
    borderRadius: 35,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  pillTabActive: {
    backgroundColor: THEME.colors.primary, // Using brand Orange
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
});
