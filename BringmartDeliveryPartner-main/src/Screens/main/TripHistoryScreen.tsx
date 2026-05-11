import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  RefreshControl,
  Platform,
  Modal,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { useToast, CommonHeader, ContentLoader, MainLayout } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme } from '../../Contexts/ThemeContext';
import { useAppSelector } from '../../store/hooks';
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
  TripHistory: {
    initialDate?: string; // Date in YYYY-MM-DD format
  };
  TripDetails: {
    tripId: string;
    orderId: number;
    orderReference?: string;
    serviceDate?: string;
    displayTime?: string;
    totalEarning?: number;
    orderPay?: number;
    surgePay?: number;
    otherEarning?: number;
    cashCollected?: number;
    tripType?: string;
    badge?: string | null;
  };
};

type TripHistoryNavigationProp = NativeStackNavigationProp<RootStackParamList, 'TripHistory'>;
type TripHistoryRouteProp = RouteProp<RootStackParamList, 'TripHistory'>;

interface Trip {
  id: string;
  resource_type: string;
  resource_id: number;
  order_id: number;
  order_reference: string;
  service_date: string;
  title: string;
  display_time: string;
  trip_type: string;
  badge: string | null;
  total_earning: number;
  order_pay: number;
  surge_pay: number;
  other_earning: number;
  cash_collected: number;
  restaurant_name?: string;
  metadata?: {
    fallback?: boolean;
  };
}

interface TripSummary {
  start_date: string;
  end_date: string;
  total_trips: number;
  total_earning: number;
  order_pay: number;
  surge_pay: number;
  other_earning: number;
  cash_collected: number;
  total_trips_all_time: number;
}

interface TripHistoryData {
  date: string;
  label: string;
  summary: TripSummary;
  pagination: {
    limit: number;
    offset: number;
    count: number;
    total: number;
    next_offset: number | null;
  };
  trips: Trip[];
}

const TripHistoryScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const route = useRoute<TripHistoryRouteProp>();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { user, token } = useAppSelector((state) => state.auth);

  // Get initial date from route params or use current date
  const getInitialDate = useCallback(() => {
    if (route.params?.initialDate) {
      try {
        return new Date(route.params.initialDate);
      } catch (error) {
        return new Date();
      }
    }
    return new Date();
  }, [route.params]);

  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState(getInitialDate());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showWeekSelector, setShowWeekSelector] = useState(false);
  const [showMonthSelector, setShowMonthSelector] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [tripHistoryData, setTripHistoryData] = useState<TripHistoryData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [tripsWithRestaurantNames, setTripsWithRestaurantNames] = useState<Trip[]>([]);
  const hasInitialDataLoaded = useRef(false);

  const formatDateForApi = useCallback((date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, []);

  // Get week start and end dates
  const getWeekDates = useCallback((date: Date) => {
    const dayOfWeek = date.getDay();
    const startDate = new Date(date);
    startDate.setDate(date.getDate() - dayOfWeek);
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
    endDate.setHours(23, 59, 59, 999);
    
    return {
      startDate: formatDateForApi(startDate),
      endDate: formatDateForApi(endDate),
    };
  }, [formatDateForApi]);

  // Get month format (YYYY-MM)
  const getMonthFormat = useCallback((date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }, []);

  const formatDateHeader = useCallback((dateString: string) => {
    try {
      const date = new Date(dateString);
      const day = String(date.getDate()).padStart(2, '0');
      const month = date.toLocaleDateString('en-US', { month: 'short' });
      const year = date.getFullYear();
      return `${day} ${month}, ${year}`;
    } catch {
      return dateString;
    }
  }, []);

  // Format week range for display
  const formatWeekRange = useCallback((startDate: Date, endDate: Date) => {
    const startDay = String(startDate.getDate()).padStart(2, '0');
    const startMonth = String(startDate.getMonth() + 1).padStart(2, '0');
    const startYear = startDate.getFullYear();
    
    const endDay = String(endDate.getDate()).padStart(2, '0');
    const endMonth = String(endDate.getMonth() + 1).padStart(2, '0');
    const endYear = endDate.getFullYear();
    
    return `${startDay}-${startMonth}-${startYear} to ${endDay}-${endMonth}-${endYear}`;
  }, []);

  // Get last 7 weeks
  const getLast7Weeks = useCallback(() => {
    const weeks = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Get current week start (Sunday)
    const currentWeekStart = new Date(today);
    currentWeekStart.setDate(today.getDate() - today.getDay());
    currentWeekStart.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < 7; i++) {
      const weekStart = new Date(currentWeekStart);
      weekStart.setDate(currentWeekStart.getDate() - (i * 7));
      weekStart.setHours(0, 0, 0, 0);
      
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);
      
      weeks.push({
        startDate: weekStart,
        endDate: weekEnd,
        label: formatWeekRange(weekStart, weekEnd),
      });
    }
    
    return weeks;
  }, [formatWeekRange]);

  // Get last 12 months
  const getLast12Months = useCallback(() => {
    const months = [];
    const today = new Date();
    
    for (let i = 0; i < 12; i++) {
      const monthDate = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthName = monthDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
      
      months.push({
        date: monthDate,
        label: monthName,
        monthFormat: getMonthFormat(monthDate),
      });
    }
    
    return months;
  }, [getMonthFormat]);


  // Fetch restaurant names for trips
  const fetchRestaurantNames = useCallback(async (trips: Trip[]) => {
    if (!token) return trips;

    const tripsWithNames = await Promise.all(
      trips.map(async (trip) => {
        try {
          const response = await api.deliveryAPI.getActiveOrderDetails(token, trip.order_id);
          if (response.status === 1 && response.data?.seller_info) {
            return {
              ...trip,
              restaurant_name: response.data.seller_info.store_name || response.data.seller_info.name || trip.title,
            };
          }
        } catch (error) {
          showToast(`Error fetching restaurant name for trip ${trip.order_id}`, 'error');
        }
        return {
          ...trip,
          restaurant_name: trip.title || 'Restaurant',
        };
      })
    );

    return tripsWithNames;
  }, [token]);

  // Fetch trip history data
  const fetchTripHistory = useCallback(async (date: Date, period: 'daily' | 'weekly' | 'monthly' = selectedPeriod) => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      let response;

      if (period === 'daily') {
        const dateString = formatDateForApi(date);
        response = await api.deliveryAPI.getDailyTripsSummary(token, dateString, 20, 0);
      } else if (period === 'weekly') {
        const { startDate, endDate } = getWeekDates(date);
        response = await api.deliveryAPI.getWeeklyTripsSummary(token, startDate, endDate, 20, 0);
      } else if (period === 'monthly') {
        const monthString = getMonthFormat(date);
        response = await api.deliveryAPI.getMonthlyTripsSummary(token, monthString, 20, 0);
      }

      if (response && response.status === 1 && response.data) {
        setTripHistoryData(response.data);
        // Fetch restaurant names for trips
        const tripsWithNames = await fetchRestaurantNames(response.data.trips || []);
        setTripsWithRestaurantNames(tripsWithNames);
      } else {
        showToast(response?.message || 'Failed to fetch trip history', 'error');
        setTripHistoryData(null);
        setTripsWithRestaurantNames([]);
      }
    } catch (error) {
      showToast('Error fetching trip history', 'error');
      showToast('Error loading trip history', 'error');
      setTripHistoryData(null);
      setTripsWithRestaurantNames([]);
    } finally {
      setIsLoading(false);
    }
  }, [token, formatDateForApi, getWeekDates, getMonthFormat, showToast, fetchRestaurantNames, selectedPeriod]);

  // Fetch data when component mounts or date changes
  useEffect(() => {
    if (token && !hasInitialDataLoaded.current) {
      hasInitialDataLoaded.current = true;
      // Use the initial date from route params if available
      const initialDate = getInitialDate();
      setSelectedDate(initialDate);
      
      // Set default date based on period
      if (selectedPeriod === 'weekly') {
        // If initial date was passed, use it; otherwise use current week start
        const dateToUse = route.params?.initialDate ? initialDate : new Date();
        const weekStart = new Date(dateToUse);
        weekStart.setDate(dateToUse.getDate() - dateToUse.getDay());
        weekStart.setHours(0, 0, 0, 0);
        setSelectedDate(weekStart);
        fetchTripHistory(weekStart, 'weekly');
      } else if (selectedPeriod === 'monthly') {
        // If initial date was passed, use it; otherwise use current month
        const dateToUse = route.params?.initialDate ? initialDate : new Date();
        const monthStart = new Date(dateToUse.getFullYear(), dateToUse.getMonth(), 1);
        setSelectedDate(monthStart);
        fetchTripHistory(monthStart, 'monthly');
      } else {
        // For daily, use the initial date if provided
        fetchTripHistory(initialDate, selectedPeriod);
      }
    }
  }, [token, fetchTripHistory, selectedPeriod, getInitialDate, route.params?.initialDate]);

  // Handle date change
  const handleDateChange = useCallback((event: any, date?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (date) {
      setSelectedDate(date);
      fetchTripHistory(date, selectedPeriod);
    }
  }, [fetchTripHistory, selectedPeriod]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchTripHistory(selectedDate, selectedPeriod);
    setRefreshing(false);
  }, [selectedDate, selectedPeriod, fetchTripHistory]);

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleTabPress = useCallback((tab: string) => {
    switch (tab) {
      case 'home':
        navigation.navigate('Dashboard');
        break;
      case 'earnings':
        navigation.navigate('Earnings');
        break;
      case 'tripHistory':
        // Already on trip history
        break;
      case 'profile':
        navigation.navigate('Profile');
        break;
      default:
        break;
    }
  }, [navigation]);

  const formatCurrency = useCallback((amount: number) => {
    return `₹${amount.toFixed(2)}`;
  }, []);

  const handleTripPress = useCallback((trip: Trip) => {
    // Extract numeric ID from trip.id (e.g., "trip-2" -> "2")
    const numericTripId = trip.id.toString().includes('-') 
      ? trip.id.toString().split('-').pop() 
      : trip.id.toString();
    
    navigation.navigate('TripDetails', {
      tripId: numericTripId,
      orderId: trip.order_id,
      orderReference: trip.order_reference,
      serviceDate: trip.service_date,
      displayTime: trip.display_time,
      totalEarning: trip.total_earning,
      orderPay: trip.order_pay,
      surgePay: trip.surge_pay,
      otherEarning: trip.other_earning,
      cashCollected: trip.cash_collected,
      tripType: trip.trip_type,
      badge: trip.badge,
    });
  }, [navigation]);

  return (
    <MainLayout
      activeTab="tripHistory"
      onTabPress={handleTabPress}
      hideHeader={true}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

        {/* Header */}
        <CommonHeader
          title="Trip History"
          onBackPress={handleBackPress}
          showBackButton={true}
        />

        {/* Tabs */}
      <View style={[styles.tabsContainer, { backgroundColor: theme.colors.surface }]}>
        <TouchableOpacity
          style={styles.tab}
          onPress={() => {
            setSelectedPeriod('daily');
            fetchTripHistory(selectedDate, 'daily');
          }}
        >
          <Text style={[styles.tabText, selectedPeriod === 'daily' && styles.tabTextActive]}>
            Daily
          </Text>
          {selectedPeriod === 'daily' && <View style={styles.tabUnderline} />}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.tab}
          onPress={() => {
            // Set to current week start when switching to weekly
            const today = new Date();
            const currentWeekStart = new Date(today);
            currentWeekStart.setDate(today.getDate() - today.getDay());
            currentWeekStart.setHours(0, 0, 0, 0);
            setSelectedDate(currentWeekStart);
            setSelectedPeriod('weekly');
            fetchTripHistory(currentWeekStart, 'weekly');
          }}
        >
          <Text style={[styles.tabText, selectedPeriod === 'weekly' && styles.tabTextActive]}>
            Weekly
          </Text>
          {selectedPeriod === 'weekly' && <View style={styles.tabUnderline} />}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.tab}
          onPress={() => {
            // Set to current month when switching to monthly
            const today = new Date();
            const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
            setSelectedDate(currentMonth);
            setSelectedPeriod('monthly');
            fetchTripHistory(currentMonth, 'monthly');
          }}
        >
          <Text style={[styles.tabText, selectedPeriod === 'monthly' && styles.tabTextActive]}>
            Monthly
          </Text>
          {selectedPeriod === 'monthly' && <View style={styles.tabUnderline} />}
        </TouchableOpacity>
      </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[{ paddingBottom: verticalScale(20) }]}
          showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {/* Date Header */}
        <TouchableOpacity
          style={styles.dateHeaderContainer}
          onPress={() => {
            if (selectedPeriod === 'daily') {
              setShowDatePicker(true);
            } else if (selectedPeriod === 'weekly') {
              setShowWeekSelector(true);
            } else if (selectedPeriod === 'monthly') {
              setShowMonthSelector(true);
            }
          }}
          activeOpacity={0.7}
        >
          <Text style={[styles.dateHeader, { color: theme.colors.onSurface }]}>
            {selectedPeriod === 'daily' 
              ? (tripHistoryData 
                  ? formatDateHeader(tripHistoryData.date)
                  : formatDateHeader(formatDateForApi(selectedDate)))
              : selectedPeriod === 'weekly'
              ? (() => {
                  const { startDate, endDate } = getWeekDates(selectedDate);
                  return formatWeekRange(new Date(startDate), new Date(endDate));
                })()
              : (() => {
                  const monthDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
                  return monthDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
                })()
            }
          </Text>
          <Ionicons name="calendar-outline" size={moderateScale(18)} color={COLORS.gray600} />
        </TouchableOpacity>

        {/* Loading State */}
        {isLoading && !tripHistoryData && (
          <View style={styles.loadingContainer}>
            <ContentLoader type="list" count={3} />
          </View>
        )}

        {/* Trips List */}
        {!isLoading && tripsWithRestaurantNames.length > 0 && (
          <View style={styles.tripsListContainer}>
            {tripsWithRestaurantNames.map((trip, index) => (
              <TouchableOpacity
                key={trip.id}
                style={[styles.tripCard, { backgroundColor: theme.colors.surface }]}
                onPress={() => handleTripPress(trip)}
                activeOpacity={0.7}
              >
                <View style={styles.tripCardContent}>
                  <View style={styles.tripCardLeft}>
                    <Text style={[styles.restaurantName, { color: theme.colors.onSurface }]}>
                      {trip.restaurant_name || trip.title || 'Restaurant'}
                    </Text>
                    <View style={styles.tripCardDetails}>
                      <Text style={[styles.tripDetailText, { color: theme.colors.onSurfaceVariant }]}>
                        {trip.display_time}
                      </Text>
                      <Text style={[styles.tripDetailText, { color: theme.colors.onSurfaceVariant }]}>
                        {' • '}
                      </Text>
                      <Text style={[styles.tripDetailText, { color: theme.colors.onSurfaceVariant }]}>
                        Cash Collected: {formatCurrency(trip.cash_collected)}
                      </Text>
                    </View>
                    <Text style={[styles.tripAmount, { color: theme.colors.onSurface }]}>
                      Trip Amount: {formatCurrency(trip.total_earning)}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={moderateScale(20)} color={COLORS.gray400} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Empty State */}
        {!isLoading && tripsWithRestaurantNames.length === 0 && tripHistoryData && (
          <View style={styles.emptyContainer}>
            <Ionicons name="car-outline" size={moderateScale(48)} color={COLORS.gray400} />
            <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
              No trips found for this date
            </Text>
          </View>
        )}
        </ScrollView>

        {/* Date Picker */}
      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
          maximumDate={new Date()}
        />
      )}

      {/* Week Selector Modal */}
      <Modal
        visible={showWeekSelector}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowWeekSelector(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowWeekSelector(false)}
        >
          <View 
            style={[styles.selectorModal, { backgroundColor: theme.colors.surface }]}
            onStartShouldSetResponder={() => true}
          >
            <View style={styles.selectorHeader}>
              <Text style={[styles.selectorTitle, { color: theme.colors.onSurface }]}>Select Week</Text>
              <TouchableOpacity onPress={() => setShowWeekSelector(false)}>
                <Ionicons name="close" size={moderateScale(24)} color={theme.colors.onSurface} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.selectorContent}>
              {getLast7Weeks().map((week, index) => {
                const isSelected = 
                  formatDateForApi(week.startDate) === getWeekDates(selectedDate).startDate;
                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.selectorItem,
                      isSelected && { backgroundColor: COLORS.primary + '20' },
                    ]}
                    onPress={async () => {
                      setSelectedDate(week.startDate);
                      setShowWeekSelector(false);
                      // Call API with startDate and endDate directly
                      if (token) {
                        try {
                          setIsLoading(true);
                          const startDateStr = formatDateForApi(week.startDate);
                          const endDateStr = formatDateForApi(week.endDate);
                          const response = await api.deliveryAPI.getWeeklyTripsSummary(token, startDateStr, endDateStr, 20, 0);
                          
                          if (response && response.status === 1 && response.data) {
                            setTripHistoryData(response.data);
                            const tripsWithNames = await fetchRestaurantNames(response.data.trips || []);
                            setTripsWithRestaurantNames(tripsWithNames);
                          } else {
                            showToast(response?.message || 'Failed to fetch trip history', 'error');
                            setTripHistoryData(null);
                            setTripsWithRestaurantNames([]);
                          }
                        } catch (error) {
                          showToast('Error fetching trip history', 'error');
                          showToast('Error loading trip history', 'error');
                          setTripHistoryData(null);
                          setTripsWithRestaurantNames([]);
                        } finally {
                          setIsLoading(false);
                        }
                      }
                    }}
                  >
                    <Text
                      style={[
                        styles.selectorItemText,
                        { color: theme.colors.onSurface },
                        isSelected && { color: COLORS.primary, fontWeight: FONTS.weight.semibold },
                      ]}
                    >
                      {week.label}
                    </Text>
                    {isSelected && (
                      <Ionicons name="checkmark" size={moderateScale(20)} color={COLORS.primary} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Month Selector Modal */}
      <Modal
        visible={showMonthSelector}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowMonthSelector(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowMonthSelector(false)}
        >
          <View 
            style={[styles.selectorModal, { backgroundColor: theme.colors.surface }]}
            onStartShouldSetResponder={() => true}
          >
            <View style={styles.selectorHeader}>
              <Text style={[styles.selectorTitle, { color: theme.colors.onSurface }]}>Select Month</Text>
              <TouchableOpacity onPress={() => setShowMonthSelector(false)}>
                <Ionicons name="close" size={moderateScale(24)} color={theme.colors.onSurface} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.selectorContent}>
              {getLast12Months().map((month, index) => {
                const isSelected = getMonthFormat(month.date) === getMonthFormat(selectedDate);
                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.selectorItem,
                      isSelected && { backgroundColor: COLORS.primary + '20' },
                    ]}
                    onPress={async () => {
                      setSelectedDate(month.date);
                      setShowMonthSelector(false);
                      // Call API with month format directly
                      if (token) {
                        try {
                          setIsLoading(true);
                          const monthStr = month.monthFormat;
                          const response = await api.deliveryAPI.getMonthlyTripsSummary(token, monthStr, 20, 0);
                          
                          if (response && response.status === 1 && response.data) {
                            setTripHistoryData(response.data);
                            const tripsWithNames = await fetchRestaurantNames(response.data.trips || []);
                            setTripsWithRestaurantNames(tripsWithNames);
                          } else {
                            showToast(response?.message || 'Failed to fetch trip history', 'error');
                            setTripHistoryData(null);
                            setTripsWithRestaurantNames([]);
                          }
                        } catch (error) {
                          showToast('Error fetching trip history', 'error');
                          showToast('Error loading trip history', 'error');
                          setTripHistoryData(null);
                          setTripsWithRestaurantNames([]);
                        } finally {
                          setIsLoading(false);
                        }
                      }
                    }}
                  >
                    <Text
                      style={[
                        styles.selectorItemText,
                        { color: theme.colors.onSurface },
                        isSelected && { color: COLORS.primary, fontWeight: FONTS.weight.semibold },
                      ]}
                    >
                      {month.label}
                    </Text>
                    {isSelected && (
                      <Ionicons name="checkmark" size={moderateScale(20)} color={COLORS.primary} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
      </View>
    </MainLayout>
  );
});

TripHistoryScreen.displayName = 'TripHistoryScreen';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: wp('4%'),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  tab: {
    flex: 1,
    paddingVertical: verticalScale(SPACING.sm),
    alignItems: 'center',
    position: 'relative',
  },
  tabActive: {
    // Active state styling
  },
  tabText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray600,
  },
  tabTextActive: {
    color: COLORS.green,
    fontWeight: FONTS.weight.semibold,
  },
  tabUnderline: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: COLORS.green,
  },
  scrollView: {
    flex: 1,
  },
  dateHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp('4%'),
    paddingTop: verticalScale(SPACING.sm),
    paddingBottom: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  dateHeader: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.gray900,
  },
  tripsListContainer: {
    paddingHorizontal: wp('4%'),   
  },
  tripCard: {
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: moderateScale(SPACING.sm),
    marginBottom: verticalScale(SPACING.sm),
    ...SHADOWS.sm,
  },
  tripCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tripCardLeft: {
    flex: 1,
  },
  restaurantName: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.gray900,
    marginBottom: verticalScale(SPACING.xs),
  },
  tripCardDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.xs),
  },
  tripDetailText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray600,
  },
  tripAmount: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray900,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(SPACING.xl * 2),
  },
  emptyText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    color: COLORS.gray600,
    marginTop: verticalScale(SPACING.md),
  },
  loadingContainer: {
    paddingVertical: verticalScale(SPACING.xl),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  selectorModal: {
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    maxHeight: hp('70%'),
    ...SHADOWS.lg,
  },
  selectorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: wp('4%'),
    paddingVertical: verticalScale(SPACING.md),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  selectorTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.gray900,
  },
  selectorContent: {
    maxHeight: hp('60%'),
  },
  selectorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp('4%'),
    paddingVertical: verticalScale(SPACING.md),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  selectorItemText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    color: COLORS.gray900,
    flex: 1,
  },
});

export default TripHistoryScreen;
