import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, Image, StyleSheet, Platform, Linking, Modal, Pressable } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { 
  Package, MapPin, CreditCard, Heart, ChevronRight, ChevronLeft, LogOut, Star, Edit2, Bell, Shield, HelpCircle, User, Coffee, Gift, Info
} from "lucide-react-native";
import { useRouter } from "expo-router";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "~/src/store/store";
import { logout, fetchProfileThunk, fetchOrdersThunk } from "~/src/store/slices/userSlice";
import { LinearGradient } from "expo-linear-gradient";
import triggerHaptic from "~/src/utils/haptics";
import { StatusBar } from "expo-status-bar";
import * as ImagePicker from 'expo-image-picker';
import * as Clipboard from 'expo-clipboard';
import { useAppUI } from "~/src/context/AppUIProvider";

export default function ProfileScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const { showToast } = useAppUI();
  
  // Real or mock user state
  const { user, orders, loading } = useSelector((state: RootState) => state.user);
  const isLoggedIn = !!user;

  useEffect(() => {
    if (isLoggedIn) {
      dispatch(fetchProfileThunk() as any);
      dispatch(fetchOrdersThunk() as any);
    }
  }, [isLoggedIn, dispatch]);

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Derive Display Info
  const phoneNumber = user?.phone || '9876543210';
  const hasRealName = user?.name && user.name.trim() !== 'User';
  
  const displayUser = {
    name: hasRealName ? user.name : "Hey there!",
    avatarInitials: hasRealName ? user.name.split(' ').filter(Boolean).map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() : null,
    phone: isLoggedIn ? `+91 XXXXXX${phoneNumber.slice(-4)}` : '',
  };

  const handleSignOut = () => {
    triggerHaptic('warning');
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    triggerHaptic('heavy');
    setShowLogoutModal(false);
    dispatch(logout());
    // TODO: Clear auth token from storage
    router.push('/(tabs)' as any);
  };

  const menuItems = [
    { id: 'orders', icon: Package, label: 'My Orders', route: '/orders', mockToast: null },
    { id: 'favorites', icon: Heart, label: 'Favorites', route: '/favorites', mockToast: null },
    { id: 'addresses', icon: MapPin, label: 'Addresses', route: '/addresses', mockToast: null },
    { id: 'payments', icon: CreditCard, label: 'Payments', route: '/payments', mockToast: null },
  ];

  const stats = [
    { label: 'ORDERS', value: isLoggedIn ? String(orders?.length || 0) : '—', id: 'orders', toast: null },
    { label: 'SAVED', value: isLoggedIn ? '₹2,840' : '—', id: 'saved', toast: 'Your savings from BringBite!' },
    { label: 'REVIEWS', value: isLoggedIn ? '4 ★' : '—', id: 'reviews', toast: null },
  ];

  const sections = [
    {
      title: "TIFFIN PLANS",
      items: [
        { label: 'My Active Plans', icon: Coffee, route: '/tiffin/active-plans', mockToast: null },
        { label: 'Plan History', icon: Package, route: '/tiffin/plan-history', mockToast: null },
      ]
    },
    {
      title: "ACCOUNT SETTINGS",
      items: [
        { label: 'Edit Profile', icon: Edit2, route: '/profile/edit', mockToast: null },
        { label: 'Notifications', icon: Bell, route: '/notifications', mockToast: null },
        { label: 'Refer & Earn', icon: Gift, route: null, mockToast: 'Code copied!', action: async () => {
            triggerHaptic('medium');
            await Clipboard.setStringAsync('BRING50');
            showToast({ type: 'success', message: 'Code copied!' });
        }},
        { label: 'Help & Support', icon: HelpCircle, route: null, mockToast: 'Opening chat...' },
        { label: 'About BringBite', icon: Info, route: null, mockToast: 'BringBite User App v1.0.0' },
      ]
    }
  ];

  // Safe Navigation
  const safeNavigate = (route: string | null, mockToast: string | null) => {
    triggerHaptic('light');
    if (!isLoggedIn) {
      router.push('/auth');
      return;
    }
    if (mockToast) {
      showToast({ type: 'info', message: mockToast });
    } else if (route) {
      router.push(route as any);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor="transparent" translucent={true} />

      {/* Guest Banner Notice */}
      {!isLoggedIn && (
        <View style={[styles.guestBanner, { paddingTop: insets.top }]}>
          <Text style={styles.guestBannerText}>Login to unlock all features 🔓</Text>
        </View>
      )}

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ paddingBottom: 60 }}
        bounces={Platform.OS === 'ios' ? true : false}
      >
        {/* Header - Immersive Gradient #FF6B00 -> #CC4400 -> #1A0A00 */}
        <LinearGradient 
          colors={['#FF6B00', '#CC4400', '#1A0A00']} 
          start={{ x: 0, y: 0 }} 
          end={{ x: 1, y: 1.5 }}
          style={[styles.headerGradient, { paddingTop: isLoggedIn ? insets.top + 16 : 16 }]}
        >
          <View style={styles.headerTopRow}>
            <TouchableOpacity onPress={() => { triggerHaptic('light'); router.back(); }} style={styles.backButton}>
              <ChevronLeft size={22} color="#FFFFFF" strokeWidth={2.5} />
            </TouchableOpacity>
          </View>

          <View style={styles.profileRow}>
            {/* Avatar Stack */}
            <View style={styles.avatarContainer}>
              <View style={styles.avatarCircle}>
                {displayUser.avatarInitials ? (
                  <Text style={styles.avatarInitialsText}>{displayUser.avatarInitials}</Text>
                ) : (
                  <User size={38} color="rgba(255,255,255,0.7)" strokeWidth={2.5} />
                )}
              </View>
            </View>

            {/* User Details */}
            <View style={styles.userDetails}>
              {isLoggedIn ? (
                <>
                  <Text style={styles.userName}>{displayUser.name}</Text>
                  <Text style={styles.userPhone}>{displayUser.phone}</Text>
                </>
              ) : null}
            </View>

            {/* Edit Icon */}
            <TouchableOpacity 
              activeOpacity={0.8} 
              style={styles.editButton}
              onPress={() => safeNavigate('/profile/edit', null)}
            >
              <Edit2 size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Spacer to push stats bar down */}
          <View style={{ height: 44 }} />
        </LinearGradient>

        {/* Floating Stats Bar */}
        <View style={styles.statsContainer}>
          <View style={styles.statsCard}>
            {stats.map((stat, i) => (
              <TouchableOpacity 
                key={i} 
                style={styles.statItem} 
                activeOpacity={0.7}
                onPress={() => safeNavigate(stat.id === 'orders' ? '/orders' : (stat.id === 'reviews' ? '/reviews' : null), stat.toast)}
              >
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Quick Links 2x2 Grid */}
        <View style={styles.quickLinksGrid}>
          {menuItems.map((item) => (
            <TouchableOpacity 
              key={item.id}
              activeOpacity={0.7}
              onPress={() => safeNavigate(item.route, item.mockToast)}
              style={styles.quickLinkCard}
            >
              <View style={styles.iconShell}>
                <item.icon size={22} color="#E8500A" strokeWidth={2.5} />
              </View>
              <Text style={styles.quickLinkLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Dynamic Sections */}
        {sections.map((sec, secIndex) => (
          <View key={secIndex} style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>{sec.title}</Text>
            <View style={styles.sectionCard}>
              {sec.items.map((item, index) => (
                <TouchableOpacity 
                  key={item.label}
                  activeOpacity={0.7}
                  onPress={() => {
                     if (item.action && isLoggedIn) {
                       item.action();
                     } else {
                       safeNavigate(item.route, item.mockToast);
                     }
                  }}
                  style={[
                    styles.sectionRow, 
                    index !== sec.items.length - 1 && styles.sectionRowBorder
                  ]}
                >
                  <View style={styles.sectionRowLeft}>
                    <View style={styles.sectionIconShell}>
                      <item.icon size={18} color="#E8500A" strokeWidth={2.5} />
                    </View>
                    <Text style={styles.sectionRowLabel}>{item.label}</Text>
                  </View>
                  <ChevronRight size={18} color="#D1D5DB" />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Logout Button */}
        {isLoggedIn && (
          <View style={styles.logoutContainer}>
            <TouchableOpacity 
              onPress={handleSignOut} 
              activeOpacity={0.8}
              style={styles.logoutCard}
            >
              <LogOut size={20} color="#FF3B30" strokeWidth={2.5} />
              <Text style={styles.signOutText}>Logout</Text>
            </TouchableOpacity>
          </View>
        )}

      </ScrollView>

      {/* Brand Aligned Logout Modal */}
      <Modal visible={showLogoutModal} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 28, padding: 24, width: '100%', alignItems: 'center', shadowColor: '#000', shadowOffset: {width: 0, height: 10}, shadowOpacity: 0.1, shadowRadius: 20, elevation: 10 }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: '#FFF5F5', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <LogOut size={28} color="#FF3B30" strokeWidth={2.5} style={{ marginLeft: -4 }} />
            </View>
            <Text style={{ fontSize: 20, fontWeight: '900', color: '#1C1C2E', textTransform: 'none', marginBottom: 8, letterSpacing: -0.5 }}>Logout?</Text>
            <Text style={{ fontSize: 14, color: '#888888', textAlign: 'center', marginBottom: 24, paddingHorizontal: 16, fontWeight: '500', lineHeight: 20 }}>
               Are you sure you want to logout from BringBite?
            </Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
                <TouchableOpacity 
                    onPress={() => { triggerHaptic('light'); setShowLogoutModal(false); }} 
                    activeOpacity={0.8}
                    style={{ flex: 1, height: 50, borderRadius: 14, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' }}
                >
                    <Text style={{ fontSize: 15, fontWeight: '800', color: '#4B5563' }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    onPress={() => { triggerHaptic('heavy'); confirmLogout(); }} 
                    activeOpacity={0.8}
                    style={{ flex: 1, height: 50, borderRadius: 14, backgroundColor: '#FF3B30', alignItems: 'center', justifyContent: 'center', shadowColor: '#FF3B30', shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 }}
                >
                    <Text style={{ fontSize: 15, fontWeight: '800', color: '#FFFFFF' }}>Yes, Logout</Text>
                </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  guestBanner: {
    backgroundColor: '#E8500A',
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  guestBannerText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  headerGradient: {
    paddingHorizontal: 20,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    position: 'relative',
    zIndex: 1,
  },
  headerTopRow: {
    marginBottom: 20,
    alignItems: 'flex-start',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -4,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    overflow: 'hidden',
  },
  avatarInitialsText: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 1,
  },
  userDetails: {
    flex: 1,
    marginLeft: 16,
  },
  userName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  userPhone: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsContainer: {
    paddingHorizontal: 20,
    marginTop: -35,
    zIndex: 10,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  statLabel: {
    color: '#9CA3AF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 4,
  },
  quickLinksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 24,
  },
  quickLinkCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconShell: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: '#FFF4ED',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  quickLinkLabel: {
    color: '#111827',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
  },
  sectionContainer: {
    paddingHorizontal: 20,
    marginTop: 16,
  },
  sectionTitle: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 10,
    marginLeft: 4,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  sectionRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  sectionRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionIconShell: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#FFF4ED',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  sectionRowLabel: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  logoutContainer: {
    paddingHorizontal: 20,
    marginTop: 32,
    marginBottom: 40,
  },
  logoutCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF3B30',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
    gap: 12,
  },
  signOutText: {
    color: '#FF3B30',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1,
  }
});
