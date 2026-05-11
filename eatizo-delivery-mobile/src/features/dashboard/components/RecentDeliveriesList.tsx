import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../../constants/Colors';

interface Delivery {
  id: string;
  restaurant: string;
  customer: string;
  amount: number;
  time: string;
  status: string;
}

interface RecentDeliveriesListProps {
  deliveries: Delivery[];
}

const RecentDeliveriesList: React.FC<RecentDeliveriesListProps> = ({ deliveries }) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Recent Deliveries</Text>
        <TouchableOpacity>
          <Text style={styles.viewAll}>View All →</Text>
        </TouchableOpacity>
      </View>

      {deliveries.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons name="cube-outline" size={32} color={Colors.textSecondary} />
          </View>
          <Text style={styles.emptyTitle}>No deliveries yet</Text>
          <Text style={styles.emptySubtitle}>Complete your first delivery to see history here</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {deliveries.map((delivery) => (
            <View key={delivery.id} style={styles.deliveryCard}>
              <View style={styles.deliveryContent}>
                <View style={styles.deliveryLeft}>
                  <View style={styles.checkIcon}>
                    <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
                  </View>
                  <View style={styles.deliveryInfo}>
                    <Text style={styles.restaurantName}>{delivery.restaurant}</Text>
                    <Text style={styles.customerName}>{delivery.customer}</Text>
                  </View>
                </View>
                <View style={styles.deliveryRight}>
                  <Text style={styles.amount}>₹{delivery.amount}</Text>
                  <Text style={styles.time}>{delivery.time}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
  },
  viewAll: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    backgroundColor: Colors.lightGray,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  list: {
    gap: 12,
  },
  deliveryCard: {
    backgroundColor: Colors.lightGray,
    borderRadius: 16,
    padding: 16,
  },
  deliveryContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deliveryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  checkIcon: {
    width: 40,
    height: 40,
    backgroundColor: `${Colors.success}15`,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deliveryInfo: {
    flex: 1,
  },
  restaurantName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 2,
  },
  customerName: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  deliveryRight: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 2,
  },
  time: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
});

export default RecentDeliveriesList;
