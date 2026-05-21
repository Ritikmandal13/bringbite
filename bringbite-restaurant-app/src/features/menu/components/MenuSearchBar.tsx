import React from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Search, Filter } from 'lucide-react-native';

import { THEME } from '@/constants/theme';



interface MenuSearchBarProps {
  onFilterPress: () => void;
}

export function MenuSearchBar({ onFilterPress }: MenuSearchBarProps) {
  return (
    <View style={styles.searchRow}>
      <View style={styles.searchBar}>
        <Search size={20} color="#94A3B8" />
        <TextInput 
          placeholder="Search menu" 
          placeholderTextColor="#94A3B8"
          style={styles.searchInput}
        />
      </View>
      <TouchableOpacity style={styles.filterBtn} onPress={onFilterPress}>
        <Filter size={22} color={THEME.colors.primary} strokeWidth={2.5} />
      </TouchableOpacity>


    </View>
  );
}

const styles = StyleSheet.create({
  searchRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 20,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 52,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    fontWeight: '600',
    color: THEME.colors.primary,
  },

  filterBtn: {
    width: 52,
    height: 52,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
