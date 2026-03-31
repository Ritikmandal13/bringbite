import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../../constants/Colors';

interface ActiveTaskCardProps {
  task: any;
  onPickup: (orderId: string) => void;
  onComplete: (orderId: string) => void;
}

const ActiveTaskCard: React.FC<ActiveTaskCardProps> = ({ task, onPickup, onComplete }) => {
  const isPickup = task.deliveryStatus === 'ASSIGNED';
  const bgColor = isPickup ? '#FFF7ED' : '#ECFDF5';
  const borderColor = isPickup ? '#FDBA74' : '#6EE7B7';
  const accentColor = isPickup ? Colors.warning : Colors.success;

  const handleNavigation = () => {
    const lat = isPickup ? task.restaurant.latitude : task.deliveryLat;
    const lng = isPickup ? task.restaurant.longitude : task.deliveryLng;
    
    if (!lat || !lng) {
      alert('Location coordinates not available');
      return;
    }
    
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    Linking.openURL(url);
  };

  const handleCall = () => {
    // Implement call functionality
    alert('Call functionality');
  };

  return (
    <View style={[styles.container, { backgroundColor: bgColor, borderColor }]}>
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: accentColor }]}>
          <Ionicons name="cube" size={28} color="#fff" />
        </View>
        <View style={styles.headerInfo}>
          <Text style={[styles.statusBadge, { color: accentColor }]}>
            {isPickup ? 'HEADING TO RESTAURANT' : 'ON THE WAY TO CUSTOMER'}
          </Text>
          <Text style={styles.restaurantName}>{task.restaurant?.businessName || 'Restaurant'}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: accentColor }]}>
          <Text style={styles.badgeText}>{isPickup ? 'ARRIVING' : 'ACTIVE'}</Text>
        </View>
      </View>

      <View style={styles.locationSection}>
        <Ionicons name="location" size={18} color={Colors.textSecondary} />
        <View style={styles.locationInfo}>
          <Text style={styles.locationLabel}>
            {isPickup ? 'Pickup At' : 'Deliver To'}
          </Text>
          <Text style={styles.locationAddress}>
            {isPickup ? task.restaurant?.address : task.deliveryAddress}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton} onPress={handleCall}>
          <Ionicons name="call" size={18} color={Colors.text} />
          <Text style={styles.actionButtonText}>CALL</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={handleNavigation}>
          <Ionicons name="navigate" size={18} color={Colors.text} />
          <Text style={styles.actionButtonText}>GUIDE</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={[styles.mainButton, { backgroundColor: accentColor }]}
        onPress={() => isPickup ? onPickup(task.id) : onComplete(task.id)}
      >
        <Text style={styles.mainButtonText}>
          {isPickup ? 'PICK UP ORDER' : 'CONFIRM DELIVERY'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 24,
    padding: 24,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    flex: 1,
  },
  statusBadge: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  restaurantName: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  locationSection: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  locationInfo: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  locationAddress: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.lightGray,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.text,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  mainButton: {
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  mainButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
});

export default ActiveTaskCard;
