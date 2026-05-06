import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, Platform, StatusBar
} from 'react-native';
import { useRouter } from 'expo-router';
import { THEME } from '@/constants/theme';

// Sub-components
import { OrdersHeader } from './components/OrdersHeader';
import { StatusTabs } from './components/StatusTabs';
import { EmptyOrdersState } from './components/EmptyOrdersState';

const STATUS_TABS = ['Preparing', 'Ready', 'Out for delivery', 'Scheduled', 'Completed', 'Cancelled'];

export default function OrdersScreen() {
  const router = useRouter();
  const [activeStatus, setActiveStatus] = useState('Preparing');
  const [isOnline, setIsOnline] = useState(false);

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
            activeStatus={activeStatus} 
            onTabPress={setActiveStatus} 
          />

          {/* --- CONTENT --- */}
          <View style={styles.content}>
            <View style={styles.contentHeader}>
              <Text style={styles.contentTitle}>{activeStatus} orders</Text>
              <Text style={styles.countText}>0 active</Text>
            </View>

            <EmptyOrdersState status={activeStatus} />
          </View>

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
  content: { flex: 1, paddingHorizontal: THEME.spacing.md, paddingTop: 30 },
  contentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 50 },
  contentTitle: { fontSize: 20, fontWeight: '900', color: THEME.colors.text.main },
  countText: { fontSize: 13, fontWeight: '800', color: THEME.colors.text.muted },
});
