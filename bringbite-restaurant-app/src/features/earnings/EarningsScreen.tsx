import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  RefreshControl, ActivityIndicator, StyleSheet,
  Platform,
} from 'react-native';
import { 
  IndianRupee, TrendingUp, ShoppingBag, 
  ChevronDown, ChevronUp, Download, Calendar, 
  Wallet, Bell, Menu 
} from 'lucide-react-native';
import { useEarnings } from '@/hooks';
import { COLORS } from '@/constants/colors';

const DATE_RANGES = [
  { key: 'last_7_days', label: 'Last 7 days', subLabel: "9 May'26 - 16 May'26" },
  { key: 'last_30_days', label: 'Last 30 days', subLabel: "16 Apr'26 - 16 May'26" },
  { key: 'this_week', label: 'This week', subLabel: "11 May'26 - 17 May'26" },
  { key: 'last_week', label: 'Last week', subLabel: "4 May'26 - 10 May'26" },
  { key: 'this_month', label: 'This month', subLabel: "1 May'26 - 31 May'26" },
  { key: 'last_month', label: 'Last month', subLabel: "1 Apr'26 - 30 Apr'26" },
];

export default function EarningsScreen() {
  const { earnings, loading, period, setPeriod, refetch } = useEarnings();
  const [activeTab, setActiveTab] = useState<'payouts' | 'invoices'>('payouts');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedRange, setSelectedRange] = useState(DATE_RANGES[0]);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} />}
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <TouchableOpacity style={styles.headerTitleRow}>
            <Text style={styles.headerTitle}>Rishi's Kitchen</Text>
            <ChevronDown size={18} color={COLORS.text} style={{ marginLeft: 4, marginTop: 2 }} />
          </TouchableOpacity>
          <Text style={styles.headerSubtitle}>ID: REST009861</Text>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconBtn}>
            <Wallet size={22} color={COLORS.text} strokeWidth={2} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn}>
            <Bell size={22} color={COLORS.text} strokeWidth={2} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn}>
            <Menu size={22} color={COLORS.text} strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'payouts' && styles.activeTab]}
          onPress={() => setActiveTab('payouts')}
        >
          <Text style={[styles.tabText, activeTab === 'payouts' && styles.activeTabText]}>
            Payouts
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'invoices' && styles.activeTab]}
          onPress={() => setActiveTab('invoices')}
        >
          <Text style={[styles.tabText, activeTab === 'invoices' && styles.activeTabText]}>
            Invoices & Taxes
          </Text>
        </TouchableOpacity>
      </View>

      {loading && !earnings ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <>
          {/* Current Cycle */}
          <Text style={styles.sectionHeading}>Current cycle</Text>
          <View style={styles.currentCycleCard}>
            <View style={styles.currencyRow}>
              <Text style={styles.currencySymbol}>₹</Text>
              <Text style={styles.currencyValue}>
                {earnings?.totalRevenue ? earnings.totalRevenue.toFixed(2) : '0.00'}
              </Text>
            </View>
            <Text style={styles.ordersText}>{earnings?.totalOrders ?? 0} orders</Text>
          </View>

          {/* Past Cycles */}
          <Text style={styles.sectionHeading}>Past cycles</Text>
          <View style={styles.filtersRow}>
            <TouchableOpacity 
              style={[styles.datePickerBtn, showDatePicker && styles.datePickerBtnActive]} 
              onPress={() => setShowDatePicker(!showDatePicker)}
            >
              <Calendar size={18} color={COLORS.textSecondary} />
              <Text style={styles.datePickerText}>
                {selectedRange.subLabel.split(' - ')[0]} - {selectedRange.subLabel.split(' - ')[1].substring(0, 9)}
              </Text>
              {showDatePicker ? (
                <ChevronUp size={18} color={COLORS.textSecondary} style={{ marginLeft: 'auto' }} />
              ) : (
                <ChevronDown size={18} color={COLORS.textSecondary} style={{ marginLeft: 'auto' }} />
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.reportBtn}>
              <Download size={16} color={COLORS.white} />
              <Text style={styles.reportBtnText}>Get report</Text>
              <ChevronDown size={14} color={COLORS.white} style={{ marginLeft: 2 }} />
            </TouchableOpacity>
          </View>

          {/* Dropdown Menu */}
          {showDatePicker && (
            <View style={styles.dropdownContainer}>
              <Text style={styles.dropdownHeader}>Select Date Range</Text>
              {DATE_RANGES.map((range) => (
                <TouchableOpacity 
                  key={range.key} 
                  style={styles.dropdownOption}
                  onPress={() => {
                    setSelectedRange(range);
                    setShowDatePicker(false);
                    // Map local selection to hook's period
                    const periodMap: Record<string, 'week' | 'month' | 'year'> = {
                      'last_7_days': 'week',
                      'this_week': 'week',
                      'last_week': 'week',
                      'last_30_days': 'month',
                      'this_month': 'month',
                      'last_month': 'month',
                    };
                    setPeriod(periodMap[range.key] || 'week');
                  }}
                >
                  <Text style={styles.dropdownOptionLabel}>{range.label}</Text>
                  <Text style={styles.dropdownOptionSub}>{range.subLabel}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Payout History (Optional, based on design) */}
          {earnings?.payouts?.length > 0 && !showDatePicker && (
            <View style={styles.historySection}>
              <Text style={[styles.sectionHeading, { paddingHorizontal: 0 }]}>Payout History</Text>
              <View style={styles.historyCard}>
                {earnings.payouts.map((p: any, index: number) => (
                  <View 
                    key={p.id} 
                    style={[styles.payoutRow, index === earnings.payouts.length - 1 && { borderBottomWidth: 0 }]}
                  >
                    <View>
                      <Text style={styles.payoutDate}>{new Date(p.createdAt).toLocaleDateString()}</Text>
                      <Text style={styles.payoutStatus}>{p.status}</Text>
                    </View>
                    <Text style={styles.payoutAmount}>₹{p.amount}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: COLORS.background 
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 20,
    backgroundColor: COLORS.background,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconBtn: {
    padding: 2,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 24,
    gap: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
  },
  activeTab: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  activeTabText: {
    color: COLORS.white,
  },
  sectionHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  currentCycleCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 24,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  currencyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 6,
    marginRight: 4,
  },
  currencyValue: {
    fontSize: 40,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -1,
  },
  ordersText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    marginTop: 8,
    fontWeight: '500',
  },
  filtersRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 16,
    zIndex: 10,
  },
  datePickerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
  },
  datePickerBtnActive: {
    borderColor: COLORS.border,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  datePickerText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  reportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.text,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 6,
  },
  reportBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
  },
  dropdownContainer: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    borderRadius: 16,
    borderTopLeftRadius: 0,
    marginTop: -16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    borderTopWidth: 0,
    zIndex: 9,
    marginBottom: 20,
  },
  dropdownHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  dropdownOption: {
    paddingVertical: 12,
  },
  dropdownOptionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  dropdownOptionSub: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  historySection: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  historyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
  },
  payoutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  payoutDate: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  payoutStatus: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  payoutAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.success,
  },
});

