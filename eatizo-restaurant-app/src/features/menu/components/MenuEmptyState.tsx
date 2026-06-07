import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { THEME } from '@/constants/theme';

interface MenuEmptyStateProps {
  title: string;
  subtitle: string;
}

export function MenuEmptyState({ title, subtitle }: MenuEmptyStateProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
    paddingHorizontal: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#475569', // Dark greyish like in screenshot
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#94A3B8', // Light grey like in screenshot
    textAlign: 'center',
    lineHeight: 22,
  },
});
