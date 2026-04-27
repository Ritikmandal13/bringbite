import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { logout } from '../../../store/slices/authSlice';
import Colors from '../../../constants/Colors';

const ProfileDetailsScreen = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
  };

  const InfoRow = ({ label, value, showEdit = false, isLast = false, isLabelBold = false, icon = null }: any) => (
    <View style={[styles.infoRow, isLast && { borderBottomWidth: 0 }]}>
      <Text style={[styles.infoLabel, isLabelBold && styles.boldLabel]}>{label}</Text>
      <View style={styles.valueContainer}>
        <Text style={styles.infoValue}>{value || '-'}</Text>
        {showEdit && (
          <TouchableOpacity style={{ marginLeft: 8 }}>
            <Ionicons name="pencil" size={16} color={Colors.primary} />
          </TouchableOpacity>
        )}
        {icon && (
          <TouchableOpacity style={{ marginLeft: 8 }}>
            <Ionicons name={icon} size={20} color="#64748B" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const SectionHeader = ({ title }: { title: string }) => (
    <Text style={styles.sectionTitle}>{title}</Text>
  );

  const toTitleCase = (str: string) => {
    if (!str) return '';
    return str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Top Banner / Avatar */}
      <View style={styles.topSection}>
        {user?.avatar ? (
          <Image source={{ uri: user.avatar }} style={styles.fullWidthAvatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Ionicons name="person" size={80} color="#CBD5E1" />
          </View>
        )}
      </View>

      <View style={styles.detailsContainer}>
        {/* Rider Details */}
        <SectionHeader title="Rider details" />
        <View style={styles.card}>
          <InfoRow 
            label={`${toTitleCase(user?.fullName || 'Karan Mehta')} (${user?.id || 'DEL000000'})`} 
            value="" 
            isLabelBold 
          />
          <InfoRow label="Zone" value={user?.zone || 'Not assigned'} />
          <InfoRow label="City" value={user?.city} />
          <InfoRow label="Vehicle type" value={user?.vehicleType} />
          <InfoRow label="Vehicle number" value={user?.vehicleNumber} showEdit isLast />
        </View>

        {/* Documents */}
        <SectionHeader title="Documents" />
        <View style={styles.card}>
          <View style={styles.docRow}>
            <View>
              <Text style={styles.docTitle}>Aadhar Card</Text>
              <Text style={styles.docStatus}>{user?.isVerified ? 'Verified' : 'Not verified'}</Text>
            </View>
            <Ionicons name="eye-outline" size={24} color="#64748B" />
          </View>
          <View style={[styles.docRow, styles.docBorder]}>
            <View>
              <Text style={styles.docTitle}>PAN Card</Text>
              <Text style={styles.docStatus}>{user?.isVerified ? 'Verified' : 'Not verified'}</Text>
            </View>
            <Ionicons name="eye-outline" size={24} color="#64748B" />
          </View>
          <View style={[styles.docRow, { borderBottomWidth: 0 }]}>
            <View>
              <Text style={styles.docTitle}>Driving License</Text>
              <Text style={styles.docStatus}>{user?.isVerified ? 'Verified' : 'Not verified'}</Text>
            </View>
            <Ionicons name="eye-outline" size={24} color="#64748B" />
          </View>
        </View>

        {/* Personal Details */}
        <SectionHeader title="Personal details" />
        <View style={styles.card}>
          <InfoRow label="Phone" value={`+91 ${user?.phone}`} />
          <InfoRow label="Email" value={user?.email} />
          <InfoRow label="Aadhar Card Number" value={user?.aadharNumber} />
          <InfoRow label="Rating" value={user?.rating && user.rating > 0 ? user.rating.toFixed(1) : '-'} />
          <InfoRow label="Wallet Balance" value={`₹${user?.walletBalance ?? '0.00'}`} />
          <InfoRow label="Status" value={user?.isVerified ? 'Active' : 'Pending'} isLast />
        </View>

        {/* Bank Details */}
        <View style={styles.bankHeader}>
           <SectionHeader title="Bank details" />
           <TouchableOpacity style={styles.editRow}>
              <Ionicons name="pencil" size={14} color={Colors.primary} />
              <Text style={styles.editText}>Edit</Text>
           </TouchableOpacity>
        </View>
        <View style={styles.card}>
          <InfoRow label="Account Holder Name" value="-" />
          <InfoRow label="Account Number" value="-" />
          <InfoRow label="IFSC Code" value="-" />
          <InfoRow label="Bank Name" value="-" />
          <InfoRow label="PAN Card Number" value={user?.panNumber} isLast />
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#DC2626" />
          <Text style={styles.logoutText}>Logout Account</Text>
        </TouchableOpacity>

        <Text style={styles.version}>BringBite Partner v1.0.0</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  content: {
    paddingBottom: 120, // Enough space for floating banner
  },
  topSection: {
    width: '100%',
    height: 400,
    backgroundColor: '#fff',
    marginBottom: 15,
  },
  fullWidthAvatar: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailsContainer: {
    paddingHorizontal: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 10,
    marginTop: 10,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  infoLabel: {
    fontSize: 14,
    color: '#475569',
    flex: 1,
  },
  boldLabel: {
    fontWeight: '700',
    color: '#0F172A',
    fontSize: 15,
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    textAlign: 'right',
  },
  docRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  docBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  docTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  docStatus: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  bankHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '700',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 15,
    borderWidth: 1,
    borderColor: '#FEE2E2',
    marginTop: 10,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#DC2626',
  },
  version: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 20,
    letterSpacing: 1,
  },
});

export default ProfileDetailsScreen;
