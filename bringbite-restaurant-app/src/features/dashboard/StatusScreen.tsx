import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity,
  StyleSheet, SafeAreaView, Switch, Platform, StatusBar, ScrollView, Alert, ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Settings, ChevronRight } from 'lucide-react-native';
import { THEME } from '@/constants/theme';
import api from '@/services/api';

export default function StatusScreen() {
  const router = useRouter();
  const [isAccepting, setIsAccepting] = useState(true);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [restaurantName, setRestaurantName] = useState('Arjun');
  const [restaurantId, setRestaurantId] = useState('addd1');

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await api.get('/restaurant/settings');
        setIsAccepting(res.data.data.acceptingOrders);
        setRestaurantName(res.data.data.restaurantName || 'Arjun');
      } catch (err) {
        Alert.alert('Error', 'Failed to fetch restaurant status');
      } finally {
        setLoading(false);
      }
    };
    fetchStatus();
  }, []);

  const handleToggle = async (val: boolean) => {
    setToggling(true);
    try {
      const res = await api.patch('/restaurant/settings/toggle-status');
      setIsAccepting(res.data.data.isActive);
    } catch (err) {
      Alert.alert('Error', 'Failed to update restaurant status');
    } finally {
      setToggling(false);
    }
  };

  return (
    <View style={styles.outer}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          {/* --- HEADER --- */}
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                <ArrowLeft size={28} color="#000" strokeWidth={2.5} />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Restaurant status</Text>
            </View>
            <Text style={styles.headerSubtitle}>You are mapped to 1 restaurant</Text>
          </View>

          {loading ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <ActivityIndicator color={THEME.colors.primary} size="large" />
            </View>
          ) : (
            <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
              {/* --- MAIN CARD --- */}
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.resName}>{restaurantName}</Text>
                    <Text style={styles.resId}>nagpur, wardha</Text>
                  </View>
                  <TouchableOpacity style={styles.settingsBtn}>
                    <Settings size={22} color="#94A3B8" strokeWidth={2} />
                  </TouchableOpacity>
                </View>

                <View style={styles.statusSection}>
                  <View style={styles.statusRow}>
                    <Text style={styles.statusLabel}>Delivery status</Text>
                    {toggling ? (
                      <ActivityIndicator color={THEME.colors.primary} style={{ marginRight: 10 }} />
                    ) : (
                      <Switch
                        value={isAccepting}
                        onValueChange={handleToggle}
                        trackColor={{ false: '#E2E8F0', true: THEME.colors.primary }}
                        thumbColor="#fff"
                        style={{ transform: [{ scaleX: 1.2 }, { scaleY: 1.2 }] }}
                      />
                    )}
                  </View>
                  
                  <View style={styles.indicatorRow}>
                    <View style={[styles.dot, { backgroundColor: isAccepting ? '#10B981' : '#64748B' }]} />
                    <Text style={[styles.indicatorText, { color: isAccepting ? '#10B981' : '#64748B' }]}>
                      {isAccepting ? 'Receiving orders' : 'Not receiving orders'}
                    </Text>
                  </View>
                </View>

                {/* Slot Section */}
                <View style={styles.slotSection}>
                  <Text style={styles.slotLabel}>Current delivery slot</Text>
                  <View style={styles.slotRow}>
                    <View style={styles.slotTimeContainer}>
                      <Text style={styles.slotTime}>Daily 9:00 am - 10:00 pm</Text>
                    </View>
                    <TouchableOpacity style={styles.detailsBtn}>
                      <Text style={styles.detailsText}>Details</Text>
                      <ChevronRight size={18} color={THEME.colors.primary} strokeWidth={4} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </ScrollView>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { flex: 1, backgroundColor: '#fff' },
  safeArea: { 
    flex: 1, 
    backgroundColor: '#fff',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 
  },
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  backBtn: { marginRight: 15 },
  headerTitle: { fontSize: 22, fontWeight: '900', color: '#000', letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 14, color: '#94A3B8', marginLeft: 43, fontWeight: '600' },
  
  scroll: { flex: 1, padding: 16 },
  card: {
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.borderRadius.xl,
    padding: 24,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: THEME.colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 3,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 35 },
  resName: { fontSize: 24, fontWeight: '900', color: THEME.colors.secondary, letterSpacing: -0.5 },
  resId: { fontSize: 14, color: THEME.colors.text.muted, marginTop: 4, fontWeight: '700' },
  settingsBtn: { backgroundColor: THEME.colors.background, padding: 10, borderRadius: 25, borderWidth: 1, borderColor: '#F1F5F9' },
  
  statusSection: { marginBottom: 35 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  statusLabel: { fontSize: 18, fontWeight: '900', color: THEME.colors.secondary },
  
  indicatorRow: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  indicatorText: { fontSize: 16, fontWeight: '800' },
  
  slotSection: { borderTopWidth: 1.5, borderTopColor: THEME.colors.background, paddingTop: 24 },
  slotLabel: { fontSize: 14, color: THEME.colors.text.muted, fontWeight: '800', marginBottom: 10 },
  slotRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  slotTimeContainer: { flex: 1 },
  slotTime: { fontSize: 16, fontWeight: '900', color: THEME.colors.secondary, letterSpacing: -0.5 },
  detailsBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  detailsText: { fontSize: 16, fontWeight: '800', color: THEME.colors.primary },
});
