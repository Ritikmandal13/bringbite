import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// ─── Brand Colors ─────────────────────────────────────────────────────────────

const BRAND = {
  orange: '#E8500A',
  green: '#4CAF50',
  navy: '#1C1C2E',
};

// ─── Component ────────────────────────────────────────────────────────────────

const VerificationPendingCard: React.FC = () => {
  return (
    <View style={styles.card}>
      <View style={styles.iconWrapper}>
        <Ionicons name="time" size={42} color={BRAND.orange} />
      </View>
      
      <Text style={styles.title}>Under Verification</Text>
      
      <Text style={styles.description}>
        Your profile and submitted documents are currently being reviewed by our team.
      </Text>
      
      <View style={styles.infoBox}>
        <View style={styles.infoRow}>
          <Ionicons name="checkmark-circle" size={18} color={BRAND.green} />
          <Text style={styles.infoText}>Documents Uploaded</Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="checkmark-circle" size={18} color={BRAND.green} />
          <Text style={styles.infoText}>Background Check</Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="ellipse-outline" size={18} color={BRAND.orange} />
          <Text style={[styles.infoText, { color: BRAND.orange, fontWeight: '600' }]}>
            Final Approval Pending
          </Text>
        </View>
      </View>

      <Text style={styles.footerText}>
        This usually takes up to 24-48 hours. We will notify you once approved so you can start delivering!
      </Text>
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 4,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  iconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(232, 80, 10, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: BRAND.navy,
    marginBottom: 10,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
    paddingHorizontal: 10,
  },
  infoBox: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 16,
    gap: 12,
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#334155',
    fontWeight: '500',
  },
  footerText: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 18,
    fontStyle: 'italic',
  },
});

export default VerificationPendingCard;
