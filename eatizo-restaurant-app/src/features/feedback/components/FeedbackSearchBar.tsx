import React from 'react';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { Filter, Calendar } from 'lucide-react-native';
import { THEME } from '@/constants/theme';

interface FeedbackSearchBarProps {
  selectedRange: string;
  onDatePress: () => void;
  onFilterPress: () => void;
}

export function FeedbackSearchBar({ selectedRange, onDatePress, onFilterPress }: FeedbackSearchBarProps) {
  return (
    <View style={styles.filterRow}>
      {/* Date Selector Box */}
      <TouchableOpacity style={styles.dateBox} onPress={onDatePress} activeOpacity={0.8}>
        <View style={styles.dateTextContainer}>
          <Text style={styles.dateTitle}>{selectedRange}</Text>
          <Text style={styles.dateSubtitle}>Select your own date range</Text>
        </View>
        <Calendar size={20} color="#0F172A" />
      </TouchableOpacity>

      {/* General Filter Square Box */}
      <TouchableOpacity style={styles.filterSquare} onPress={onFilterPress} activeOpacity={0.8}>
        <Filter size={24} color="#0F172A" strokeWidth={2} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 25,
    alignItems: 'center',
  },
  dateBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    height: 70,
    justifyContent: 'space-between',
    // Subtle Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  dateTextContainer: {
    flex: 1,
  },
  dateTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 2,
  },
  dateSubtitle: {
    fontSize: 13,
    color: '#94A3B8',
    fontWeight: '500',
  },
  filterSquare: {
    width: 70,
    height: 70,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    // Subtle Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
});


