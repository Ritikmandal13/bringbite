import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  RefreshControl,
  Image,
  Modal,
  Animated,
  Dimensions,
  Clipboard,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CommonActions } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { useToast, MainLayout, ConfirmationModal, ContentLoader, CommonHeader } from '../../Components';
import CustomButton from '../../Components/Buttons/CustomButton';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { useOnlineStatus } from '../../Contexts/OnlineStatusContext';
import { useOrderModal } from '../../Contexts/OrderModalContext';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { logoutUser } from '../../store/slices/authSlice';
import api from '../../Api/api';

type RootStackParamList = {
  Introduction: undefined;
  Login: undefined;
  OtpVerification: {
    mobileNumber: string;
  };
  Signup: undefined;
  Main: undefined;
  RegistrationSuccess: undefined;
  Dashboard: undefined;
  Earnings: undefined;
  Orders: undefined;
  Profile: undefined;
  Settings: undefined;
  EditPersonalInfo: undefined;
  Gigs: undefined;
  WithdrawRequest: undefined;
  WithdrawHistory: undefined;
  CashDeposit: undefined;
  DepositHistory: undefined;
  TripHistory: undefined;
  Notification: undefined;
  ReturnRequests: undefined;
  MyTickets: undefined;
};

type ProfileNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Profile'>;

const ProfileScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { isOnline, toggleOnlineStatus } = useOnlineStatus();
  const { user, isAuthenticated, token } = useAppSelector((state: any) => state.auth);
  const dispatch = useAppDispatch();
  const { isOrderModalActive } = useOrderModal();

  const [refreshing, setRefreshing] = useState(false);
  const [profileData, setProfileData] = useState<any>(null);
  const [isLoadingProfileData, setIsLoadingProfileData] = useState(true);
  const [activeTab, setActiveTab] = useState('profile'); // This will be overridden by Footer component
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [modalAnimation] = useState(new Animated.Value(0));
  const [lastFetchTime, setLastFetchTime] = useState<number>(0);
  const hasInitialDataLoaded = useRef(false);

  // Fetch total deliveries count
  const fetchTotalDeliveries = useCallback(async () => {
    if (!token) {
      return 0;
    }

    try {
      // Fetch all orders (no date filter to get all time)
      const response = await api.deliveryAPI.getOrders(token, '', '', '6'); // status 6 = completed/delivered

      if (response.status === 1 && response.data && response.data.orders) {
        // Count completed orders (active_status === 6)
        const completedOrders = response.data.orders.filter((order: any) => {
          const status = typeof order.active_status === 'string' ? parseInt(order.active_status) : order.active_status;
          return status === 6; // Completed/Delivered
        });
        return completedOrders.length;
      }

      // If status filter doesn't work, fetch all orders and filter
      const allOrdersResponse = await api.deliveryAPI.getOrders(token, '', '', '');
      if (allOrdersResponse.status === 1 && allOrdersResponse.data && allOrdersResponse.data.orders) {
        const completedOrders = allOrdersResponse.data.orders.filter((order: any) => {
          const status = typeof order.active_status === 'string' ? parseInt(order.active_status) : order.active_status;
          return status === 6; // Completed/Delivered
        });
        return completedOrders.length;
      }

      return 0;
    } catch (error) {
      console.error('Error fetching total deliveries:', error);
      return 0;
    }
  }, [token]);

  // Fetch profile data from API
  const fetchProfileData = useCallback(async () => {
    if (!user?.delivery_boy_id || !token) {
      setIsLoadingProfileData(false);
      return;
    }

    // Rate limiting: Don't fetch if last fetch was less than 3 seconds ago
    const now = Date.now();
    if (now - lastFetchTime < 3000) {
      return;
    }
    setLastFetchTime(now);

    try {
      setIsLoadingProfileData(true);
      const response = await api.deliveryAPI.getEditProfileData(user.delivery_boy_id, token);

      // Fetch total deliveries count in parallel
      const totalDeliveriesCount = await fetchTotalDeliveries();

      if (response.status === 1 && response.data) {
        const apiData = response.data;
        setProfileData({
          name: apiData.name || 'Not available',
          email: apiData.admin?.email || 'Not available',
          phone: apiData.mobile || 'Not available',
          address: apiData.address || 'Not available',
          profileImage: apiData.selfie_url || null,
          rating: 4.8, // This would need to be added to API response
          totalDeliveries: totalDeliveriesCount, // Actual count from API
          joinDate: apiData.created_at ? new Date(apiData.created_at).toLocaleDateString() : 'Not available',
          vehicleType: apiData.vehicle_type || 'Not specified',
          vehicleNumber: 'Not available', // This would need to be added to API response
          licenseNumber: 'Not available', // This would need to be added to API response
          partnerId: apiData.id?.toString() || 'Not available',
          fssaiLicense: 'Not available', // This would need to be added to API response
          validUntil: 'Not available', // This would need to be added to API response
          aadharVerified: !!apiData.national_identity_card_url,
          panVerified: !!apiData.pan_card_url,
          documents: [
            { name: 'Aadhar Card', status: apiData.national_identity_card_url ? 'verified' : 'pending', icon: 'card-outline' },
            { name: 'PAN Card', status: apiData.pan_card_url ? 'verified' : 'pending', icon: 'document-outline' },
            { name: 'Driving License', status: apiData.driving_license_url ? 'verified' : 'pending', icon: 'car-outline' },
            { name: 'Vehicle RC', status: apiData.vehicle_rc_url ? 'verified' : 'pending', icon: 'bicycle-outline' },
          ],
          // Additional API data
          fatherName: apiData.father_name || 'Not available',
          gender: apiData.gender || 'Not available',
          jobType: apiData.job_type || 'Not available',
          shift: apiData.shift || 'Not available',
          dob: apiData.dob || 'Not available',
          balance: apiData.balance || 0,
          bankName: apiData.bank_name || 'Not available',
          bankAccountNumber: apiData.bank_account_number || 'Not available',
          accountName: apiData.account_name || 'Not available',
          ifscCode: apiData.ifsc_code || 'Not available',
          status: apiData.status || 1,
          isAvailable: apiData.is_available || 1,
          pendingOrderCount: apiData.pending_order_count || 0,
        });
      } else {
        showToast('Failed to fetch profile data', 'error');
      }
    } catch (error) {
      showToast('Error fetching profile data', 'error');
      showToast('Error loading profile data', 'error');
    } finally {
      setIsLoadingProfileData(false);
    }
  }, [user?.delivery_boy_id, token, showToast, fetchTotalDeliveries]);

  // Fetch data when component mounts
  useEffect(() => {
    if (isAuthenticated && !hasInitialDataLoaded.current && user?.delivery_boy_id && token) {
      hasInitialDataLoaded.current = true;
      fetchProfileData();
    }
  }, [isAuthenticated, user?.delivery_boy_id, token]);

  // Set up navigation callback for order modal - removed to prevent infinite re-renders
  // The navigation callback is now handled directly in OrderModalContext

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchProfileData();
    setRefreshing(false);
  }, [fetchProfileData]);

  const handleTabPress = useCallback((tab: string) => {
    switch (tab) {
      case 'home':
        navigation.navigate('Dashboard');
        break;
      case 'earnings':
        navigation.navigate('Earnings');
        break;
      case 'orders':
        navigation.navigate('Orders');
        break;
      case 'tripHistory':
        navigation.navigate('TripHistory');
        break;
      case 'profile':
        // Already on profile
        break;
      case 'settings':
        navigation.navigate('Settings');
        break;
      case 'gigs':
        navigation.navigate('Gigs');
        break;
      default:
        break;
    }
  }, [navigation]);

  const handleToggleOnlineStatus = useCallback(async () => {
    const newStatus = !isOnline;
    const result = await toggleOnlineStatus();

    if (!result.success && result.error) {
      showToast(result.error, 'error');
      return;
    }

    showToast(
      newStatus ? 'You are now online' : 'You are now offline',
      newStatus ? 'success' : 'warning'
    );
  }, [isOnline, toggleOnlineStatus, showToast]);



  const handleEditProfile = useCallback(() => {
    navigation.navigate('EditPersonalInfo');
  }, [navigation]);


  const handleWithdrawRequest = useCallback(() => {
    navigation.navigate('WithdrawRequest');
  }, [navigation]);

  const handleWithdrawHistory = useCallback(() => {
    navigation.navigate('WithdrawHistory');
  }, [navigation]);

  const handleDepositCash = useCallback(() => {
    navigation.navigate('CashDeposit');
  }, [navigation]);

  const handleDepositHistory = useCallback(() => {
    navigation.navigate('DepositHistory');
  }, [navigation]);

  const handleTripHistory = useCallback(() => {
    navigation.navigate('TripHistory');
  }, [navigation]);

  const handleGigsHistory = useCallback(() => {
    navigation.navigate('Gigs');
  }, [navigation]);

  const handleYourOrders = useCallback(() => {
    navigation.navigate('Orders');
  }, [navigation]);

  const handleHelpCenter = useCallback(() => {
    navigation.navigate('HelpCenter');
  }, [navigation]);

  const handleContactSupport = useCallback(() => {
    navigation.navigate('ContactSupport');
  }, [navigation]);

  const handleRestPoints = useCallback(() => {
    showToast('Rest points feature coming soon', 'info');
  }, [showToast]);

  const handleSettings = useCallback(() => {
    navigation.navigate('Settings');
  }, [navigation]);

  const handleNotification = useCallback(() => {
    navigation.navigate('Notification');
  }, [navigation]);

  const handleActiveOrders = useCallback(() => {
    navigation.navigate('ActiveOrders');
  }, [navigation]);

  const handleReturnRequests = useCallback(() => {
    navigation.navigate('ReturnRequests');
  }, [navigation]);

  const handleMyTickets = useCallback(() => {
    navigation.navigate('MyTickets');
  }, [navigation]);

  const handleLogout = useCallback(() => {
    setShowLogoutModal(true);
  }, []);

  const handleConfirmLogout = useCallback(async () => {
    try {
      setIsLoggingOut(true);

      // Dispatch logout action to clear Redux state and AsyncStorage
      await dispatch(logoutUser());

      // Close modal
      setShowLogoutModal(false);
      setIsLoggingOut(false);

      // Show success toast
      showToast('Logged out successfully', 'success');

      // Navigate to Login screen after logout
      setTimeout(() => {
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          })
        );
      }, 300);
    } catch (error) {
      showToast('Logout error', 'error');
      setIsLoggingOut(false);
      showToast('Failed to logout. Please try again.', 'error');
    }
  }, [dispatch, showToast, navigation]);

  const handleCancelLogout = useCallback(() => {
    setShowLogoutModal(false);
  }, []);

  const handleDocumentPress = useCallback(() => {
    setShowProfileModal(true);
    Animated.timing(modalAnimation, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [modalAnimation]);

  const handleCloseModal = useCallback(() => {
    Animated.timing(modalAnimation, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowProfileModal(false);
    });
  }, [modalAnimation]);

  const getStatusColor = (status: string) => {
    return status === 'verified' ? COLORS.green : COLORS.red500;
  };

  const getStatusIcon = (status: string) => {
    return status === 'verified' ? 'checkmark-circle' : 'close-circle';
  };

  // Format partner ID as BM-DB-01245
  const formatPartnerId = (partnerId: string | number) => {
    if (!partnerId || partnerId === 'Not available') {
      return 'Not available';
    }
    const id = typeof partnerId === 'string' ? partnerId : partnerId.toString();
    const paddedId = id.padStart(5, '0');
    return `BM-DB-${paddedId}`;
  };

  // Copy formatted ID to clipboard
  const handleCopyPartnerId = useCallback(() => {
    if (!profileData?.partnerId || profileData.partnerId === 'Not available') {
      showToast('Partner ID not available', 'error');
      return;
    }
    try {
      const formattedId = formatPartnerId(profileData.partnerId);
      Clipboard.setString(formattedId);
      showToast('Partner ID copied to clipboard', 'success');
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      showToast('Failed to copy Partner ID', 'error');
    }
  }, [profileData?.partnerId, showToast]);

  return (
    <MainLayout
      activeTab="profile"
      onTabPress={handleTabPress}
      hideHeader={true}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

        {/* Header with back button */}
        <CommonHeader
          title=""
          showBackButton={true}
          onBackPress={() => navigation.goBack()}
        />

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[{ paddingBottom: verticalScale(20) }]}
          showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {/* Login Option when user is not logged in */}
        {!isAuthenticated && (
          <View style={styles.loginPromptContainer}>
            <View style={[styles.loginPromptCard, { backgroundColor: theme.colors.surface }]}>
              <View style={styles.loginPromptIcon}>
                <Ionicons name="person-circle-outline" size={moderateScale(60)} color={theme.colors.primary} />
              </View>
              <Text style={[styles.loginPromptTitle, { color: theme.colors.onSurface }]}>
                Welcome to Bringmart
              </Text>
              <Text style={[styles.loginPromptSubtitle, { color: theme.colors.onSurfaceVariant }]}>
                Please login to access your profile and start delivering
              </Text>
              <CustomButton
                title="Get Started"
                onPress={() => navigation.navigate('Introduction')}
                fullWidth
                size="medium"
                style={styles.loginButton}
              />
            </View>
          </View>
        )}

        {/* Loading State */}
        {isAuthenticated && isLoadingProfileData && (
          <ContentLoader type="profile" count={1} />
        )}

        {/* Profile Content - Only show when user is logged in */}
        {isAuthenticated && profileData && !isLoadingProfileData && (
          <>
            {/* Profile Header */}
            <View style={[styles.profileHeaderContainer, { backgroundColor: isDark ? theme.colors.surface : COLORS.white }]}>
              <View style={styles.profileHeaderRow}>
                <View style={styles.profileHeaderLeft}>
                  <TouchableOpacity onPress={handleEditProfile} activeOpacity={0.7}>
                    <Text style={[styles.profileHeaderName, { color: theme.colors.onSurface }]}>
                      {profileData?.name || 'Not available'}
                    </Text>
                    <Text style={[styles.profileHeaderId, { color: theme.colors.onSurfaceVariant }]}>
                      {profileData?.email || 'Not available'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleEditProfile} activeOpacity={0.7}>
                    <Ionicons name="chevron-forward" size={moderateScale(20)} color={theme.colors.onSurfaceVariant} />
                  </TouchableOpacity>
                </View>
                <TouchableOpacity 
                  style={styles.profileHeaderImageContainer}
                  onPress={handleDocumentPress}
                  activeOpacity={0.7}
                >
                  {profileData?.profileImage ? (
                    <Image source={{ uri: profileData.profileImage }} style={styles.profileHeaderImage} />
                  ) : (
                    <View style={styles.profileHeaderImagePlaceholder}>
                      <Ionicons name="person" size={moderateScale(30)} color={COLORS.gray400} />
                    </View>
                  )}
                  <View style={styles.profileHeaderBadge}>
                    <Ionicons name="briefcase-outline" size={moderateScale(12)} color={COLORS.black} />
                  </View>
                </TouchableOpacity>
              </View>
            </View>



            {/* Account Statistics - Below Profile Header */}
            <View style={[styles.profileStatsContainer, { backgroundColor: isDark ? theme.colors.surface : COLORS.white, borderColor: theme.colors.outline }]}>
              <View style={styles.statsContent}>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: theme.colors.onSurface }]}>{profileData?.totalDeliveries || 0}</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>Total Deliveries</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: theme.colors.onSurface }]}>{profileData?.rating || '0.0'}</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>Rating</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: theme.colors.onSurface }]}>Member since</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>{profileData?.joinDate || 'Not available'}</Text>
                </View>
              </View>
            </View>

            {/* Three Horizontal Cards */}
            <View style={styles.horizontalCardsContainer}>
              <TouchableOpacity style={[styles.horizontalCard, { backgroundColor: theme.colors.surface }]}
                onPress={handleGigsHistory}>
                <Ionicons name="calendar-outline" size={moderateScale(24)} color={COLORS.primary} />
                <Text style={[styles.horizontalCardText, { color: theme.colors.onSurface }]}>Book Gigs</
                Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.horizontalCard, { backgroundColor: theme.colors.surface }]}
                onPress={handleTripHistory}>
                <Ionicons name="bicycle-outline" size={moderateScale(24)} color={COLORS.primary} />
                <Text style={[styles.horizontalCardText, { color: theme.colors.onSurface }]}>Trips history</
                Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.horizontalCard, { backgroundColor: theme.colors.surface }]}
                onPress={handleYourOrders}>
                <Ionicons name="list-outline" size={moderateScale(24)} color={COLORS.primary} />
                <Text style={[styles.horizontalCardText, { color: theme.colors.onSurface }]}>Your orders</Text>
              </TouchableOpacity>
            </View>
            {/* Quick Actions */}
            <View style={styles.section}>
              <View style={[styles.actionsCard, { backgroundColor: theme.colors.surface }]}>
                <View style={[styles.cardHeader, { paddingVertical: verticalScale(SPACING.md), paddingHorizontal: moderateScale(SPACING.md), borderBottomColor: theme.colors.outline }]}>
                  <Text style={[styles.cardTitle, { color: theme.colors.onSurface }]}>Quick Actions</Text>
                </View>
                <TouchableOpacity style={styles.actionItem} onPress={handleWithdrawRequest}>
                  <View style={styles.menuItemLeft}>
                    <Ionicons name="cash-outline" size={moderateScale(20)} color={theme.colors.onSurface} />
                    <Text style={[styles.actionText, { color: theme.colors.onSurface }]}>Pocket Balance</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={moderateScale(20)} color={theme.colors.onSurfaceVariant} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionItem} onPress={handleWithdrawHistory}>
                  <View style={styles.menuItemLeft}>
                    <Ionicons name="receipt-outline" size={moderateScale(20)} color={theme.colors.onSurface} />
                    <Text style={[styles.actionText, { color: theme.colors.onSurface }]}>Withdraw History</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={moderateScale(20)} color={theme.colors.onSurfaceVariant} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionItem} onPress={handleDepositCash}>
                  <View style={styles.menuItemLeft}>
                    <Ionicons name="wallet-outline" size={moderateScale(20)} color={theme.colors.onSurface} />
                    <Text style={[styles.actionText, { color: theme.colors.onSurface }]}>Deposit Cash</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={moderateScale(20)} color={theme.colors.onSurfaceVariant} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionItem} onPress={handleActiveOrders}>
                  <View style={styles.menuItemLeft}>
                    <Ionicons name="play-circle-outline" size={moderateScale(20)} color={theme.colors.onSurface} />
                    <Text style={[styles.actionText, { color: theme.colors.onSurface }]}>Active Orders</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={moderateScale(20)} color={theme.colors.onSurfaceVariant} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionItem} onPress={handleDepositHistory}>
                  <View style={styles.menuItemLeft}>
                    <Ionicons name="time-outline" size={moderateScale(20)} color={theme.colors.onSurface} />
                    <Text style={[styles.actionText, { color: theme.colors.onSurface }]}>Deposit History</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={moderateScale(20)} color={theme.colors.onSurfaceVariant} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionItem} onPress={handleReturnRequests}>
                  <View style={styles.menuItemLeft}>
                    <Ionicons name="return-down-back-outline" size={moderateScale(20)} color={theme.colors.onSurface} />
                    <Text style={[styles.actionText, { color: theme.colors.onSurface }]}>Return Requests</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={moderateScale(20)} color={theme.colors.onSurfaceVariant} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Documents Status */}
            <View style={styles.section}>
              <View style={[styles.documentsCard, { backgroundColor: theme.colors.surface }]}>
                <View style={[styles.cardHeader, { borderBottomColor: theme.colors.outline }]}>
                  <Text style={[styles.cardTitle, { color: theme.colors.onSurface }]}>Document Verification</Text>
                </View>
                {profileData?.documents?.map((doc: any, index: number) => (
                  <View key={index} style={styles.documentItem}>
                    <View style={styles.documentLeft}>
                      <View style={styles.documentIcon}>
                        <Ionicons name={doc.icon as any} size={moderateScale(16)} color={COLORS.primary} />
                      </View>
                      <Text style={[styles.documentName, { color: theme.colors.onSurface }]}>{doc.name}</Text>
                    </View>
                    <View style={styles.documentStatus}>
                      <Ionicons
                        name={getStatusIcon(doc.status)}
                        size={moderateScale(16)}
                        color={getStatusColor(doc.status)}
                      />
                      <Text
                        style={[
                          styles.documentStatusText,
                          { color: getStatusColor(doc.status) },
                        ]}
                      >
                        {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* Notification */}
            <View style={styles.section}>
              <View style={[styles.menuSection, { backgroundColor: theme.colors.surface }]}>
                <TouchableOpacity style={styles.menuItem} onPress={handleNotification}>
                  <View style={styles.menuItemLeft}>
                    <Ionicons name="notifications-outline" size={moderateScale(20)} color={theme.colors.onSurface} />
                    <Text style={[styles.menuItemText, { color: theme.colors.onSurface }]}>Notification</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={moderateScale(20)} color={theme.colors.onSurfaceVariant} />
                </TouchableOpacity>
              </View>
            </View>
            {/* Support */}
            <View style={styles.section}>
              <View style={[styles.menuSection, { backgroundColor: theme.colors.surface }]}>
                <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>Support</Text>
                <TouchableOpacity style={styles.menuItem} onPress={handleHelpCenter}>
                  <View style={styles.menuItemLeft}>
                    <Ionicons name="headset-outline" size={moderateScale(20)} color={theme.colors.onSurface} />
                    <Text style={[styles.menuItemText, { color: theme.colors.onSurface }]}>Help centre</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={moderateScale(20)} color={theme.colors.onSurfaceVariant} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.menuItem} onPress={handleMyTickets}>
                  <View style={styles.menuItemLeft}>
                    <Ionicons name="document-text-outline" size={moderateScale(20)} color={theme.colors.onSurface} />
                    <Text style={[styles.menuItemText, { color: theme.colors.onSurface }]}>My Tickets</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={moderateScale(20)} color={theme.colors.onSurfaceVariant} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.menuItem} onPress={handleContactSupport}>
                  <View style={styles.menuItemLeft}>
                    <Ionicons name="ticket-outline" size={moderateScale(20)} color={theme.colors.onSurface} />
                    <Text style={[styles.menuItemText, { color: theme.colors.onSurface }]}>Contact Support</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={moderateScale(20)} color={theme.colors.onSurfaceVariant} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Settings */}
            <View style={styles.section}>
              <View style={[styles.menuSection, { backgroundColor: theme.colors.surface }]}>
                <TouchableOpacity style={styles.menuItem} onPress={handleSettings}>
                  <View style={styles.menuItemLeft}>
                    <Ionicons name="settings-outline" size={moderateScale(20)} color={theme.colors.onSurface} />
                    <Text style={[styles.menuItemText, { color: theme.colors.onSurface }]}>Settings</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={moderateScale(20)} color={theme.colors.onSurfaceVariant} />
                </TouchableOpacity>
              </View>
            </View>








            {/* Log out */}
            <View style={styles.section}>
              <View style={[styles.menuSection, { backgroundColor: theme.colors.surface,marginBottom: verticalScale(SPACING['3xl']) }]}>
                <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
                  <View style={styles.menuItemLeft}>
                    <Ionicons name="log-out-outline" size={moderateScale(20)} color={COLORS.red500} />
                    <Text style={[styles.menuItemText, { color: COLORS.red500 }]}>Log out</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={moderateScale(20)} color={COLORS.red500} />
                </TouchableOpacity>
              </View>
            </View>
          </>
        )}
        </ScrollView>


      {/* Logout Confirmation Modal */}
      <ConfirmationModal
        visible={showLogoutModal}
        onClose={handleCancelLogout}
        onConfirm={handleConfirmLogout}
        title="Logout"
        message="Are you sure you want to logout from your account? You will need to login again to access the app."
        confirmText="Yes, Logout"
        cancelText="Cancel"
        type="warning"
        icon="LogOut"
        loading={isLoggingOut}
      />
      </View>

      {/* Profile Details Modal */}
      <Modal
        visible={showProfileModal}
        transparent={true}
        animationType="none"
        onRequestClose={handleCloseModal}
      >
        <MainLayout
          activeTab="profile"
          onTabPress={handleTabPress}
          hideHeader={true}
          hideFooter={true}
        >
          <View style={styles.modalOverlay}>
              <Animated.View
                style={[
                  styles.modalContainer,
                  { backgroundColor: theme.colors.background },
                  {
                    transform: [
                      {
                        translateY: modalAnimation.interpolate({
                          inputRange: [0, 1],
                          outputRange: [Dimensions.get('window').height, 0],
                        }),
                      },
                    ],
                    opacity: modalAnimation,
                  },
                ]}
              >
                {/* Header */}
                <View style={styles.modalHeader}>
                  <TouchableOpacity onPress={handleCloseModal} style={styles.closeButton}>
                    <Ionicons name="close" size={moderateScale(20)} color={COLORS.white} />
                  </TouchableOpacity>
                </View>

                {/* Profile Section */}
                <View style={styles.modalProfileSection}>
                  <View style={styles.modalProfileImageContainer}>
                    {profileData?.profileImage ? (
                      <Image source={{ uri: profileData.profileImage }} style={styles.modalProfileImage} />
                    ) : (
                      <View style={styles.modalProfileImagePlaceholder}>
                        <Ionicons name="person" size={moderateScale(40)} color={COLORS.white} />
                      </View>
                    )}
                  </View>

                  <Text style={styles.modalBrandName}>bringmart</Text>
                  <Text style={styles.modalTitle}>DELIVERY PARTNER</Text>
                  <Text style={styles.modalSubtitle}>Services Type - Commission</Text>
                  <View style={styles.modalStatusContainer}>
                    <View style={styles.modalActiveButton}>
                      <Text style={styles.modalActiveText}>Active</Text>
                    </View>
                    <Text style={styles.modalValidText}>Valid on: {profileData?.validUntil || 'Not available'}</Text>
                  </View>
                </View>

                {/* Details Section */}
                <View style={[styles.modalDetailsSection, { backgroundColor: theme.colors.surface }]}>
                  <View style={[styles.modalDetailsTable, { backgroundColor: theme.colors.surface }]}>
                    <View style={[styles.modalDetailRow, { borderBottomColor: theme.colors.outline }]}>
                      <Text style={[styles.modalDetailLabel, { color: theme.colors.onSurfaceVariant }]}>Name:</Text>
                      <Text style={[styles.modalDetailValue, { color: theme.colors.onSurface }]}>{profileData?.name || 'Not available'}</Text>
                    </View>

                    <View style={[styles.modalDetailRow, { borderBottomColor: theme.colors.outline }]}>
                      <Text style={[styles.modalDetailLabel, { color: theme.colors.onSurfaceVariant }]}>User ID:</Text>
                      <TouchableOpacity 
                        style={styles.modalDetailValueContainer}
                        onPress={handleCopyPartnerId}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.modalDetailValue, { color: theme.colors.onSurface }]}>
                          {formatPartnerId(profileData?.partnerId || 'Not available')}
                        </Text>
                        <Ionicons 
                          name="copy-outline" 
                          size={moderateScale(16)} 
                          color={theme.colors.primary} 
                          style={styles.copyIcon}
                        />
                      </TouchableOpacity>
                    </View>

                    <View style={[styles.modalDetailRow, { borderBottomColor: theme.colors.outline }]}>
                      <Text style={[styles.modalDetailLabel, { color: theme.colors.onSurfaceVariant }]}>Phone:</Text>
                      <Text style={[styles.modalDetailValue, { color: theme.colors.onSurface }]}>{profileData?.phone || 'Not available'}</Text>
                    </View>

                    <View style={[styles.modalDetailRow, { borderBottomColor: theme.colors.outline }]}>
                      <Text style={[styles.modalDetailLabel, { color: theme.colors.onSurfaceVariant }]}>Vehicle:</Text>
                      <Text style={[styles.modalDetailValue, { color: theme.colors.onSurface }]}>{profileData?.vehicleType || 'Not available'}</Text>
                    </View>

                    <View style={[styles.modalDetailRow, styles.modalDetailRowLast]}>
                      <Text style={[styles.modalDetailLabel, { color: theme.colors.onSurfaceVariant }]}>FSSAI Licence:</Text>
                      <Text style={[styles.modalDetailValue, { color: theme.colors.onSurface }]}>11125999000108</Text>
                    </View>
                  </View>

                  <View style={styles.modalCompanyInfoContainer}>
                    <Text style={[styles.modalCompanyName, { color: theme.colors.onSurface }]}>BringMart Ecommerce Private Limited</Text>
                    <Text style={[styles.modalCompanyDetail, { color: theme.colors.onSurfaceVariant }]}>CIN: U47912JH2025PTC023782</Text>
                    <Text style={[styles.modalCompanyDetail, { color: theme.colors.onSurfaceVariant }]}>
                      Address: H.NO.34, Jeeta Singh Bagan, Namda basti, Golmuri, East Singhbhum, Jamshedpur, Jharkhand, India - 831003
                    </Text>
                    <View style={styles.modalCompanyEmailContainer}>
                      <Ionicons name="mail-outline" size={moderateScale(16)} color={theme.colors.primary} style={styles.modalEmailIcon} />
                      <Text style={[styles.modalCompanyEmail, { color: theme.colors.primary }]}>deliverysupport@bringmart.in</Text>
                    </View>
                  </View>
                </View>

                {/* Bottom Status */}
                <View style={[styles.modalBottomStatus, { backgroundColor: theme.colors.surfaceVariant }]}>
                  <View style={styles.modalLoadingContainer}>
                    <View style={[styles.modalLoadingDot, { backgroundColor: theme.colors.primary }]} />
                  </View>
                  <Text style={[styles.modalStatusText, { color: theme.colors.onSurfaceVariant }]}>Currently not delivering any order</Text>
                </View>
              </Animated.View>
            </View>
        </MainLayout>
      </Modal>
    </MainLayout>
  );
});

ProfileScreen.displayName = 'ProfileScreen';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightBlue,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    paddingHorizontal: wp('4%'),
    marginBottom: verticalScale(SPACING.sm),
  },
  profileHeaderContainer: {

    paddingHorizontal: wp('4%'),
    paddingTop: verticalScale(SPACING.md),
    paddingBottom: verticalScale(SPACING.md),
  },
  profileStatsContainer: {
    paddingHorizontal: wp('4%'),
    marginBottom: verticalScale(SPACING.sm),
    paddingVertical: verticalScale(SPACING.md),
    borderWidth: 1,
  },
  profileHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'space-between',
  },
  profileHeaderName: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.bold,
    marginBottom: verticalScale(SPACING.xs / 2),
  },
  profileHeaderId: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
  },
  profileHeaderImageContainer: {
    position: 'relative',
    marginLeft: scale(SPACING.md),
  },
  profileHeaderImage: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(25),
  },
  profileHeaderImagePlaceholder: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    backgroundColor: COLORS.gray200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileHeaderBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: moderateScale(18),
    height: moderateScale(18),
    borderRadius: moderateScale(9),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  horizontalCardsContainer: {
    flexDirection: 'row',
    paddingHorizontal: wp('4%'),
    marginBottom: verticalScale(SPACING.sm),
    justifyContent: 'space-between',
  },
  horizontalCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(SPACING.md),
    paddingHorizontal: scale(SPACING.xs),
    borderRadius: BORDER_RADIUS.md,
    marginHorizontal: scale(SPACING.xs / 2),
    ...SHADOWS.sm,
  },
  horizontalCardText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    marginTop: verticalScale(SPACING.xs),
    textAlign: 'center',
  },
  menuSection: {
    padding: moderateScale(SPACING.md),   
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.sm,
  },
  sectionTitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    marginBottom: verticalScale(SPACING.sm),
    textTransform: 'capitalize',
  },
  fleetCoachRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fleetCoachName: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.normal,
  },
  fleetCoachImageContainer: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
  },
  fleetCoachImagePlaceholder: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: COLORS.gray200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  referralBonusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  referralBonusLeft: {
    flex: 1,
  },
  referralBonusTitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.bold,
    marginBottom: verticalScale(SPACING.xs / 2),
  },
  referralBonusSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
  },
  referralBonusIcon: {
    fontSize: moderateScale(48),
    fontWeight: FONTS.weight.bold,
    color: COLORS.yellow,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(SPACING.sm),
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuItemText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    marginLeft: scale(SPACING.sm),
    fontWeight: FONTS.weight.normal,
  },
  logoutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: moderateScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.sm,
  },
  logoutText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    marginLeft: scale(SPACING.sm),
    fontWeight: FONTS.weight.normal,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  cardTitle: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray900,
    textTransform: 'uppercase',
  },
  infoCard: {
    backgroundColor: COLORS.white,
    padding: moderateScale(SPACING.md),
    marginBottom: verticalScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.sm,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  infoLabel: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray500,
    marginLeft: scale(SPACING.sm),
    width: moderateScale(80),
  },
  infoValue: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray900,
    flex: 1,
    marginLeft: scale(SPACING.sm),
  },
  documentsCard: {
    backgroundColor: COLORS.white,
    padding: moderateScale(SPACING.md), 
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.sm,
  },
  documentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  documentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  documentIcon: {
    width: moderateScale(30),
    height: moderateScale(30),
    borderRadius: moderateScale(20),
    backgroundColor: COLORS.gray50,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(SPACING.sm),
  },
  documentName: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray900,
    fontWeight: FONTS.weight.medium,
  },
  documentStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  documentStatusText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.medium,
    marginLeft: scale(SPACING.xs),
  },
  statsContent: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    marginBottom: verticalScale(SPACING.xs / 2),
  },
  statLabel: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    textAlign: 'center',
  },
  actionsCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.sm,
  },
  actionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(SPACING.sm),
    paddingHorizontal: moderateScale(SPACING.md),
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  actionText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    marginLeft: scale(SPACING.sm),
    fontWeight: FONTS.weight.normal,
    flex: 1,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    backgroundColor: COLORS.primary,
  },
  closeButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalProfileSection: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    alignItems: 'center',
  },
  modalProfileImageContainer: {
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(40),
    backgroundColor: COLORS.lightBlue,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.xs),
  },
  modalProfileImage: {
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(40),
  },
  modalProfileImagePlaceholder: {
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(40),
    backgroundColor: COLORS.lightBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBrandName: {
    fontSize: moderateScale(FONTS.size.sm),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.white,
    marginBottom: verticalScale(SPACING.xs),
  },
  modalTitle: {
    fontSize: moderateScale(16),
    fontWeight: FONTS.weight.bold,
    color: COLORS.white,
    marginBottom: verticalScale(SPACING.xs),
  },
  modalSubtitle: {
    fontSize: moderateScale(FONTS.size.xs),
    color: COLORS.white,
    marginBottom: verticalScale(SPACING.sm),
  },
  modalStatusContainer: {
    alignItems: 'center',
  },
  modalActiveButton: {
    backgroundColor: COLORS.green,
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.xs),
    borderRadius: moderateScale(20),
    marginBottom: verticalScale(SPACING.xs),
  },
  modalActiveText: {
    fontSize: moderateScale(14),
    fontWeight: FONTS.weight.bold,
    color: COLORS.white,
  },
  modalValidText: {
    fontSize: moderateScale(12),
    color: COLORS.white,
  },
  modalDetailsSection: {
    paddingHorizontal: wp('0%'),
    flex: 1,
  },
  modalDetailsTable: {
    marginBottom: verticalScale(SPACING.sm),
    ...SHADOWS.sm,
  },
  modalDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
  },
  modalDetailLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    flex: 1,
  },
  modalDetailValueContainer: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  modalDetailValue: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    textAlign: 'right',
  },
  copyIcon: {
    marginLeft: scale(SPACING.xs),
  },
  modalDetailRowLast: {
    borderBottomWidth: 0,
  },
  modalCompanyInfoContainer: {
    marginTop: verticalScale(SPACING.md),
    paddingHorizontal: moderateScale(SPACING.md),
  },
  modalCompanyName: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: FONTS.weight.semibold,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.xs),
    color: COLORS.gray900,
  },
  modalCompanyDetail: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.normal,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.xs / 2),
    lineHeight: moderateScale(20),
  },
  modalCompanyEmailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(SPACING.sm),
  },
  modalEmailIcon: {
    marginRight: scale(SPACING.xs / 2),
  },
  modalCompanyEmail: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
  },
  modalBottomStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: moderateScale(SPACING.lg),
    paddingVertical: verticalScale(SPACING.md),
  },
  modalLoadingContainer: {
    marginRight: scale(SPACING.sm),
  },
  modalLoadingDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
  },
  modalStatusText: {
    fontSize: moderateScale(14),
  },
  // Login Prompt Styles
  loginPromptContainer: {
    paddingHorizontal: wp('4%'),
    paddingVertical: verticalScale(SPACING.xl),
  },
  loginPromptCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: moderateScale(SPACING.xl),
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  loginPromptIcon: {
    marginBottom: verticalScale(SPACING.md),
  },
  loginPromptTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
    fontWeight: FONTS.weight.bold,
    color: COLORS.gray900,
    marginBottom: verticalScale(SPACING.sm),
    textAlign: 'center',
  },
  loginPromptSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    color: COLORS.gray600,
    marginBottom: verticalScale(SPACING.xl),
    textAlign: 'center',
    lineHeight: moderateScale(20),
  },
  loginButton: {
    marginTop: verticalScale(SPACING.sm),
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(40),
  },
  loadingText: {
    fontSize: moderateScale(16),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray600,
  },
});

export default ProfileScreen;
