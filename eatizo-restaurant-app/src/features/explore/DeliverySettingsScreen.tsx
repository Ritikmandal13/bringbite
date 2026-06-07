import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Truck, AlertCircle } from 'lucide-react-native';
import { THEME } from '@/constants/theme';

export default function DeliverySettingsScreen() {
  const router = useRouter();
  const [isDeliveryOn, setIsDeliveryOn] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={THEME.colors.secondary} />
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>Delivery Settings</Text>
          <Text style={styles.headerSubtitle}>Manage your delivery status</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Main Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.iconWrapper}>
              <Truck size={22} color={THEME.colors.secondary} />
            </View>
            <View style={styles.cardHeaderText}>
              <Text style={styles.cardTitle}>Delivery Status</Text>
              <Text style={styles.cardSubtitle}>Control when you receive delivery orders</Text>
            </View>
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Turn {isDeliveryOn ? 'off' : 'on'} delivery</Text>
              <View style={styles.statusRow}>
                <View style={[styles.statusDot, isDeliveryOn ? styles.statusDotActive : styles.statusDotInactive]} />
                <Text style={styles.statusText}>
                  {isDeliveryOn ? 'Receiving orders' : 'Not receiving orders'}
                </Text>
              </View>
              {!isDeliveryOn && (
                <View style={styles.warningRow}>
                  <AlertCircle size={14} color={THEME.colors.primary} />
                  <Text style={styles.warningText}>You are outside outlet timings</Text>
                </View>
              )}
            </View>
            <Switch
              value={isDeliveryOn}
              onValueChange={setIsDeliveryOn}
              trackColor={{ false: '#D1D5DB', true: THEME.colors.status.success }}
              thumbColor="#FFFFFF"
              style={styles.switch}
            />
          </View>
        </View>

        {/* Note Card */}
        <View style={styles.noteCard}>
          <Text style={styles.noteText}>
            <Text style={styles.noteTextBold}>Note: </Text>
            When delivery is turned off, customers won't be able to place delivery orders from your restaurant. You can turn it back on anytime.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: THEME.colors.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  iconButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTextContainer: {
    marginLeft: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.colors.secondary,
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 13,
    color: THEME.colors.text.light,
  },
  scrollContent: {
    padding: THEME.spacing.md,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: THEME.borderRadius.lg,
    padding: THEME.spacing.lg,
    marginBottom: THEME.spacing.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: THEME.borderRadius.md,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardHeaderText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.secondary,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: THEME.colors.text.light,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  toggleInfo: {
    flex: 1,
    paddingRight: 16,
  },
  toggleTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.secondary,
    marginBottom: 8,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusDotActive: {
    backgroundColor: THEME.colors.status.success,
  },
  statusDotInactive: {
    backgroundColor: THEME.colors.text.muted,
  },
  statusText: {
    fontSize: 14,
    color: THEME.colors.text.main,
  },
  warningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  warningText: {
    fontSize: 13,
    color: THEME.colors.primary,
    marginLeft: 6,
  },
  switch: {
    transform: [{ scaleX: 1.1 }, { scaleY: 1.1 }],
  },
  noteCard: {
    backgroundColor: '#F0F9FF', // Light blue tint similar to image
    borderRadius: THEME.borderRadius.md,
    padding: THEME.spacing.md,
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  noteText: {
    fontSize: 14,
    color: '#334155', // Slate color for readability
    lineHeight: 20,
  },
  noteTextBold: {
    fontWeight: '700',
    color: THEME.colors.secondary,
  },
});
