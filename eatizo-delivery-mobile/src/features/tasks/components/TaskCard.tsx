import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../../constants/Colors';

interface TaskCardProps {
  task: any;
  onAccept: (orderId: string) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onAccept }) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.iconContainer}>
            <Ionicons name="cube" size={24} color={Colors.success} />
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.restaurantName}>{task.restaurant.businessName}</Text>
            <Text style={styles.address} numberOfLines={1}>
              {task.restaurant.address}, {task.restaurant.city}
            </Text>
          </View>
        </View>
        <View style={styles.earningsContainer}>
          <Text style={styles.earningsAmount}>₹{task.deliveryEarningAmount || 40}</Text>
          <Text style={styles.earningsLabel}>Earnings</Text>
        </View>
      </View>

      <View style={styles.details}>
        <View style={styles.detailItem}>
          <Ionicons name="navigate" size={14} color={Colors.textSecondary} />
          <Text style={styles.detailText}>Direct Delivery</Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="time" size={14} color={Colors.textSecondary} />
          <Text style={styles.detailText}>ASAP</Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="cash" size={14} color={Colors.textSecondary} />
          <Text style={styles.detailText}>Total: ₹{task.totalAmount}</Text>
        </View>
      </View>

      <View style={styles.deliverySection}>
        <View style={styles.deliveryInfo}>
          <Ionicons name="location" size={18} color={Colors.primary} />
          <View style={styles.deliveryDetails}>
            <Text style={styles.customerName}>{task.customerName}</Text>
            <Text style={styles.deliveryAddress} numberOfLines={2}>{task.deliveryAddress}</Text>
          </View>
        </View>
        <TouchableOpacity 
          style={styles.acceptButton}
          onPress={() => onAccept(task.id)}
        >
          <Text style={styles.acceptButtonText}>Accept Task</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  headerLeft: {
    flexDirection: 'row',
    gap: 12,
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    backgroundColor: `${Colors.success}15`,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    flex: 1,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  address: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  earningsContainer: {
    alignItems: 'flex-end',
  },
  earningsAmount: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.success,
    marginBottom: 2,
  },
  earningsLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  details: {
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  deliverySection: {
    backgroundColor: Colors.lightGray,
    padding: 20,
  },
  deliveryInfo: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  deliveryDetails: {
    flex: 1,
  },
  customerName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  deliveryAddress: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  acceptButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  acceptButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});

export default TaskCard;
