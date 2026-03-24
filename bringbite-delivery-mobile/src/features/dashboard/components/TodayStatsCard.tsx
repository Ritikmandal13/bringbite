import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../../constants/Colors';

interface TodayStatsCardProps {
  stats: {
    earnings: number;
    deliveries: number;
    hours: number;
    rating: number;
  };
}

const TodayStatsCard: React.FC<TodayStatsCardProps> = ({ stats }) => {
  const statItems = [
    { 
      label: 'Earnings', 
      value: `₹${stats.earnings}`, 
      icon: 'cash', 
      color: Colors.success,
      bgColor: `${Colors.success}15`
    },
    { 
      label: 'Deliveries', 
      value: stats.deliveries.toString(), 
      icon: 'cube', 
      color: '#2563EB',
      bgColor: '#2563EB15'
    },
    { 
      label: 'Hours', 
      value: stats.hours.toString(), 
      icon: 'time', 
      color: Colors.warning,
      bgColor: `${Colors.warning}15`
    },
    { 
      label: 'Rating', 
      value: stats.rating > 0 ? stats.rating.toFixed(1) : '0.0', 
      icon: 'star', 
      color: '#F59E0B',
      bgColor: '#F59E0B15'
    },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Today's Performance</Text>
      <View style={styles.grid}>
        {statItems.map((item) => (
          <View key={item.label} style={styles.statCard}>
            <View style={[styles.iconContainer, { backgroundColor: item.bgColor }]}>
              <Ionicons name={item.icon as any} size={22} color={item.color} />
            </View>
            <Text style={styles.statValue}>{item.value}</Text>
            <Text style={styles.statLabel}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: Colors.lightGray,
    borderRadius: 16,
    padding: 16,
    width: '48%',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

export default TodayStatsCard;
