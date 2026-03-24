import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { logout } from '../../../store/slices/authSlice';
import { fetchStats } from '../../../store/slices/riderSlice';
import Colors from '../../../constants/Colors';

const ProfileScreen = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { stats, performanceStats } = useAppSelector((state) => state.rider);

  useEffect(() => {
    dispatch(fetchStats());
  }, []);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            dispatch(logout());
          }
        }
      ]
    );
  };

  const menuItems = [
    { label: 'Bank Account & Payouts', icon: 'card-outline', color: Colors.success },
    { label: 'Performance & Goals', icon: 'stats-chart-outline', color: Colors.warning },
    { label: 'Identity & Documents', icon: 'document-text-outline', color: '#2563EB' },
    { label: 'Notification Settings', icon: 'notifications-outline', color: '#F59E0B' },
    { label: 'Security & Password', icon: 'shield-checkmark-outline', color: '#A855F7' },
    { label: 'Support & Help Center', icon: 'help-circle-outline', color: Colors.textSecondary }
  ];

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            {user?.avatar ? (
              <Text>Image</Text>
            ) : (
              <Text style={styles.avatarText}>{getInitials(user?.fullName || 'U')}</Text>
            )}
          </View>
          <TouchableOpacity style={styles.cameraButton}>
            <Ionicons name="camera" size={14} color="#fff" />
          </TouchableOpacity>
          <View style={styles.verifiedBadge}>
            <Ionicons name="shield-checkmark" size={10} color="#fff" />
            <Text style={styles.verifiedText}>{user?.isVerified ? 'Verified' : 'Pending'}</Text>
          </View>
        </View>

        <Text style={styles.profileName}>{user?.fullName}</Text>
        <Text style={styles.profileId}>ID: {user?.id.substring(0, 8).toUpperCase()}</Text>

        <View style={styles.profileStats}>
          <View style={styles.profileStat}>
            <Text style={styles.profileStatValue}>
              {performanceStats?.overview?.totalDeliveries ?? stats.totalDeliveries}
            </Text>
            <Text style={styles.profileStatLabel}>Orders</Text>
          </View>
          <View style={styles.profileStatDivider} />
          <View style={styles.profileStat}>
            <Text style={styles.profileStatValue}>
              {performanceStats?.overview?.rating > 0
                ? performanceStats.overview.rating.toFixed(1)
                : (stats.rating > 0 ? stats.rating.toFixed(1) : '—')}
            </Text>
            <Text style={styles.profileStatLabel}>Rating</Text>
          </View>
          <View style={styles.profileStatDivider} />
          <View style={styles.profileStat}>
            <Text style={[
              styles.profileStatValue,
              { color: user?.isAvailable ? Colors.success : Colors.textSecondary }
            ]}>
              {user?.isAvailable ? 'Online' : 'Offline'}
            </Text>
            <Text style={styles.profileStatLabel}>Status</Text>
          </View>
        </View>
      </View>

      <View style={styles.vehicleCard}>
        <View style={styles.vehicleHeader}>
          <Text style={styles.vehicleTitle}>Vehicle Information</Text>
          <TouchableOpacity>
            <Text style={styles.vehicleEdit}>Edit</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.vehicleContent}>
          <View style={styles.vehicleIcon}>
            <Ionicons name="bicycle" size={24} color={Colors.primary} />
          </View>
          <View style={styles.vehicleInfo}>
            <Text style={styles.vehicleName}>{user?.vehicleType || 'Not Set'}</Text>
            <Text style={styles.vehicleNumber}>{user?.vehicleNumber || 'No Number'}</Text>
          </View>
          <View style={[
            styles.vehicleStatus,
            { backgroundColor: user?.isVerified ? `${Colors.success}15` : '#FEF3C7' }
          ]}>
            <Text style={[
              styles.vehicleStatusText,
              { color: user?.isVerified ? Colors.success : '#D97706' }
            ]}>
              {user?.isVerified ? 'Verified' : 'Pending'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.menuCard}>
        {menuItems.map((item, idx) => (
          <TouchableOpacity
            key={item.label}
            style={[styles.menuItem, idx !== menuItems.length - 1 && styles.menuItemBorder]}
          >
            <View style={styles.menuItemLeft}>
              <View style={styles.menuItemIcon}>
                <Ionicons name={item.icon as any} size={20} color={Colors.textSecondary} />
              </View>
              <Text style={styles.menuItemLabel}>{item.label}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={18} color="#DC2626" />
        <Text style={styles.logoutText}>Logout Account</Text>
      </TouchableOpacity>

      <Text style={styles.version}>BringBite Partner v2.4.0</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 20,
    paddingTop: 60,
    gap: 20,
  },
  profileHeader: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 96,
    height: 96,
    backgroundColor: Colors.primary,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -1,
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  verifiedBadge: {
    position: 'absolute',
    top: -12,
    right: -12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.success,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
  },
  profileName: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  profileId: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 24,
  },
  profileStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 32,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
    width: '100%',
    justifyContent: 'center',
  },
  profileStat: {
    alignItems: 'center',
  },
  profileStatValue: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  profileStatLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  profileStatDivider: {
    width: 1,
    height: 32,
    backgroundColor: Colors.lightGray,
  },
  vehicleCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  vehicleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  vehicleTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  vehicleEdit: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  vehicleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: Colors.lightGray,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  vehicleIcon: {
    width: 48,
    height: 48,
    backgroundColor: `${Colors.primary}15`,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  vehicleNumber: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontFamily: 'monospace',
  },
  vehicleStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  vehicleStatusText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  menuCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  menuItemIcon: {
    width: 40,
    height: 40,
    backgroundColor: Colors.lightGray,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuItemLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: '#FEE2E2',
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#DC2626',
  },
  version: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 2,
    paddingTop: 16,
  },
});

export default ProfileScreen;
