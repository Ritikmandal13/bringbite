// ─── CompactStatsStrip ─────────────────────────────────────────────────────────
// Compact horizontal stats strip showing 3 chips: Earnings, Deliveries, Hours.
// Used on the online home screen below the map.
// ────────────────────────────────────────────────────────────────────────────────

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface CompactStatsStripProps {
  earnings: number;
  deliveries: number;
  hours: string;
}

const BRAND = {
  orange: '#E8500A',
  green: '#10B981',
};

const CompactStatsStrip: React.FC<CompactStatsStripProps> = ({
  earnings,
  deliveries,
  hours,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.chip}>
        <View style={[styles.chipIcon, { backgroundColor: `${BRAND.green}15` }]}>
          <Ionicons name="cash" size={16} color={BRAND.green} />
        </View>
        <View>
          <Text style={styles.chipValue}>₹{earnings}</Text>
          <Text style={styles.chipLabel}>Earnings</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.chip}>
        <View style={[styles.chipIcon, { backgroundColor: '#3B82F615' }]}>
          <Ionicons name="cube" size={16} color="#3B82F6" />
        </View>
        <View>
          <Text style={styles.chipValue}>{deliveries}</Text>
          <Text style={styles.chipLabel}>Deliveries</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.chip}>
        <View style={[styles.chipIcon, { backgroundColor: `${BRAND.orange}15` }]}>
          <Ionicons name="time" size={16} color={BRAND.orange} />
        </View>
        <View>
          <Text style={styles.chipValue}>{hours}</Text>
          <Text style={styles.chipLabel}>Hours</Text>
        </View>
      </View>
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  chip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  chipIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1C1C2E',
  },
  chipLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#94A3B8',
    marginTop: 1,
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: '#F1F5F9',
  },
});

export default CompactStatsStrip;
