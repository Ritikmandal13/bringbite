import { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, ActivityIndicator, RefreshControl, Modal, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Download, TrendingUp, IndianRupee, Clock, Percent, FileText, CreditCard, X } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import api from '../../services/api';

const GST_MONTHS = ['Mar 2026', 'Feb 2026', 'Jan 2026'];

export default function EarningsScreen() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState<any>(null);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [bank, setBank] = useState({ bankName: 'Not Set', accountNumber: '****' });
  const [showBankModal, setShowBankModal] = useState(false);
  const [bankLoading, setBankLoading] = useState(false);
  const [bankForm, setBankForm] = useState({ bankName: '', accountNumber: '', ifscCode: '', accountHolderName: '' });

  const fetchData = async () => {
    try {
      const [summaryRes, payoutsRes, bankRes] = await Promise.all([
        api.get('/restaurant/earnings/summary'),
        api.get('/restaurant/earnings/payouts'),
        api.get('/restaurant/settings/bank'),
      ]);
      setSummary(summaryRes.data.data);
      setPayouts(payoutsRes.data.data.payouts || []);
      const bd = bankRes.data.data.bankDetails;
      if (bd?.bankName) setBank({ bankName: bd.bankName, accountNumber: '****' + bd.accountNumber?.slice(-4) });
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleUpdateBank = async () => {
    if (!bankForm.bankName || !bankForm.accountNumber || !bankForm.ifscCode || !bankForm.accountHolderName) {
      return Alert.alert('Error', 'All fields are required');
    }
    setBankLoading(true);
    try {
      await api.put('/restaurant/settings/bank', bankForm);
      setShowBankModal(false);
      fetchData();
      Alert.alert('Success', 'Bank details updated successfully');
    } catch (e) {
      Alert.alert('Error', 'Failed to update bank details');
    } finally {
      setBankLoading(false);
    }
  };

  const daysText = summary?.daysUntilSettlement === 1
    ? 'Due tomorrow'
    : summary?.daysUntilSettlement
    ? `Due in ${summary.daysUntilSettlement} days`
    : 'Due soon';

  const statCards = summary ? [
    { label: "Today's Earnings", value: `₹${summary.todayEarnings?.toLocaleString('en-IN') || 0}`, sub: `+${summary.todayGrowth || 0}%`, icon: IndianRupee, color: Colors.success, bg: Colors.successLight },
    { label: 'Weekly Revenue', value: `₹${summary.weeklyRevenue?.toLocaleString('en-IN') || 0}`, sub: `+${summary.weeklyGrowth || 0}%`, icon: TrendingUp, color: Colors.primary, bg: Colors.primaryLight },
    { label: 'Pending Payout', value: `₹${summary.pendingPayout?.toLocaleString('en-IN') || 0}`, sub: daysText, icon: Clock, color: Colors.warning, bg: Colors.warningLight },
    { label: 'Total Commission', value: `₹${summary.totalCommission?.toLocaleString('en-IN') || 0}`, sub: '20% Avg', icon: Percent, color: Colors.blue, bg: Colors.blueLight },
  ] : [];

  const statusColor = (s: string) => s === 'SETTLED' ? Colors.success : s === 'PENDING' ? Colors.warning : Colors.blue;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={Colors.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Earnings</Text>
          <TouchableOpacity style={styles.downloadBtn}>
            <Download size={18} color={Colors.text} />
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator color={Colors.primary} style={{ marginTop: 40 }} />
        ) : (
          <>
            {/* Stats Grid */}
            <View style={styles.statsGrid}>
              {statCards.map((s) => (
                <View key={s.label} style={[styles.statCard, { backgroundColor: s.bg }]}>
                  <View style={[styles.statIcon, { backgroundColor: s.color + '20' }]}>
                    <s.icon size={20} color={s.color} />
                  </View>
                  <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
                  <Text style={styles.statLabel}>{s.label}</Text>
                  <Text style={[styles.statSub, { color: s.color }]}>{s.sub}</Text>
                </View>
              ))}
            </View>

            {/* GST Invoices - dark card */}
            <View style={styles.gstCard}>
              <View style={styles.gstGlow} />
              <Text style={styles.gstTitle}>GST Invoices</Text>
              <Text style={styles.gstDesc}>Download monthly GST and performance invoices for tax filing.</Text>
              {GST_MONTHS.map((month) => (
                <TouchableOpacity key={month} style={styles.gstRow}>
                  <FileText size={16} color={Colors.primary} />
                  <Text style={styles.gstMonth}>{month}</Text>
                  <Download size={13} color="rgba(255,255,255,0.5)" />
                </TouchableOpacity>
              ))}
            </View>

            {/* Payout Account */}
            <View style={styles.payoutAccountCard}>
              <View style={styles.payoutAccountHeader}>
                <CreditCard size={18} color={Colors.primary} />
                <Text style={styles.payoutAccountTitle}>Payout Account</Text>
              </View>
              <View style={styles.payoutAccountInfo}>
                <Text style={styles.payoutAccountLabel}>PRIMARY BANK</Text>
                <Text style={styles.payoutAccountBank}>{bank.bankName}</Text>
                <Text style={styles.payoutAccountNum}>Account: {bank.accountNumber}</Text>
                <TouchableOpacity onPress={() => setShowBankModal(true)}>
                  <Text style={styles.updateLink}>Update Details</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Payout History */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Payout History</Text>
              {payouts.length === 0 ? (
                <View style={styles.empty}>
                  <IndianRupee size={32} color={Colors.textMuted} />
                  <Text style={styles.emptyText}>No payouts yet</Text>
                </View>
              ) : (
                payouts.map((p) => (
                  <View key={p.payoutId || p.id} style={styles.payoutRow}>
                    <View>
                      <Text style={styles.payoutId}>{p.payoutId}</Text>
                      <Text style={styles.payoutDate}>{new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
                    </View>
                    <View style={styles.payoutRight}>
                      <Text style={styles.payoutAmount}>₹{p.amount?.toLocaleString('en-IN')}</Text>
                      <View style={[styles.payoutBadge, { backgroundColor: statusColor(p.status) + '20' }]}>
                        <Text style={[styles.payoutStatus, { color: statusColor(p.status) }]}>{p.status}</Text>
                      </View>
                    </View>
                  </View>
                ))
              )}
            </View>
          </>
        )}
      </ScrollView>

      {/* Bank Update Modal */}
      <Modal visible={showBankModal} transparent animationType="slide" onRequestClose={() => setShowBankModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update Bank Details</Text>
              <TouchableOpacity onPress={() => setShowBankModal(false)}>
                <X size={22} color={Colors.text} />
              </TouchableOpacity>
            </View>
            {[
              { key: 'bankName', label: 'BANK NAME', placeholder: 'e.g. HDFC Bank India' },
              { key: 'accountNumber', label: 'ACCOUNT NUMBER', placeholder: 'e.g. 12345678901234', keyboard: 'numeric' },
              { key: 'ifscCode', label: 'IFSC CODE', placeholder: 'e.g. HDFC0001234' },
              { key: 'accountHolderName', label: 'ACCOUNT HOLDER NAME', placeholder: 'e.g. Spice Garden Restaurant' },
            ].map((f) => (
              <View key={f.key} style={styles.modalField}>
                <Text style={styles.modalLabel}>{f.label}</Text>
                <TextInput
                  style={styles.modalInput}
                  value={(bankForm as any)[f.key]}
                  onChangeText={(v) => setBankForm((p) => ({ ...p, [f.key]: f.key === 'ifscCode' ? v.toUpperCase() : v }))}
                  placeholder={f.placeholder}
                  placeholderTextColor={Colors.textMuted}
                  keyboardType={(f as any).keyboard || 'default'}
                />
              </View>
            ))}
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowBankModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSaveBtn} onPress={handleUpdateBank} disabled={bankLoading}>
                <Text style={styles.modalSaveText}>{bankLoading ? 'Saving...' : 'Save'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 20, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.dark },
  downloadBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 },
  statCard: { width: '47%', borderRadius: 16, padding: 14, gap: 4 },
  statIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  statValue: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 10, color: Colors.textSecondary, fontWeight: '600' },
  statSub: { fontSize: 10, fontWeight: '700', opacity: 0.7 },
  gstCard: { backgroundColor: Colors.dark, borderRadius: 20, padding: 20, marginBottom: 16, overflow: 'hidden' },
  gstGlow: { position: 'absolute', top: 0, right: 0, width: 100, height: 100, backgroundColor: Colors.primary + '30', borderBottomLeftRadius: 80 },
  gstTitle: { fontSize: 16, fontWeight: '800', color: Colors.white, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  gstDesc: { fontSize: 11, color: 'rgba(255,255,255,0.5)', marginBottom: 14, lineHeight: 16 },
  gstRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  gstMonth: { flex: 1, fontSize: 11, fontWeight: '700', color: Colors.white, textTransform: 'uppercase', letterSpacing: 1 },
  payoutAccountCard: { backgroundColor: Colors.white, borderRadius: 20, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: Colors.border },
  payoutAccountHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  payoutAccountTitle: { fontSize: 14, fontWeight: '800', color: Colors.dark, textTransform: 'uppercase', letterSpacing: 0.3 },
  payoutAccountInfo: { backgroundColor: Colors.background, borderRadius: 14, padding: 14, gap: 3 },
  payoutAccountLabel: { fontSize: 9, fontWeight: '700', color: Colors.textMuted, letterSpacing: 1, textTransform: 'uppercase' },
  payoutAccountBank: { fontSize: 15, fontWeight: '800', color: Colors.dark, textTransform: 'uppercase' },
  payoutAccountNum: { fontSize: 12, color: Colors.textSecondary, marginBottom: 6 },
  updateLink: { fontSize: 10, fontWeight: '700', color: Colors.primary, textTransform: 'uppercase', letterSpacing: 1 },
  section: { backgroundColor: Colors.white, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: Colors.border },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: Colors.dark, textTransform: 'uppercase', letterSpacing: 0.3, marginBottom: 12 },
  payoutRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border },
  payoutId: { fontSize: 13, fontWeight: '700', color: Colors.dark },
  payoutDate: { fontSize: 11, color: Colors.textMuted, marginTop: 2 },
  payoutRight: { alignItems: 'flex-end', gap: 4 },
  payoutAmount: { fontSize: 15, fontWeight: '800', color: Colors.dark },
  payoutBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  payoutStatus: { fontSize: 9, fontWeight: '700', letterSpacing: 0.5 },
  empty: { alignItems: 'center', paddingVertical: 32, gap: 8 },
  emptyText: { fontSize: 13, color: Colors.textMuted },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: Colors.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: Colors.dark, textTransform: 'uppercase' },
  modalField: { marginBottom: 14 },
  modalLabel: { fontSize: 10, fontWeight: '700', color: Colors.textMuted, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 5 },
  modalInput: { backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 14, fontWeight: '500', color: Colors.text },
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: 8 },
  modalCancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, borderWidth: 2, borderColor: Colors.border, alignItems: 'center' },
  modalCancelText: { fontSize: 13, fontWeight: '700', color: Colors.dark, textTransform: 'uppercase' },
  modalSaveBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, backgroundColor: Colors.primary, alignItems: 'center' },
  modalSaveText: { fontSize: 13, fontWeight: '700', color: Colors.white, textTransform: 'uppercase' },
});
