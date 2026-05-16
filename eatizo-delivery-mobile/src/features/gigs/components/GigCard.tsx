import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../../constants/Colors';

interface GigCardProps {
  timeRange: string;
  area: string;
  pricePerHour: number;
  totalSlots: number;
  bookedSlots: number;
  isAvailable: boolean;
  isSelected?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}

export const GigCard: React.FC<GigCardProps> = ({
  timeRange,
  area,
  pricePerHour,
  totalSlots,
  bookedSlots,
  isAvailable,
  isSelected = false,
  onPress,
  style,
}) => {
  const availableSlots = totalSlots - bookedSlots;
  const isFull = availableSlots === 0 || !isAvailable;
  const isFillingFast = !isFull && availableSlots <= 3;
  
  const fillPercentage = (bookedSlots / totalSlots) * 100;
  
  return (
    <TouchableOpacity 
      style={[
        styles.card, 
        isSelected && styles.cardSelected,
        isFull && styles.cardDisabled,
        style
      ]}
      onPress={onPress}
      disabled={isFull}
      activeOpacity={0.7}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.timeArea}>
          <Text style={styles.timeText}>{timeRange}</Text>
          <Text style={styles.areaText}>{area}</Text>
        </View>
        <View style={styles.priceTag}>
          <Text style={styles.priceText}>₹{pricePerHour}/hr</Text>
        </View>
      </View>
      
      {/* Progress */}
      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <Text style={styles.slotsText}>
            {isFull ? 'All slots booked' : `${availableSlots} slots available`}
          </Text>
          {isFillingFast && (
            <View style={styles.fastTag}>
              <Ionicons name="flame" size={12} color="#EF4444" />
              <Text style={styles.fastText}>Filling Fast</Text>
            </View>
          )}
        </View>
        
        <View style={styles.progressBarBg}>
          <View 
            style={[
              styles.progressBarFill, 
              { width: `${fillPercentage}%` },
              isFull ? { backgroundColor: '#CBD5E1' } :
              isFillingFast ? { backgroundColor: '#EF4444' } : 
              { backgroundColor: Colors.primary }
            ]} 
          />
        </View>
      </View>
      
      {/* Book Action Text (if not full) */}
      {!isFull && (
        <View style={{ alignItems: 'flex-end', marginTop: 12 }}>
          <Text style={{ color: Colors.primary, fontWeight: '700', fontSize: 14 }}>Book</Text>
        </View>
      )}
    </TouchableOpacity>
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
    position: 'relative',
  },
  cardSelected: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}05`,
  },
  cardDisabled: {
    opacity: 0.6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  timeArea: {
    flex: 1,
  },
  timeText: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 4,
  },
  areaText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  priceTag: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  priceText: {
    color: '#10B981',
    fontWeight: '800',
    fontSize: 13,
  },
  progressContainer: {
    marginTop: 4,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  slotsText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  fastTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  fastText: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: '700',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },

});
