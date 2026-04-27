import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, SafeAreaView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { logout } from '../../../store/slices/authSlice';
import Colors from '../../../constants/Colors';

const ProfileScreen = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
  };

  const SectionItem = ({ icon, label, onPress, color = Colors.text, showArrow = true, isRed = false }: any) => (
    <TouchableOpacity style={styles.sectionItem} onPress={onPress}>
      <View style={styles.sectionItemLeft}>
        <Ionicons name={icon} size={22} color={isRed ? '#DC2626' : '#334155'} />
        <Text style={[styles.sectionItemLabel, { color: isRed ? '#DC2626' : color }]}>{label}</Text>
      </View>
      {showArrow && <Ionicons name="chevron-forward" size={20} color="#94A3B8" />}
    </TouchableOpacity>
  );

  const toTitleCase = (str: string) => {
    if (!str) return '';
    return str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Safe Area Header */}
      <View style={styles.header}>
        <View style={styles.navRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#0F172A" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>
          <View style={{ width: 40 }} />
        </View>

        <TouchableOpacity onPress={() => (navigation as any).navigate('ProfileDetails')} style={styles.profileHeaderContent}>
          <View>
             <View style={styles.nameRow}>
                <Text style={styles.userName} numberOfLines={1}>{toTitleCase(user?.fullName || 'Karan Mehta')}</Text>
                <Ionicons name="chevron-forward" size={18} color="#0F172A" />
             </View>
             <Text style={styles.userId}>{user?.id || 'DEL000000'}</Text>
          </View>
          
          <View style={styles.avatarWrapper}>
            <View style={styles.avatarCircle}>
              {user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatarImage} />
              ) : (
                <Ionicons name="person" size={30} color="#CBD5E1" />
              )}
              <View style={styles.badge}>
                <Ionicons name="briefcase" size={10} color="#fff" />
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Trips History Card */}
        <TouchableOpacity style={styles.mainCard}>
          <Ionicons name="bicycle-outline" size={32} color="#334155" />
          <Text style={styles.mainCardText}>Trips history</Text>
        </TouchableOpacity>

        {/* Referral Card */}
        <TouchableOpacity style={styles.referralCard}>
          <View style={styles.referralLeft}>
            <Text style={styles.referralTitle}>₹2000 referral bonus</Text>
            <Text style={styles.referralSubtitle}>Refer your friend and earn</Text>
          </View>
          <Text style={styles.rupeeIcon}>₹</Text>
        </TouchableOpacity>

        {/* Support Section */}
        <Text style={styles.sectionHeading}>Support</Text>
        <View style={styles.cardList}>
          <SectionItem icon="ticket-outline" label="Support tickets" />
        </View>

        {/* Partner Options Section */}
        <Text style={styles.sectionHeading}>Partner options</Text>
        <View style={styles.cardList}>
          <SectionItem icon="notifications-outline" label="Order alert sound" />
        </View>

        {/* Logout Section */}
        <View style={[styles.cardList, { marginTop: 10 }]}>
           <SectionItem icon="log-out-outline" label="Log out" onPress={handleLogout} isRed />
        </View>

        <Text style={styles.version}>BringBite v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingTop: Platform.OS === 'android' ? 45 : 10,
    paddingBottom: 25,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  backButton: {
    padding: 5,
    marginLeft: -5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  profileHeaderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
  },
  userId: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '600',
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatarCircle: {
    width: 65,
    height: 65,
    borderRadius: 33,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden'
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#334155',
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  scrollContent: {
    padding: 20,
  },
  mainCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  mainCardText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 10,
  },
  referralCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  referralLeft: {
    flex: 1,
  },
  referralTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#4B3621', // Dark brownish as in screenshot
    marginBottom: 4,
  },
  referralSubtitle: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '600',
  },
  rupeeIcon: {
    fontSize: 40,
    color: '#EAB308',
    fontWeight: '300',
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 12,
  },
  cardList: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 25,
  },
  sectionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  sectionItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  sectionItemLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  version: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 10,
    marginBottom: 40,
  }
});

export default ProfileScreen;
