import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Animated, Easing } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useOrderModal } from '../../context/OrderModalContext';

const IncomingOrderModal = () => {
  const { incomingOrder, showOrderModal, acceptOrder, declineOrder } = useOrderModal();
  
  // Timer for auto-decline
  const [timeLeft, setTimeLeft] = useState(30);
  const progressAnim = React.useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (showOrderModal && incomingOrder) {
      setTimeLeft(incomingOrder.expiresInSeconds || 30);
      progressAnim.setValue(1);
      
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: (incomingOrder.expiresInSeconds || 30) * 1000,
        easing: Easing.linear,
        useNativeDriver: false,
      }).start();

      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            declineOrder(incomingOrder.orderId);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [showOrderModal, incomingOrder]);

  if (!showOrderModal || !incomingOrder) return null;

  return (
    <Modal visible={showOrderModal} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.headerTitle}>New Delivery Request!</Text>

          <View style={styles.earningsPill}>
            <Text style={styles.earningsText}>₹{incomingOrder.earnings.total}</Text>
          </View>

          <View style={styles.routeContainer}>
            <View style={styles.routeItem}>
              <Ionicons name="storefront" size={20} color="#E8500A" style={styles.routeIcon} />
              <View>
                <Text style={styles.routeLabel}>Pick up from</Text>
                <Text style={styles.routeValue} numberOfLines={1}>{incomingOrder.restaurant.name}</Text>
                <Text style={styles.routeSubText}>{incomingOrder.distanceToRestaurant} km</Text>
              </View>
            </View>
            
            <View style={styles.routeLine} />
            
            <View style={styles.routeItem}>
              <Ionicons name="location" size={20} color="#10B981" style={styles.routeIcon} />
              <View>
                <Text style={styles.routeLabel}>Deliver to</Text>
                <Text style={styles.routeValue} numberOfLines={1}>{incomingOrder.customer.area}</Text>
                <Text style={styles.routeSubText}>{incomingOrder.distanceToCustomer} km</Text>
              </View>
            </View>
          </View>

          <View style={styles.progressBarContainer}>
            <Animated.View 
              style={[
                styles.progressBar, 
                { 
                  width: progressAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%']
                  }) 
                }
              ]} 
            />
          </View>
          <Text style={styles.timerText}>{timeLeft} seconds left to accept</Text>

          <View style={styles.actionRow}>
            <TouchableOpacity 
              style={styles.declineBtn}
              onPress={() => declineOrder(incomingOrder.orderId)}
            >
              <Text style={styles.declineText}>Decline</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.acceptBtn}
              onPress={() => acceptOrder(incomingOrder.orderId)}
            >
              <Text style={styles.acceptText}>Accept</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(28, 28, 46, 0.6)',
    justifyContent: 'flex-end',
  },
  card: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 20,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1C1C2E',
    textAlign: 'center',
    marginBottom: 16,
  },
  earningsPill: {
    backgroundColor: '#FFF7ED',
    alignSelf: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
    marginBottom: 24,
  },
  earningsText: {
    fontSize: 28,
    fontWeight: '800',
    color: '#E8500A',
  },
  routeContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  routeItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  routeIcon: {
    marginRight: 16,
  },
  routeLine: {
    width: 2,
    height: 24,
    backgroundColor: '#CBD5E1',
    marginLeft: 9,
    marginVertical: 4,
  },
  routeLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  routeValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1C2E',
  },
  routeSubText: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 2,
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#E8500A',
  },
  timerText: {
    textAlign: 'center',
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
    marginBottom: 24,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 16,
  },
  declineBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  declineText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#64748B',
  },
  acceptBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: '#10B981',
    alignItems: 'center',
  },
  acceptText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
});

export default IncomingOrderModal;
