import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  fetchAvailableTasks,
  fetchActiveTask,
  acceptTask,
  confirmStartup,
  confirmDelivery,
  fetchOrderHistory
} from '../../../store/slices/riderSlice';
import TaskCard from '../components/TaskCard';
import ActiveTaskCard from '../components/ActiveTaskCard';
import Colors from '../../../constants/Colors';

const TasksScreen = () => {
  const dispatch = useAppDispatch();
  const { availableTasks, currentTask, orderHistory, isLoading } = useAppSelector(state => state.rider);
  const [activeTab, setActiveTab] = useState('available');
  const [refreshing, setRefreshing] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [lastEarnedAmount, setLastEarnedAmount] = useState<number | undefined>(undefined);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    dispatch(fetchAvailableTasks());
    dispatch(fetchActiveTask());
    dispatch(fetchOrderHistory());
  };

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  const handleAccept = async (orderId: string) => {
    const resultAction = await dispatch(acceptTask(orderId));
    if (acceptTask.fulfilled.match(resultAction)) {
      setActiveTab('active');
    }
  };

  const handlePickup = async (orderId: string) => {
    await dispatch(confirmStartup(orderId));
  };

  const handleComplete = async (orderId: string) => {
    const resultAction: any = await dispatch(confirmDelivery(orderId));
    if (confirmDelivery.fulfilled.match(resultAction)) {
      const earnedAmount = resultAction.payload?.earning?.amount || 40;
      setLastEarnedAmount(earnedAmount);
      setShowSuccessModal(true);
      dispatch(fetchAvailableTasks());
      dispatch(fetchOrderHistory());
    }
  };

  const tabs = [
    { id: 'available', label: 'Available', count: availableTasks.length },
    { id: 'active', label: 'Active', count: currentTask ? 1 : 0 },
    { id: 'completed', label: 'Completed', count: orderHistory.length }
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Delivery Tasks</Text>
        <Text style={styles.subtitle}>Manage your pickups and deliveries</Text>
      </View>

      <View style={styles.tabs}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.tabActive]}
            onPress={() => setActiveTab(tab.id)}
          >
            <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>
              {tab.label}
            </Text>
            <View style={[styles.tabBadge, activeTab === tab.id && styles.tabBadgeActive]}>
              <Text style={[styles.tabBadgeText, activeTab === tab.id && styles.tabBadgeTextActive]}>
                {tab.count}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
        }
      >
        {activeTab === 'available' && (
          <View style={styles.tasksList}>
            {availableTasks.length > 0 ? (
              availableTasks.map((task) => (
                <TaskCard key={task.id} task={task} onAccept={handleAccept} />
              ))
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="cube-outline" size={48} color={Colors.textSecondary} />
                <Text style={styles.emptyTitle}>No tasks available</Text>
                <Text style={styles.emptySubtitle}>Check back soon for new delivery opportunities</Text>
              </View>
            )}
          </View>
        )}

        {activeTab === 'active' && (
          <View style={styles.tasksList}>
            {currentTask ? (
              <ActiveTaskCard
                task={currentTask}
                onPickup={handlePickup}
                onComplete={handleComplete}
              />
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="alert-circle-outline" size={48} color={Colors.textSecondary} />
                <Text style={styles.emptyTitle}>No active deliveries</Text>
                <Text style={styles.emptySubtitle}>Accept a task to start delivering</Text>
              </View>
            )}
          </View>
        )}

        {activeTab === 'completed' && (
          <View style={styles.tasksList}>
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Loading...</Text>
              </View>
            ) : orderHistory.length > 0 ? (
              orderHistory.map((order: any) => (
                <View key={order.id} style={styles.completedCard}>
                  <View style={styles.completedContent}>
                    <View style={[
                      styles.completedIcon,
                      { backgroundColor: order.deliveryStatus === 'DELIVERED' ? `${Colors.success}15` : '#FEE2E2' }
                    ]}>
                      <Ionicons
                        name={order.deliveryStatus === 'DELIVERED' ? 'checkmark-circle' : 'close-circle'}
                        size={22}
                        color={order.deliveryStatus === 'DELIVERED' ? Colors.success : '#DC2626'}
                      />
                    </View>
                    <View style={styles.completedInfo}>
                      <Text style={styles.completedRestaurant} numberOfLines={1}>
                        {order.restaurant?.businessName || 'Restaurant'}
                      </Text>
                      <Text style={styles.completedDetails} numberOfLines={1}>
                        {order.customerName} · {order.deliveryAddress}
                      </Text>
                      <Text style={styles.completedTime}>
                        {order.deliveredAt
                          ? new Date(order.deliveredAt).toLocaleString('en-IN', {
                              day: 'numeric', month: 'short', year: 'numeric',
                              hour: '2-digit', minute: '2-digit'
                            })
                          : 'Time N/A'
                        }
                      </Text>
                    </View>
                    <View style={styles.completedRight}>
                      <Text style={styles.completedAmount}>₹{order.deliveryEarningAmount || 40}</Text>
                      <View style={[
                        styles.completedStatus,
                        { backgroundColor: order.deliveryStatus === 'DELIVERED' ? `${Colors.success}15` : '#FEE2E2' }
                      ]}>
                        <Text style={[
                          styles.completedStatusText,
                          { color: order.deliveryStatus === 'DELIVERED' ? Colors.success : '#DC2626' }
                        ]}>
                          {order.deliveryStatus === 'DELIVERED' ? 'Delivered' : 'Failed'}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="checkmark-circle-outline" size={48} color={Colors.textSecondary} />
                <Text style={styles.emptyTitle}>No completed deliveries</Text>
                <Text style={styles.emptySubtitle}>Your completed orders will appear here</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={showSuccessModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIcon}>
              <Ionicons name="checkmark-circle" size={64} color={Colors.success} />
            </View>
            <Text style={styles.modalTitle}>Delivery Success</Text>
            <Text style={styles.modalMessage}>Your earnings have been added to your balance.</Text>
            {lastEarnedAmount && (
              <Text style={styles.modalAmount}>₹{lastEarnedAmount}</Text>
            )}
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setShowSuccessModal(false)}
            >
              <Text style={styles.modalButtonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  tabs: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#fff',
    padding: 6,
    marginHorizontal: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: Colors.text,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: '#fff',
  },
  tabBadge: {
    backgroundColor: Colors.lightGray,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  tabBadgeActive: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  tabBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.text,
  },
  tabBadgeTextActive: {
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  tasksList: {
    gap: 16,
  },
  emptyState: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 48,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  loadingContainer: {
    padding: 48,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  completedCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  completedContent: {
    flexDirection: 'row',
    gap: 16,
  },
  completedIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedInfo: {
    flex: 1,
  },
  completedRestaurant: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  completedDetails: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  completedTime: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  completedRight: {
    alignItems: 'flex-end',
  },
  completedAmount: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.success,
    marginBottom: 8,
  },
  completedStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  completedStatusText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },
  modalIcon: {
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 16,
  },
  modalAmount: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.success,
    marginBottom: 24,
  },
  modalButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 48,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});

export default TasksScreen;
