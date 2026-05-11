import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  RefreshControl,
  Modal,
  TextInput,
  Platform,
  Image,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { useToast, CommonHeader, ContentLoader } from '../../Components';
import CustomInput from '../../Components/Inputs/CustomInput';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme } from '../../Contexts/ThemeContext';
import { useOnlineStatus } from '../../Contexts/OnlineStatusContext';
import { useAppSelector } from '../../store/hooks';
import api from '../../Api/api';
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
  Orders: {
    defaultFilter?: 'all' | 'cancelled' | 'in_progress' | 'completed';
  };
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

type OrdersNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Orders'>;
type OrdersRouteProp = RouteProp<RootStackParamList, 'Orders'>;

const OrdersScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const route = useRoute<OrdersRouteProp>();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { user, token } = useAppSelector((state) => state.auth);
  const { isOnline, toggleOnlineStatus } = useOnlineStatus();

  // Get default filter from route params or use 'all'
  const defaultFilter = route.params?.defaultFilter || 'all';

  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState(defaultFilter);
  const [selectedOrderTab, setSelectedOrderTab] = useState('all'); // 'all' or 'active'
  const [headerUserData, setHeaderUserData] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedDateFilter, setSelectedDateFilter] = useState('all');
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(new Date());
  const [showFromDatePicker, setShowFromDatePicker] = useState(false);
  const [showToDatePicker, setShowToDatePicker] = useState(false);
  const [ordersData, setOrdersData] = useState<any>({
    totalOrders: 0,
    cancelledOrders: 0,
    completedOrders: 0,
    todayOrders: 0,
    orders: [],
  });
  const [loading, setLoading] = useState(false);
  const hasInitialDataLoadedRef = useRef(false);
  const [lastFetchTime, setLastFetchTime] = useState<number>(0);
  const isFetchingHeaderUserDataRef = useRef(false);
  const lastHeaderUserDataFetchRef = useRef<number>(0);

  // Fetch all orders
  const fetchAllOrders = async () => {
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
      let completedCount = 0;
      let cancelledCount = 0;

      // Process orders response
      if (response.status === 1 && response.data && response.data.orders) {
        allOrders = response.data.orders;
        // Count orders by active_status
        completedCount = allOrders.filter((order: any) => order.active_status === '6' || order.active_status === 6).length;
        cancelledCount = allOrders.filter((order: any) => order.active_status === '7' || order.active_status === 7).length;
      }

      const totalCount = allOrders.length;

      setOrdersData({
        totalOrders: totalCount,
        cancelledOrders: cancelledCount,
        completedOrders: completedCount,
        todayOrders: allOrders.filter((order: any) => {
          const today = new Date().toDateString();
          const orderDate = new Date(order.created_at).toDateString();
          return today === orderDate;
        }).length,
        orders: allOrders,
      });
    } catch (error: any) {
      // Suppress console.error and toast for 429 errors
      if (!error?.message?.includes('429') && !error?.message?.includes('Too many requests')) {
        console.error('Error fetching orders:', error);
        if (error?.message?.includes('Unauthorized')) {
          showToast('Session expired. Please login again.', 'error');
        } else {
          showToast('Failed to fetch orders', 'error');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch user data for header
  const fetchHeaderUserData = useCallback(async () => {
    if (!user?.delivery_boy_id || !token || headerUserData) {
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
      isFetchingHeaderUserDataRef.current = false;
    }
  }, [user?.delivery_boy_id, user?.delivery_boy_name, user?.name, user?.delivery_boy_selfie_url, token, headerUserData]);

  // Fetch data only once when component mounts (first navigation to screen)
  useEffect(() => {
    if (!token || hasInitialDataLoadedRef.current) return;

    hasInitialDataLoadedRef.current = true;
    fetchHeaderUserData();
    fetchAllOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);


  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAllOrders();
    setRefreshing(false);
  };

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleOrderTabChange = useCallback((tab: string) => {
    setSelectedOrderTab(tab);
  }, []);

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



  const handleFilterChange = useCallback((filter: 'all' | 'cancelled' | 'in_progress' | 'completed') => {
    setSelectedFilter(filter);
    setShowFilterModal(false);
  }, []);

  const handleSearchChange = useCallback((text: string) => {
    setSearchQuery(text);
  }, []);

  const handleFilterModalToggle = useCallback(() => {
    setShowFilterModal(!showFilterModal);
  }, [showFilterModal]);

  const handleDateFilterChange = useCallback((dateFilter: string) => {
    setSelectedDateFilter(dateFilter);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSelectedFilter('all');
    setSelectedDateFilter('all');
    setSearchQuery('');
  }, []);

  const handleApplyFilters = useCallback(() => {
    setShowFilterModal(false);
    showToast('Filters applied', 'success');
  }, [showToast]);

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

  const formatDate = useCallback((date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }, []);

  const handleFromDateChange = useCallback((event: any, selectedDate?: Date) => {
    setShowFromDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setFromDate(selectedDate);
    }
  }, []);

  const handleToDateChange = useCallback((event: any, selectedDate?: Date) => {
    setShowToDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setToDate(selectedDate);
    }
  }, []);

  const clearDateFilters = useCallback(() => {
    setFromDate(new Date());
    setToDate(new Date());
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in_progress':
        return COLORS.primary;
      case 'completed':
        return COLORS.green;
      case 'cancelled':
        return COLORS.red500;
      default:
        return COLORS.gray500;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'cancelled':
        return 'time-outline';
      case 'in_progress':
        return 'play-outline';
      case 'completed':
        return 'checkmark-circle-outline';
      case 'cancelled':
        return 'close-circle-outline';
      default:
        return 'help-circle-outline';
    }
  };

  const getStatusFromActiveStatus = (active_status: number | string) => {
    const status = typeof active_status === 'string' ? parseInt(active_status) : active_status;
    switch (status) {
      case 7:
        return 'cancelled';
      case 6:
        return 'completed';
      case 5:
        return 'in_progress';
      case 2:
        return 'in_progress';
      default:
        return 'in_progress';
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const filteredOrders = ordersData.orders.filter((order: any) => {
    // First filter by tab (all vs active)
    if (selectedOrderTab === 'active') {
      const orderStatus = getStatusFromActiveStatus(order.active_status);
      if (orderStatus !== 'in_progress') return false;
    }

    // Then filter by status filter
    if (selectedFilter === 'all') return true;
    const orderStatus = getStatusFromActiveStatus(order.active_status);
    return orderStatus === selectedFilter;
  });

  return (
    <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

      {/* Header */}
      <CommonHeader
        title="Orders"
        onBackPress={handleBackPress}
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[{ paddingBottom: bottom + verticalScale(20) }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {/* Orders Overview */}
        <View style={styles.overviewSection}>
          <View style={styles.overviewSectionContent}>
            <View style={[styles.overviewCard, { backgroundColor: theme.colors.surface }]}>
              <Text style={[styles.overviewTitle, { color: theme.colors.onSurface }]}>Orders Overview</Text>
              <View style={styles.overviewStats}>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: theme.colors.onSurface }]}>{ordersData.totalOrders}</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>Total Orders</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: theme.colors.onSurface }]}>{ordersData.cancelledOrders}</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>Cancelled</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: theme.colors.onSurface }]}>{ordersData.completedOrders}</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>Completed</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: theme.colors.onSurface }]}>{ordersData.todayOrders}</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>Today</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Search and Filter Section */}
        <View style={styles.searchFilterSection}>
          <View style={styles.searchContainer}>
            <View style={styles.searchInputContainer}>
              <View style={styles.searchIconContainer}>
                <Ionicons
                  name="search"
                  size={moderateScale(16)}
                  color={COLORS.gray500}
                />
              </View>
              <TextInput
                style={styles.searchInputField}
                placeholder="Search orders..."
                placeholderTextColor={COLORS.gray500}
                value={searchQuery}
                onChangeText={handleSearchChange}
              />
            </View>
            <TouchableOpacity
              style={styles.filterButton}
              onPress={handleFilterModalToggle}
            >
              <Ionicons name="filter" size={moderateScale(16)} color={COLORS.primary} />
              <Text style={styles.filterButtonText}>Filter</Text>
            </TouchableOpacity>
          </View>

          {/* Date Selection */}
          <View style={[styles.dateRangeSection, { backgroundColor: theme.colors.surface }]}>
            <View style={[styles.dateRangeContainer, { backgroundColor: theme.colors.surface }]}>
              <TouchableOpacity
                style={[styles.dateButton, { backgroundColor: theme.colors.surfaceVariant }]}
                onPress={() => setShowFromDatePicker(true)}
              >
                <Ionicons name="calendar-outline" size={moderateScale(16)} color={COLORS.primary} />
                <Text style={[styles.dateButtonText, { color: theme.colors.onSurface }]}>{formatDate(fromDate)}</Text>
              </TouchableOpacity>

              <View style={styles.dateSeparator}>
                <Text style={[styles.dateSeparatorText, { color: theme.colors.onSurface }]}>to</Text>
              </View>

              <TouchableOpacity
                style={[styles.dateButton, { backgroundColor: theme.colors.surfaceVariant }]}
                onPress={() => setShowToDatePicker(true)}
              >
                <Ionicons name="calendar-outline" size={moderateScale(16)} color={COLORS.primary} />
                <Text style={[styles.dateButtonText, { color: theme.colors.onSurface }]}>{formatDate(toDate)}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Order Tabs */}
        <View style={[styles.orderTabsContainer, { backgroundColor: theme.colors.surface }]}>
          <View style={styles.orderTabsWrapper}>
            <TouchableOpacity
              style={[
                styles.orderTab,
                selectedOrderTab === 'all' && styles.orderTabActive,
                { backgroundColor: selectedOrderTab === 'all' ? theme.colors.primary : theme.colors.surfaceVariant }
              ]}
              onPress={() => handleOrderTabChange('all')}
            >
              <Ionicons
                name="list"
                size={moderateScale(16)}
                color={selectedOrderTab === 'all' ? COLORS.white : theme.colors.onSurfaceVariant}
              />
              <Text style={[
                styles.orderTabText,
                { color: selectedOrderTab === 'all' ? COLORS.white : theme.colors.onSurfaceVariant }
              ]}>
                All Orders
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.orderTab,
                selectedOrderTab === 'active' && styles.orderTabActive,
                { backgroundColor: selectedOrderTab === 'active' ? theme.colors.primary : theme.colors.surfaceVariant }
              ]}
              onPress={() => handleOrderTabChange('active')}
            >
              <Ionicons
                name="play-circle"
                size={moderateScale(16)}
                color={selectedOrderTab === 'active' ? COLORS.white : theme.colors.onSurfaceVariant}
              />
              <Text style={[
                styles.orderTabText,
                { color: selectedOrderTab === 'active' ? COLORS.white : theme.colors.onSurfaceVariant }
              ]}>
                Active Orders
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Orders List */}
        <View style={[styles.ordersSection, { backgroundColor: theme.colors.surface }]}>
          <View style={[styles.ordersCard, { backgroundColor: theme.colors.surface }]}>
            {loading ? (
              <ContentLoader type="order" count={3} />
            ) : filteredOrders.length > 0 ? (
              <View style={styles.ordersList}>
                {filteredOrders.map((order: any) => (
                  <TouchableOpacity
                    key={order.id}
                    style={[styles.orderItem, { backgroundColor: theme.colors.surface }]}
                    onPress={() => handleOrderPress(order.order_id || order.id)}
                  >
                    <View style={styles.orderContent}>
                      <View style={styles.orderLeftSection}>
                        <Text style={[styles.restaurantName, { color: theme.colors.onSurface }]}>
                          {order.store_name || order.seller_name || 'Store Name'}
                        </Text>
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
                <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>No orders found</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        transparent={true}
        animationType="slide"
        onRequestClose={handleFilterModalToggle}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={handleFilterModalToggle}
          />
          <View style={[styles.modalContent]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Orders</Text>
              <TouchableOpacity onPress={handleFilterModalToggle}>
                <Ionicons name="close" size={moderateScale(16)} color={COLORS.gray500} />
              </TouchableOpacity>
            </View>

            <View style={styles.filterContent}>
              {/* Status Filter */}
              <View style={styles.filterSection}>
                <Text style={styles.filterSectionTitle}>Order Status</Text>
                <View style={styles.filterButtonsRow}>
                  {(['all', 'cancelled', 'in_progress', 'completed'] as const).map((filter) => (
                    <TouchableOpacity
                      key={filter}
                      style={[
                        styles.filterButtonOption,
                        selectedFilter === filter && styles.filterButtonOptionActive,
                      ]}
                      onPress={() => handleFilterChange(filter)}
                    >
                      <Text
                        style={[
                          styles.filterButtonOptionText,
                          selectedFilter === filter && styles.filterButtonTextActive,
                        ]}
                      >
                        {filter.charAt(0).toUpperCase() + filter.slice(1).replace('_', ' ')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Date Filter */}
              <View style={styles.filterSection}>
                <Text style={styles.filterSectionTitle}>Time Period</Text>
                <View style={styles.filterButtonsRow}>
                  {['all', 'today', 'yesterday', 'this_week', 'this_month', 'this_year'].map((dateFilter) => (
                    <TouchableOpacity
                      key={dateFilter}
                      style={[
                        styles.filterButtonOption,
                        selectedDateFilter === dateFilter && styles.filterButtonOptionActive,
                      ]}
                      onPress={() => handleDateFilterChange(dateFilter)}
                    >
                      <Text
                        style={[
                          styles.filterButtonOptionText,
                          selectedDateFilter === dateFilter && styles.filterButtonTextActive,
                        ]}
                      >
                        {dateFilter.charAt(0).toUpperCase() + dateFilter.slice(1).replace('_', ' ')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Action Buttons */}
              <View style={styles.filterActions}>
                <TouchableOpacity
                  style={styles.resetButton}
                  onPress={handleResetFilters}
                >
                  <Text style={styles.resetButtonText}>Reset</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.applyButton}
                  onPress={handleApplyFilters}
                >
                  <Text style={styles.applyButtonText}>Apply</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Date Pickers */}
      {showFromDatePicker && (
        <DateTimePicker
          value={fromDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleFromDateChange}
          maximumDate={new Date()}
          accentColor={COLORS.primary}
          themeVariant="light"
          textColor={COLORS.primary}
          style={{ backgroundColor: COLORS.primary }}
        />
      )}

      {showToDatePicker && (
        <DateTimePicker
          value={toDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleToDateChange}
          maximumDate={new Date()}
          minimumDate={fromDate}
          accentColor={COLORS.primary}
          themeVariant="light"
          textColor={COLORS.primary}
          style={{ backgroundColor: COLORS.primary }}
        />
      )}
    </View>
  );
});

OrdersScreen.displayName = 'OrdersScreen';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightBlue,
  },
  scrollView: {
    flex: 1,
  },
  overviewSection: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: wp('0%'),
    paddingVertical: verticalScale(SPACING.sm),
    paddingBottom: verticalScale(SPACING.sm),
  },
  overviewSectionContent: {
    paddingHorizontal: wp('4%'),
  },
  overviewCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: moderateScale(SPACING.md),
    paddingHorizontal: moderateScale(SPACING.lg),
    ...SHADOWS.md,
  },
  overviewTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray900,
    marginBottom: verticalScale(SPACING.md),
  },
  overviewStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray900,
    marginBottom: verticalScale(SPACING.xs),
  },
  statLabel: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray500,
  },
  searchFilterSection: {
    backgroundColor: COLORS.white,
    paddingHorizontal: wp('0%'),
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray50,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  searchIconContainer: {
    marginLeft: scale(SPACING.sm),
  },
  searchInputField: {
    flex: 1,
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray900,
    paddingHorizontal: moderateScale(SPACING.sm),
  },
  dateRangeSection: {
    backgroundColor: COLORS.white,
    paddingHorizontal: wp('0%'),
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  dateRangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray50,
  },
  dateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: moderateScale(SPACING.sm),
    paddingVertical: verticalScale(SPACING.sm),
    ...SHADOWS.sm,
  },
  dateButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray700,
    fontWeight: FONTS.weight.medium,
    marginLeft: scale(SPACING.xs),
  },
  dateSeparator: {
    paddingHorizontal: moderateScale(SPACING.sm),
    alignItems: 'center',
  },
  dateSeparatorText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray500,
    fontWeight: FONTS.weight.medium,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '20',
    paddingHorizontal: moderateScale(SPACING.sm),
    paddingVertical: verticalScale(SPACING.sm),
    gap: scale(SPACING.xs),
    justifyContent: 'center',
    height: moderateScale(40),
  },
  filterButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.primary,
    fontWeight: FONTS.weight.medium,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: COLORS.white,
    maxHeight: hp('auto'),
    paddingTop: verticalScale(SPACING.sm),
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  modalTitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.gray900,
  },
  filterContent: {
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
  },
  filterSection: {
    marginBottom: verticalScale(SPACING.sm),
  },
  filterSectionTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray900,
    marginBottom: verticalScale(SPACING.sm),
  },
  filterButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(SPACING.sm),
  },
  filterButtonOption: {
    backgroundColor: COLORS.white,
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    borderWidth: 1,
    borderColor: COLORS.gray200,
    alignItems: 'center',
  },
  filterButtonOptionActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    fontWeight: FONTS.weight.medium,
  },
  filterButtonOptionText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray700,
    fontWeight: FONTS.weight.normal,
  },
  filterButtonTextActive: {
    color: COLORS.white,
    fontWeight: FONTS.weight.semibold,
  },
  filterActions: {
    flexDirection: 'row',
    gap: scale(SPACING.sm),
  },
  resetButton: {
    flex: 1,
    backgroundColor: COLORS.white,
    paddingVertical: verticalScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray300,
  },
  resetButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray700,
    fontWeight: FONTS.weight.medium,
  },
  applyButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: verticalScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.white,
    fontWeight: FONTS.weight.semibold,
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
  restaurantName: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.gray900,
    marginBottom: verticalScale(SPACING.xs),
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
  loadingContainer: {
    paddingVertical: verticalScale(SPACING.xl),
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray600,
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
  },
  // Order Tabs Styles
  orderTabsContainer: {
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  orderTabsWrapper: {
    flexDirection: 'row',
    paddingHorizontal: wp('0%'),
  },
  orderTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(SPACING.sm),
    paddingHorizontal: moderateScale(SPACING.md),
    gap: scale(SPACING.xs),
  },
  orderTabActive: {
    ...SHADOWS.sm,
  },
  orderTabText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
  },
});

export default OrdersScreen;
