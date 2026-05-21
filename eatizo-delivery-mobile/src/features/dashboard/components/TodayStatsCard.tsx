import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { TodayPerformanceStats } from '../../../data/mockData';

// ─── Types ────────────────────────────────────────────────────────────────────

interface TodayStatsCardProps {
  stats: TodayPerformanceStats;
  onViewDetails?: () => void;
}

// ─── Brand Colors ─────────────────────────────────────────────────────────────

const BRAND = {
  orange: '#E8500A',
  green: '#4CAF50',
  navy: '#1C1C2E',
};

// ─── Stat Tile Sub-component ──────────────────────────────────────────────────

interface StatTileProps {
  label: string;
  value: string;
  icon: string;
  color: string;
  bgColor: string;
}

const StatTile: React.FC<StatTileProps> = ({ label, value, icon, color, bgColor }) => (
  <View style={styles.statCard}>
    <View style={[styles.iconCircle, { backgroundColor: bgColor }]}>
      <Ionicons name={icon as any} size={22} color={color} />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

// ─── Component ────────────────────────────────────────────────────────────────

const TodayStatsCard: React.FC<TodayStatsCardProps> = ({ stats, onViewDetails }) => {
  const statItems: StatTileProps[] = [
    {
      label: 'EARNINGS',
      value: `₹${stats.earnings}`,
      icon: 'cash',
      color: BRAND.green,
      bgColor: 'rgba(76, 175, 80, 0.10)',
    },
    {
      label: 'DELIVERIES',
      value: stats.deliveries.toString(),
      icon: 'cube',
      color: '#3B82F6',
      bgColor: 'rgba(59, 130, 246, 0.10)',
    },
    {
      label: 'HOURS',
      value: stats.hoursOnline > 0 ? stats.hoursOnline.toFixed(1) : '0',
      icon: 'time',
      color: BRAND.orange,
      bgColor: 'rgba(232, 80, 10, 0.10)',
    },
    {
      label: 'RATING',
      value: stats.rating > 0 ? stats.rating.toFixed(1) : '0.0',
      icon: 'star',
      color: '#F59E0B',
      bgColor: 'rgba(245, 158, 11, 0.10)',
    },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>Today's Performance</Text>
          <Text style={styles.dateText}>{formatTodayDate()}</Text>
        </View>
        <TouchableOpacity
          onPress={onViewDetails}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.viewDetailsBtn}
        >
          <Text style={styles.viewDetailsText}>View Details</Text>
          <Ionicons name="chevron-forward" size={14} color={BRAND.orange} />
        </TouchableOpacity>
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* 2x2 Grid */}
      <View style={styles.grid}>
        {statItems.map((item) => (
          <StatTile key={item.label} {...item} />
        ))}
      </View>
    </View>
  );
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTodayDate(): string {
  const now = new Date();
  return now.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1C1C2E',
  },
  dateText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#94A3B8',
    marginTop: 2,
  },
  viewDetailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewDetailsText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#E8500A',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    padding: 18,
    width: '48%',
    alignItems: 'center',
    marginBottom: 10,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  statValue: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1C1C2E',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 1.2,
  },
});

export default TodayStatsCard;
