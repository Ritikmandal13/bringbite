import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, Platform, StatusBar,
  FlatList, ActivityIndicator, Alert, Vibration
} from 'react-native';
import { useRouter } from 'expo-router';
import { THEME } from '@/constants/theme';
import { useOrders } from '@/hooks';
import api from '@/services/api';

// Sub-components
import { OrdersHeader } from './components/OrdersHeader';
import { StatusTabs } from './components/StatusTabs';
import { EmptyOrdersState } from './components/EmptyOrdersState';
import { OrderCard } from './components/OrderCard';
import { PrepTimeModal } from './components/PrepTimeModal';

const STATUS_TABS = ['Incoming', 'Preparing', 'Ready', 'Completed', 'Cancelled'];

const STATUS_MAPPING: Record<string, string[]> = {
  Incoming: ['pending'],
  Preparing: ['preparing'],
  Ready: ['ready'],
  Completed: ['completed'],
  Cancelled: ['cancelled']
};

export default function OrdersScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('Incoming');
  const [isOnline, setIsOnline] = useState(true);
  const [fetchingSettings, setFetchingSettings] = useState(true);
  const { orders, loading, refetch, updateStatus } = useOrders();

  // State for Prep Time Modal
  const [prepModalOrder, setPrepModalOrder] = useState<any>(null);

  // Fetch settings for online status on load
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/restaurant/settings');
        setIsOnline(res.data.data.acceptingOrders);
      } catch (err) {
        console.error('Error fetching settings:', err);
      } finally {
        setFetchingSettings(false);
      }
    };
    fetchSettings();
    const interval = setInterval(refetch, 10000); // refresh orders list every 10 seconds
    return () => clearInterval(interval);
  }, []);

  // Vibration logic for pending (Incoming) orders
  useEffect(() => {
    const hasIncoming = orders.some((o: any) => o.status === 'pending');
    if (hasIncoming) {
      // Vibrate pattern: wait 1s, vibrate 1s, repeat
      Vibration.vibrate([1000, 1000], true);
    } else {
      Vibration.cancel();
    }
    return () => Vibration.cancel();
  }, [orders]);

  const handleAcceptOrder = (order: any) => {
    setPrepModalOrder(order);
  };

  const confirmAccept = async (minutes: number) => {
    if (!prepModalOrder) return;
    try {
      await updateStatus(prepModalOrder.id, 'PREPARING', minutes);
      setPrepModalOrder(null);
      refetch();
      Alert.alert('Success', 'Order accepted and kitchen notified!');
    } catch (err) {
      Alert.alert('Error', 'Failed to accept order');
    }
  };

  const handleFinishPreparing = async (orderId: string) => {
    try {
      await updateStatus(orderId, 'READY');
      refetch();
      Alert.alert('Success', 'Order marked as Ready for Pickup!');
    } catch (err) {
      Alert.alert('Error', 'Failed to update status');
    }
  };

  const handleHandover = async (orderId: string) => {
    try {
      await updateStatus(orderId, 'COMPLETED');
      refetch();
      Alert.alert('Success', 'Handover confirmed!');
    } catch (err) {
      Alert.alert('Error', 'Failed to complete order');
    }
  };

  const filteredOrders = orders.filter((order: any) => {
    const targetStatuses = STATUS_MAPPING[activeTab] || [];
    return targetStatuses.includes(order.status);
  });

  return (
    <View style={styles.outerContainer}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          
          <OrdersHeader 
            isOnline={isOnline} 
            onStatusPress={() => router.push('/manage/status')} 
          />

          <StatusTabs 
            tabs={STATUS_TABS} 
            activeStatus={activeTab} 
            onTabPress={setActiveTab} 
          />

          {/* Incoming Orders Visual Warning Banner */}
          {orders.some((o: any) => o.status === 'pending') && (
            <View style={styles.alertBanner}>
              <Text style={styles.alertBannerText}>⚠️ ACTION REQUIRED: NEW INCOMING ORDERS WAITING</Text>
            </View>
          )}

          {/* --- CONTENT --- */}
          <View style={styles.content}>
            <View style={styles.contentHeader}>
              <Text style={styles.contentTitle}>{activeTab} orders</Text>
              <Text style={styles.countText}>{filteredOrders.length} active</Text>
            </View>

            {loading && filteredOrders.length === 0 ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color={THEME.colors.primary} size="large" />
              </View>
            ) : filteredOrders.length === 0 ? (
              <EmptyOrdersState status={activeTab} />
            ) : (
              <FlatList
                data={filteredOrders}
                keyExtractor={(item: any) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 100 }}
                renderItem={({ item }: { item: any }) => (
                  <OrderCard
                    item={item}
                    onAccept={handleAcceptOrder}
                    onReject={(id: string) => updateStatus(id, 'CANCELLED')}
                    onReady={handleFinishPreparing}
                    onHandover={handleHandover}
                  />
                )}
              />
            )}
          </View>

          {/* Prep Time Modal */}
          <PrepTimeModal
            visible={!!prepModalOrder}
            order={prepModalOrder}
            onClose={() => setPrepModalOrder(null)}
            onConfirm={confirmAccept}
          />

        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: { flex: 1, backgroundColor: '#fff' },
  safeArea: { 
    flex: 1, 
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 
  },
  container: { flex: 1 },
  content: { flex: 1, paddingHorizontal: THEME.spacing.md, paddingTop: 10 },
  contentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  contentTitle: { fontSize: 20, fontWeight: '900', color: THEME.colors.text.main },
  countText: { fontSize: 13, fontWeight: '800', color: THEME.colors.text.muted },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  alertBanner: {
    backgroundColor: '#EF4444',
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertBannerText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '900',
  },
});
