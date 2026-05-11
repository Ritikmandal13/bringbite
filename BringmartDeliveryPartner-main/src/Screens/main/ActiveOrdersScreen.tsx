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
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { useToast, CommonHeader, ContentLoader } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { useOnlineStatus } from '../../Contexts/OnlineStatusContext';
import { useAppSelector } from '../../store/hooks';
import api from '../../Api/api';
import ReachedStoreService from '../../Services/ReachedStoreService';
import OrderStorageService from '../../Services/OrderStorageService';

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
  ActiveOrders: undefined;
  OrderDetails: {
    orderId: number;
  };
  StoreDetails: {
    orderId: number;
  };
  UserDetails: {
    orderId: number;
  };
  ProductVerification: {
    orderId: number;
  };
  CompleteOrder: {
    orderId: number;
  };
  DefaultOrderPage: {
    orderId: number;
  };
  Profile: undefined;
  Settings: undefined;
};

type ActiveOrdersNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ActiveOrders'>;

const ActiveOrdersScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { user, token } = useAppSelector((state) => state.auth);
  const { isOnline, toggleOnlineStatus } = useOnlineStatus();

  const [refreshing, setRefreshing] = useState(false);
  const [headerUserData, setHeaderUserData] = useState<any>(null);
  const [activeOrders, setActiveOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [headerLoading, setHeaderLoading] = useState(false);
  const [lastFetchTime, setLastFetchTime] = useState<number>(0);
  const hasInitialDataLoaded = useRef(false);
  const isFetchingHeaderUserDataRef = useRef(false);
  const lastHeaderUserDataFetchRef = useRef<number>(0);

  // Fetch active orders only
  const fetchActiveOrders = useCallback(async () => {
    if (!token || loading) {
      return;
    }

    // Rate limiting: Don't fetch if last fetch was less than 2 seconds ago
    const now = Date.now();
    if (now - lastFetchTime < 2000) {
      return;
    }
    setLastFetchTime(now);

    setLoading(true);
    try {
      // Format dates for API (last 30 days)
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);

      const formatDate = (date: Date) => {
        return date.toISOString().split('T')[0];
      };

      // Fetch orders using new API
      const response = await api.deliveryAPI.getOrders(
        token,
        formatDate(startDate),
        formatDate(endDate),
        ''
      );

      let allOrders: any[] = [];

      // Process orders response
      if (response.status === 1 && response.data && response.data.orders) {
        allOrders = response.data.orders;
      }

      // Filter only active orders (status 2 or 5 - in progress)
      const activeOrdersList = allOrders.filter((order: any) => {
        const status = typeof order.active_status === 'string' ? parseInt(order.active_status) : order.active_status;
        return status === 2 || status === 5; // Active orders
      });

      // Sort by creation date in descending order (latest first)
      const sortedActiveOrders = activeOrdersList.sort((a: any, b: any) => {
        const dateA = new Date(a.created_at);
        const dateB = new Date(b.created_at);
        return dateB.getTime() - dateA.getTime(); // Descending order
      });

      setActiveOrders(sortedActiveOrders);
    } catch (error: any) {
      console.error('Error fetching active orders:', error);
      if (error?.message?.includes('429')) {
        showToast('Too many requests. Please wait a moment.', 'warning');
      } else if (error?.message?.includes('Unauthorized')) {
        showToast('Session expired. Please login again.', 'error');
      } else {
        showToast('Failed to fetch active orders', 'error');
      }
    } finally {
      setLoading(false);
    }
  }, [token, showToast]);

  // Fetch user data for header
  const fetchHeaderUserData = useCallback(async () => {
    if (!user?.delivery_boy_id || !token || headerLoading) {
      return;
    }

    // Prevent duplicate calls - throttle to at least 5 seconds between calls
    const now = Date.now();
    const timeSinceLastFetch = now - lastHeaderUserDataFetchRef.current;
    if (isFetchingHeaderUserDataRef.current || timeSinceLastFetch < 5000) {
      return;
    }

    isFetchingHeaderUserDataRef.current = true;
    lastHeaderUserDataFetchRef.current = now;

    try {
      setHeaderLoading(true);
      const response = await api.deliveryAPI.getEditProfileData(user.delivery_boy_id, token);

      if (response.status === 1 && response.data) {
        const apiData = response.data;
        setHeaderUserData({
          delivery_boy_name: apiData.name || user.delivery_boy_name || user.name,
          delivery_boy_selfie_url: apiData.selfie_url || user.delivery_boy_selfie_url,
        });
      }
    } catch (error: any) {
      console.error('Error fetching header user data:', error);
      // Don't show error toast for rate limiting on header data
      if (!error?.message?.includes('429') && !error?.message?.includes('Too many requests')) {
        // Use existing user data as fallback
        setHeaderUserData({
          delivery_boy_name: user.delivery_boy_name || user.name,
          delivery_boy_selfie_url: user.delivery_boy_selfie_url,
        });
      }
    } finally {
      setHeaderLoading(false);
      isFetchingHeaderUserDataRef.current = false;
    }
  }, [user?.delivery_boy_id, user?.delivery_boy_name, user?.name, user?.delivery_boy_selfie_url, token, headerLoading]);

  // Fetch data when component mounts
  useEffect(() => {
    if (!hasInitialDataLoaded.current && token) {
      hasInitialDataLoaded.current = true;
      fetchHeaderUserData();
      fetchActiveOrders();
    }
  }, [token]);


  const onRefresh = async () => {
    setRefreshing(true);
    await fetchHeaderUserData();
    await fetchActiveOrders();
    setRefreshing(false);
  };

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


  const handleOrderPress = useCallback(async (orderId: number) => {

    if (!orderId) {
      console.warn('handleOrderPress: Invalid orderId', orderId);
      return;
    }

    if (!token) {
      showToast('Authentication required', 'error');
      return;
    }

    try {


      // Check if order exists in local storage
      const orderStorageData = await OrderStorageService.getAcceptedOrder(orderId);



      if (orderStorageData && orderStorageData.order_status) {
        const orderStatus = orderStorageData.order_status;

        // Navigate based on order status
        switch (orderStatus) {
          case 'accepted':
            // Order accepted but not reached store yet
            navigation.navigate('StoreDetails', { orderId });
            break;

          case 'reached_store':
            // Order reached store, show order details
            navigation.navigate('OrderDetails', { orderId });
            break;

          case 'picked_up':
            // Order picked up, show user details
            navigation.navigate('UserDetails', { orderId });
            break;

          case 'reached_customer':
            // Reached customer, show product verification
            
            navigation.navigate('ProductVerification', { orderId });
            break;

          case 'product_verified':
            // Product verified, show complete order screen
            navigation.navigate('CompleteOrder', { orderId });
            break;

          case 'completed':
            // Order completed, show default order page
            navigation.navigate('DefaultOrderPage', { orderId });
            break;

          case 'pending':
            // Order pending, show default order page
            navigation.navigate('DefaultOrderPage', { orderId });
            break;

          default:
            // Unknown status, show default order page
            console.warn('handleOrderPress: Unknown order status:', orderStatus);
            navigation.navigate('DefaultOrderPage', { orderId });
            break;
        }
      } else {       

        try {
          // Call getOrdersSummary API to get order summary
          const summaryResponse = await api.deliveryAPI.getOrdersSummary(token, orderId);         

          // Navigate to DefaultOrderPage - it will handle displaying the summary
          navigation.navigate('DefaultOrderPage', { orderId });
        } catch (apiError) {
          console.error('handleOrderPress: Error calling getOrdersSummary:', apiError);
          // Even if API fails, navigate to DefaultOrderPage
          navigation.navigate('DefaultOrderPage', { orderId });
        }
      }
    } catch (error) {
      console.error('handleOrderPress: Error checking order status:', error);
      // On error, navigate to default order page
      navigation.navigate('DefaultOrderPage', { orderId });
    }
  }, [navigation, token, showToast]);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

      {/* CommonHeader */}
      <CommonHeader
        title="Active Orders"
        showBackButton={true}
        onBackPress={() => navigation.goBack()}
        rightComponent={
          <Text style={[styles.headerSubtitle, { color: COLORS.white }]} numberOfLines={1}>
            {activeOrders.length} orders in progress
          </Text>
        }
        backgroundColor={theme.colors.primary}
        titleColor={COLORS.white}
        subtitleColor={COLORS.white}
        iconColor={COLORS.white}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[{ paddingBottom: bottom + verticalScale(20) }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {/* Active Orders List */}
        <View style={[styles.ordersSection, { backgroundColor: theme.colors.surface }]}>
          <View style={[styles.ordersCard, { backgroundColor: theme.colors.surface }]}>
            {loading ? (
              <ContentLoader type="order" count={3} />
            ) : activeOrders.length > 0 ? (
              <View style={styles.ordersList}>
                {activeOrders.map((order: any) => (
                  <TouchableOpacity
                    key={order.id}
                    style={[styles.orderItem, { backgroundColor: theme.colors.surface }]}
                    onPress={() => handleOrderPress(order.order_id || order.id)}
                  >
                    <View style={styles.orderContent}>
                      <View style={styles.orderLeftSection}>
                        <View style={styles.orderHeaderRow}>
                          <Text style={[styles.restaurantName, { color: theme.colors.onSurface }]}>
                            {order.store_name || order.seller_name || 'Store Name'}
                          </Text>
                        </View>
                        <Text style={[styles.customerName, { color: theme.colors.onSurfaceVariant }]}>
                          Customer: {order.user_name || order.name || 'N/A'}
                        </Text>
                        <View style={styles.addressContainer}>
                          <Ionicons name="location-outline" size={moderateScale(14)} color={COLORS.primary} />
                          <Text style={[styles.addressText, { color: theme.colors.onSurfaceVariant }]} numberOfLines={1}>
                            {order.address || order.order_address || 'No address'}
                          </Text>
                        </View>
                        <View style={styles.orderMetaRow}>
                          <Text style={[styles.orderTime, { color: theme.colors.onSurfaceVariant }]}>
                            {formatTime(order.created_at)}
                          </Text>
                          <Text style={[styles.orderDivider, { color: theme.colors.onSurfaceVariant }]}>•</Text>
                          <Text style={[styles.cashCollectedText, { color: theme.colors.onSurfaceVariant }]}>
                            Cash: ₹{order.payment_method === 'COD' ? order.final_total : 0}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.orderRightSection}>
                        <Text style={[styles.orderAmount, { color: COLORS.green }]}>₹{order.final_total}</Text>
                        <Ionicons name="chevron-forward" size={moderateScale(20)} color={COLORS.gray400} />
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View style={styles.emptyContainer}>
                <Image source={require('../../../assets/images/empty/orders.png')} style={styles.emptyImage} />
                <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>No active orders</Text>
                <Text style={[styles.emptySubtext, { color: theme.colors.onSurfaceVariant }]}>
                  You don't have any active orders at the moment
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
});

ActiveOrdersScreen.displayName = 'ActiveOrdersScreen';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightBlue,
  },
  scrollView: {
    flex: 1,
  },
  headerSection: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: wp('0%'),
    paddingVertical: verticalScale(SPACING.sm),
    paddingBottom: verticalScale(SPACING.xl),
    position: 'relative',
    overflow: 'hidden',
  },
  waveBackground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    height: moderateScale(20),
  },
  headerContent: {
    paddingHorizontal: wp('4%'),
  },
  headerCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: moderateScale(SPACING.md),
    paddingHorizontal: moderateScale(SPACING.lg),
    ...SHADOWS.md,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
    marginBottom: verticalScale(SPACING.sm),
  },
  headerTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.gray900,
  },
  headerSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray600,
  },
  ordersSection: {
    paddingHorizontal: wp('0%'),
  },
  ordersCard: {
    backgroundColor: COLORS.white,
    padding: moderateScale(SPACING.md),
    ...SHADOWS.sm,
  },
  ordersList: {
    gap: verticalScale(SPACING.xs),
  },
  orderItem: {
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
    paddingBottom: verticalScale(SPACING.sm),
  },
  orderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderLeftSection: {
    flex: 1,
  },
  orderHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.xs),
  },
  restaurantName: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.gray900,
    flex: 1,
  },
  customerName: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray600,
    marginBottom: verticalScale(SPACING.xs),
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.xs),
    marginBottom: verticalScale(SPACING.xs),
  },
  addressText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray600,
    flex: 1,
  },
  orderMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.xs),
  },
  orderTime: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray500,
  },
  orderDivider: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray400,
  },
  cashCollectedText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray600,
  },
  orderRightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
  },
  orderAmount: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.green,
  },
  emptyContainer: {
    paddingVertical: verticalScale(SPACING.xl),
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyImage: {
    width: moderateScale(150),
    height: moderateScale(150),
  },
  emptyText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray500,
    marginTop: verticalScale(SPACING.md),
    fontWeight: FONTS.weight.medium,
  },
  emptySubtext: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray400,
    marginTop: verticalScale(SPACING.xs),
    textAlign: 'center',
  },
});

export default ActiveOrdersScreen;
