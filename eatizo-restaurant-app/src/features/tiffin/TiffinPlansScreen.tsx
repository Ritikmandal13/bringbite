import React from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView,
  ActivityIndicator, RefreshControl, Image, Platform, Switch, Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Plus, Calendar, Clock, Star, Power } from 'lucide-react-native';
import { useMenu } from '@/hooks';
import { COLORS } from '@/constants/colors';

export default function TiffinPlansScreen() {
  const router = useRouter();
  const { items, loading, refetch, toggleItem } = useMenu();

  // Filter items that are tiffin subscription plans
  const tiffinPlans = items.filter((item: any) => item.isTiffin);

  const handleToggle = async (id: string) => {
    const success = await toggleItem(id);
    if (success) {
      Alert.alert('Updated', 'Subscription status changed successfully.');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backIcon}>
          <ChevronLeft size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tiffin Subscription Plans</Text>
        <TouchableOpacity 
          style={styles.addButton} 
          onPress={() => router.push('/tiffin/add')}
        >
          <Plus size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={false} onRefresh={refetch} tintColor={COLORS.primary} />
        }
      >
        {loading && tiffinPlans.length === 0 ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
        ) : tiffinPlans.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No Tiffin Plans Yet</Text>
            <Text style={styles.emptyText}>Create subscription plans for regular daily, weekly or monthly meals.</Text>
            <TouchableOpacity 
              style={styles.emptyBtn}
              onPress={() => router.push('/tiffin/add')}
            >
              <Text style={styles.emptyBtnText}>Create First Plan</Text>
            </TouchableOpacity>
          </View>
        ) : (
          tiffinPlans.map((plan: any) => (
            <View key={plan.id} style={styles.planCard}>
              <View style={styles.planHeader}>
                {plan.image ? (
                  <Image source={{ uri: plan.image }} style={styles.planImage} />
                ) : (
                  <View style={[styles.planImage, styles.placeholderImage]}>
                    <Text style={styles.placeholderText}>Tiffin</Text>
                  </View>
                )}
                
                <View style={styles.planInfo}>
                  <View style={styles.badgeRow}>
                    <View style={[styles.vegBadge, plan.veg ? styles.veg : styles.nonVeg]}>
                      <View style={[styles.vegDot, plan.veg ? styles.vegD : styles.nonVegD]} />
                    </View>
                    {plan.popular && (
                      <View style={styles.trendingBadge}>
                        <Star size={10} color="#EAB308" fill="#EAB308" />
                        <Text style={styles.trendingText}>TRENDING</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.planName}>{plan.name}</Text>
                  <Text style={styles.planPrice}>₹{plan.price}</Text>
                </View>
              </View>

              <Text style={styles.planDesc} numberOfLines={2}>
                {plan.description || 'No description provided.'}
              </Text>

              {/* Tiffin Specific Configurations details */}
              <View style={styles.configsRow}>
                <View style={styles.configItem}>
                  <Clock size={14} color="#64748B" />
                  <Text style={styles.configText}>
                    {plan.mealType === 'BOTH' ? 'Lunch & Dinner' : plan.mealType === 'DINNER' ? 'Dinner Only' : 'Lunch Only'}
                  </Text>
                </View>
                <View style={styles.configItem}>
                  <Calendar size={14} color="#64748B" />
                  <Text style={styles.configText}>
                    {plan.planType === 'MONTHLY' ? 'Monthly Plan' : plan.planType === 'WEEKLY' ? 'Weekly Plan' : 'Daily Plan'}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.cardActions}>
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Active / Orderable</Text>
                  <Switch
                    value={plan.available}
                    onValueChange={() => handleToggle(plan.id)}
                    trackColor={{ true: COLORS.primary, false: '#E2E8F0' }}
                    thumbColor="#FFFFFF"
                  />
                </View>
                <TouchableOpacity 
                  style={styles.editBtn}
                  onPress={() => router.push(`/tiffin/edit?id=${plan.id}`)}
                >
                  <Text style={styles.editBtnText}>Edit Plan</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
    paddingHorizontal: 16, 
    paddingTop: Platform.OS === 'ios' ? 16 : 44, 
    paddingBottom: 16, 
    backgroundColor: '#ffffff', 
    borderBottomWidth: 1.5, 
    borderBottomColor: '#F1F5F9' 
  },
  backIcon: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  addButton: {
    backgroundColor: COLORS.primary,
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  scrollContent: { padding: 20, gap: 16 },
  emptyState: { 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 80, 
    paddingHorizontal: 20 
  },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: '#0F172A', marginBottom: 8 },
  emptyText: { fontSize: 14, color: '#64748B', textAlign: 'center', marginBottom: 24, lineHeight: 20, fontWeight: '500' },
  emptyBtn: { 
    backgroundColor: COLORS.primary, 
    paddingHorizontal: 24, 
    paddingVertical: 14, 
    borderRadius: 14,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  emptyBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
  planCard: { 
    backgroundColor: '#ffffff', 
    borderRadius: 20, 
    padding: 16, 
    borderWidth: 1.5, 
    borderColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 2,
  },
  planHeader: { flexDirection: 'row', gap: 14 },
  planImage: { width: 80, height: 80, borderRadius: 12, resizeMode: 'cover' },
  placeholderImage: { backgroundColor: '#F8FAFC', justifyContent: 'center', alignItems: 'center' },
  placeholderText: { fontSize: 13, fontWeight: '700', color: '#94A3B8' },
  planInfo: { flex: 1, gap: 4 },
  badgeRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  vegBadge: { width: 14, height: 14, borderWidth: 1, borderRadius: 3, justifyContent: 'center', alignItems: 'center' },
  veg: { borderColor: '#10B981' },
  nonVeg: { borderColor: '#EF4444' },
  vegDot: { width: 6, height: 6, borderRadius: 3 },
  vegD: { backgroundColor: '#10B981' },
  nonVegD: { backgroundColor: '#EF4444' },
  trendingBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#FEF08A', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  trendingText: { fontSize: 9, fontWeight: '800', color: '#854D0E' },
  planName: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  planPrice: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  planDesc: { fontSize: 13, color: '#64748B', marginTop: 12, lineHeight: 18, fontWeight: '500' },
  configsRow: { flexDirection: 'row', gap: 16, marginTop: 12 },
  configItem: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#F8FAFC', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  configText: { fontSize: 12, fontWeight: '600', color: '#475569' },
  divider: { height: 1.5, backgroundColor: '#F1F5F9', marginVertical: 14 },
  cardActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusLabel: { fontSize: 13, fontWeight: '700', color: '#334155' },
  editBtn: { 
    borderWidth: 1.5, 
    borderColor: '#E2E8F0', 
    borderRadius: 10, 
    paddingHorizontal: 16, 
    paddingVertical: 8 
  },
  editBtnText: { fontSize: 13, fontWeight: '700', color: '#475569' },
});
