import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MapPin } from 'lucide-react-native';
import { THEME } from '@/constants/theme';

interface EmptyOrdersStateProps {
  status: string;
}

export function EmptyOrdersState({ status }: EmptyOrdersStateProps) {
  return (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconCircle}>
        <MapPin size={40} color={THEME.colors.primary + '40'} />
      </View>
      <Text style={styles.emptyText}>No orders in {status.toLowerCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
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
