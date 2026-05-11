import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../../constants/Colors';
import type { GigBookingStatus } from '../../../api/mockData/gigs';

interface BookedGigCardProps {
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  area: string;
  status: GigBookingStatus;
  earnings: number | null;
  onCancel?: () => void;
  style?: ViewStyle;
}

export const BookedGigCard: React.FC<BookedGigCardProps> = ({
  title,
  date,
  startTime,
  endTime,
  area,
  status,
  earnings,
  onCancel,
  style,
}) => {
  // Helpers
  const formatTimeStr = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  const timeRange = `${formatTimeStr(startTime)} – ${formatTimeStr(endTime)}`;
  
  // Status Config
  const getStatusConfig = () => {
    switch (status) {
      case 'CONFIRMED':
        return { color: '#3B82F6', bg: '#EFF6FF', text: 'Upcoming' };
      case 'COMPLETED':
        return { color: '#10B981', bg: '#ECFDF5', text: 'Completed' };
      case 'CANCELLED':
        return { color: '#EF4444', bg: '#FEF2F2', text: 'Cancelled' };
      case 'NO_SHOW':
        return { color: '#64748B', bg: '#F1F5F9', text: 'Missed' };
      default:
        return { color: Colors.primary, bg: `${Colors.primary}15`, text: status };
    }
  };
  
  const config = getStatusConfig();
  
  return (
    <View style={[styles.card, style]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.titleText}>{title}</Text>
          <View style={[styles.statusBadge, { backgroundColor: config.bg }]}>
            <Text style={[styles.statusText, { color: config.color }]}>{config.text}</Text>
          </View>
        </View>
        <Text style={styles.dateText}>{date}</Text>
      </View>
      
      {/* Details Grid */}
      <View style={styles.detailsGrid}>
        <View style={styles.detailItem}>
          <Ionicons name="time-outline" size={16} color={Colors.textSecondary} />
          <Text style={styles.detailText}>{timeRange}</Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="location-outline" size={16} color={Colors.textSecondary} />
          <Text style={styles.detailText} numberOfLines={1}>{area}</Text>
        </View>
      </View>
      
      {/* Footer / Actions */}
      <View style={styles.footer}>
        {status === 'COMPLETED' && earnings !== null ? (
          <View style={styles.earningsView}>
            <Text style={styles.earningsLabel}>Earned</Text>
            <Text style={styles.earningsValue}>₹{earnings}</Text>
          </View>
        ) : status === 'CONFIRMED' ? (
          <TouchableOpacity 
            style={styles.cancelBtn} 
            onPress={onCancel}
            activeOpacity={0.7}
          >
            <Text style={styles.cancelBtnText}>Cancel Booking</Text>
          </TouchableOpacity>
        ) : (
          <View /> // Spacer
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  header: {
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  titleText: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  dateText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  detailsGrid: {
    gap: 8,
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500',
    flex: 1,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  earningsView: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  earningsLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  earningsValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#10B981',
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
  },
  cancelBtnText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '700',
  },
});
