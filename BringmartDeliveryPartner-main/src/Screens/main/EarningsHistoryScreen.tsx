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
import { useToast, CommonHeader, ContentLoader } from '../../Components';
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
  EarningsHistory: {
    initialDate?: string; // Date in YYYY-MM-DD format
  };
  Orders: undefined;
  Profile: undefined;
  Settings: undefined;
};

type EarningsHistoryNavigationProp = NativeStackNavigationProp<RootStackParamList, 'EarningsHistory'>;
type EarningsHistoryRouteProp = RouteProp<RootStackParamList, 'EarningsHistory'>;

interface EarningsHistoryItem {
  date: string;
  date_label: string;
  day: string;
  earning: number;
  credit: number;
  debit: number;
  orders: number;
  trips: number;
  working_hours: string;
  working_hours_minutes: number;
  first_order_completed_at: string | null;
  last_order_completed_at: string | null;
  order_details: any[];
}

interface EarningsHistoryData {
  period_type: 'date' | 'weekly' | 'monthly';
  period_label: string;
  start_date: string;
  end_date: string;
  total_earning: number;
  total_credit: number;
  total_debit: number;
  total_orders: number;
  total_trips: number;
  total_working_hours: string;
  items: EarningsHistoryItem[];
}

const EarningsHistoryScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const route = useRoute<EarningsHistoryRouteProp>();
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
  const [earningsHistoryData, setEarningsHistoryData] = useState<EarningsHistoryData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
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

  // Fetch earnings history data
  const fetchEarningsHistory = useCallback(async (date: Date, period: 'daily' | 'weekly' | 'monthly' = selectedPeriod) => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      let payload: any;

      if (period === 'daily') {
        const dateString = formatDateForApi(date);
        payload = {
          date: dateString
        };
      } else if (period === 'weekly') {
        const { startDate, endDate } = getWeekDates(date);
        payload = {
          period: 'weekly',
          start_date: startDate,
          end_date: endDate
        };
      } else if (period === 'monthly') {
        const monthString = getMonthFormat(date);
        payload = {
          period: 'monthly',
          month: monthString
        };
      }

      const response = await api.deliveryAPI.getEarningsHistory(token, payload);

      if (response && response.status === 1 && response.data) {
        setEarningsHistoryData(response.data);
      } else {
        showToast(response?.message || 'Failed to fetch earnings history', 'error');
        setEarningsHistoryData(null);
      }
    } catch (error) {
      showToast('Error fetching earnings history', 'error');
      setEarningsHistoryData(null);
    } finally {
      setIsLoading(false);
    }
  }, [token, formatDateForApi, getWeekDates, getMonthFormat, showToast, selectedPeriod]);

  // Fetch data when component mounts or date changes
  useEffect(() => {
    if (token && !hasInitialDataLoaded.current) {
      hasInitialDataLoaded.current = true;
      // Use the initial date from route params if available
      const initialDate = getInitialDate();
      setSelectedDate(initialDate);
      
      // Set default date based on period
      if (selectedPeriod === 'weekly') {
        const dateToUse = route.params?.initialDate ? initialDate : new Date();
        const weekStart = new Date(dateToUse);
        weekStart.setDate(dateToUse.getDate() - dateToUse.getDay());
        weekStart.setHours(0, 0, 0, 0);
        setSelectedDate(weekStart);
        fetchEarningsHistory(weekStart, 'weekly');
      } else if (selectedPeriod === 'monthly') {
        const dateToUse = route.params?.initialDate ? initialDate : new Date();
        const monthStart = new Date(dateToUse.getFullYear(), dateToUse.getMonth(), 1);
        setSelectedDate(monthStart);
        fetchEarningsHistory(monthStart, 'monthly');
      } else {
        fetchEarningsHistory(initialDate, selectedPeriod);
      }
    }
  }, [token, fetchEarningsHistory, selectedPeriod, getInitialDate, route.params?.initialDate]);

  // Handle date change
  const handleDateChange = useCallback((event: any, date?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (date) {
      setSelectedDate(date);
      fetchEarningsHistory(date, selectedPeriod);
    }
  }, [fetchEarningsHistory, selectedPeriod]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchEarningsHistory(selectedDate, selectedPeriod);
    setRefreshing(false);
  }, [selectedDate, selectedPeriod, fetchEarningsHistory]);

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const formatCurrency = useCallback((amount: number) => {
    return `₹${amount.toFixed(2)}`;
  }, []);

  return (
    <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

      {/* Header */}
      <CommonHeader
        title="Earnings History"
        onBackPress={handleBackPress}
        showBackButton={true}
      />

      {/* Tabs */}
      <View style={[styles.tabsContainer, { backgroundColor: theme.colors.surface }]}>
        <TouchableOpacity
          style={styles.tab}
          onPress={() => {
            setSelectedPeriod('daily');
            fetchEarningsHistory(selectedDate, 'daily');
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
            const today = new Date();
            const currentWeekStart = new Date(today);
            currentWeekStart.setDate(today.getDate() - today.getDay());
            currentWeekStart.setHours(0, 0, 0, 0);
            setSelectedDate(currentWeekStart);
            setSelectedPeriod('weekly');
            fetchEarningsHistory(currentWeekStart, 'weekly');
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
            const today = new Date();
            const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
            setSelectedDate(currentMonth);
            setSelectedPeriod('monthly');
            fetchEarningsHistory(currentMonth, 'monthly');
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
        contentContainerStyle={[{ paddingBottom: bottom + verticalScale(20) }]}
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
            {earningsHistoryData?.period_label || 
              (selectedPeriod === 'daily' 
                ? formatDateHeader(formatDateForApi(selectedDate))
                : selectedPeriod === 'weekly'
                ? (() => {
                    const { startDate, endDate } = getWeekDates(selectedDate);
                    return formatWeekRange(new Date(startDate), new Date(endDate));
                  })()
                : (() => {
                    const monthDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
                    return monthDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
                  })()
              )
            }
          </Text>
          <Ionicons name="calendar-outline" size={moderateScale(18)} color={COLORS.gray600} />
        </TouchableOpacity>

        {/* Loading State */}
        {isLoading && !earningsHistoryData && (
          <View style={styles.loadingContainer}>
            <ContentLoader type="list" count={3} />
          </View>
        )}

        {/* Earnings Summary Card */}
        {!isLoading && earningsHistoryData && (
          <View style={[styles.earningsCard, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.earningsHeader}>
              <Text style={[styles.earningsTitle, { color: theme.colors.onSurface }]}>Earnings Summary</Text>
            </View>
            <View style={styles.earningsGrid}>
              <View style={[styles.earningsItem, { backgroundColor: `${COLORS.green}08` }]}>
                <View style={[styles.earningsIcon, { backgroundColor: `${COLORS.green}15` }]}>
                  <Ionicons name="cash" size={moderateScale(22)} color={COLORS.green} />
                </View>
                <Text style={[styles.earningsValue, { color: theme.colors.onSurface }]}>
                  {formatCurrency(earningsHistoryData.total_earning || 0)}
                </Text>
                <Text style={[styles.earningsLabel, { color: theme.colors.onSurfaceVariant }]}>Total Earnings</Text>
              </View>
              <View style={[styles.earningsItem, { backgroundColor: `${COLORS.blue}08` }]}>
                <View style={[styles.earningsIcon, { backgroundColor: `${COLORS.blue}15` }]}>
                  <Ionicons name="cube" size={moderateScale(22)} color={COLORS.blue} />
                </View>
                <Text style={[styles.earningsValue, { color: theme.colors.onSurface }]}>
                  {earningsHistoryData.total_orders || 0}
                </Text>
                <Text style={[styles.earningsLabel, { color: theme.colors.onSurfaceVariant }]}>Orders</Text>
              </View>
              <View style={[styles.earningsItem, { backgroundColor: `${COLORS.orange}08` }]}>
                <View style={[styles.earningsIcon, { backgroundColor: `${COLORS.orange}15` }]}>
                  <Ionicons name="time" size={moderateScale(22)} color={COLORS.orange} />
                </View>
                <Text style={[styles.earningsValue, { color: theme.colors.onSurface }]}>
                  {earningsHistoryData.total_working_hours || '0 min'}
                </Text>
                <Text style={[styles.earningsLabel, { color: theme.colors.onSurfaceVariant }]}>Working Hours</Text>
              </View>
              <View style={[styles.earningsItem, { backgroundColor: `${COLORS.purple}08`}]}>
                <View style={[styles.earningsIcon, { backgroundColor: `${COLORS.purple}15` }]}>
                  <Ionicons name="navigate" size={moderateScale(22)} color={COLORS.purple} />
                </View>
                <Text style={[styles.earningsValue, { color: theme.colors.onSurface }]}>
                  {earningsHistoryData.total_trips || 0}
                </Text>
                <Text style={[styles.earningsLabel, { color: theme.colors.onSurfaceVariant }]}>Trips</Text>
              </View>
            </View>
            <View style={styles.additionalInfo}>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Credit:</Text>
                <Text style={[styles.infoValue, { color: COLORS.green }]}>
                  {formatCurrency(earningsHistoryData.total_credit || 0)}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Debit:</Text>
                <Text style={[styles.infoValue, { color: COLORS.red500 }]}>
                  {formatCurrency(earningsHistoryData.total_debit || 0)}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Earnings Items List */}
        {!isLoading && earningsHistoryData && earningsHistoryData.items && earningsHistoryData.items.length > 0 && (
          <View style={styles.itemsListContainer}>
            {earningsHistoryData.items.map((item, index) => (
              <View key={index} style={[styles.earningsItemCard, { backgroundColor: theme.colors.surface }]}>
                <View style={styles.itemHeader}>
                  <View>
                    <Text style={[styles.itemDate, { color: theme.colors.onSurface }]}>{item.date_label}</Text>
                    <Text style={[styles.itemDay, { color: theme.colors.onSurfaceVariant }]}>{item.day}</Text>
                  </View>
                  <Text style={[styles.itemEarning, { color: COLORS.green }]}>
                    {formatCurrency(item.earning)}
                  </Text>
                </View>
                <View style={styles.itemStats}>
                  <View style={styles.itemStat}>
                    <Ionicons name="cube" size={moderateScale(16)} color={COLORS.blue} />
                    <Text style={[styles.itemStatText, { color: theme.colors.onSurfaceVariant }]}>
                      {item.orders} Orders
                    </Text>
                  </View>
                  <View style={styles.itemStat}>
                    <Ionicons name="navigate" size={moderateScale(16)} color={COLORS.purple} />
                    <Text style={[styles.itemStatText, { color: theme.colors.onSurfaceVariant }]}>
                      {item.trips} Trips
                    </Text>
                  </View>
                  <View style={styles.itemStat}>
                    <Ionicons name="time" size={moderateScale(16)} color={COLORS.orange} />
                    <Text style={[styles.itemStatText, { color: theme.colors.onSurfaceVariant }]}>
                      {item.working_hours}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Empty State */}
        {!isLoading && !earningsHistoryData && (
          <View style={styles.emptyContainer}>
            <Ionicons name="wallet-outline" size={moderateScale(48)} color={COLORS.gray400} />
            <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
              No earnings data found for this period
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
                      if (token) {
                        try {
                          setIsLoading(true);
                          const startDateStr = formatDateForApi(week.startDate);
                          const endDateStr = formatDateForApi(week.endDate);
                          const payload = {
                            period: 'weekly',
                            start_date: startDateStr,
                            end_date: endDateStr
                          };
                          const response = await api.deliveryAPI.getEarningsHistory(token, payload);
                          
                          if (response && response.status === 1 && response.data) {
                            setEarningsHistoryData(response.data);
                          } else {
                            showToast(response?.message || 'Failed to fetch earnings history', 'error');
                            setEarningsHistoryData(null);
                          }
                        } catch (error) {
                          showToast('Error fetching earnings history', 'error');
                          setEarningsHistoryData(null);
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
                      if (token) {
                        try {
                          setIsLoading(true);
                          const payload = {
                            period: 'monthly',
                            month: month.monthFormat
                          };
                          const response = await api.deliveryAPI.getEarningsHistory(token, payload);
                          
                          if (response && response.status === 1 && response.data) {
                            setEarningsHistoryData(response.data);
                          } else {
                            showToast(response?.message || 'Failed to fetch earnings history', 'error');
                            setEarningsHistoryData(null);
                          }
                        } catch (error) {
                          showToast('Error fetching earnings history', 'error');
                          setEarningsHistoryData(null);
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
  );
});

EarningsHistoryScreen.displayName = 'EarningsHistoryScreen';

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
  earningsCard: {
    marginHorizontal: wp('4%'),
    marginTop: verticalScale(SPACING.md),
    borderRadius: BORDER_RADIUS.xl,
    padding: moderateScale(SPACING.lg),
    ...SHADOWS.sm,
  },
  earningsHeader: {
    marginBottom: verticalScale(SPACING.md),
  },
  earningsTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.gray900,
  },
  earningsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: verticalScale(SPACING.md),
  },
  earningsItem: {
    width: '48%',
    borderRadius: BORDER_RADIUS.lg,
    padding: moderateScale(SPACING.md),
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  earningsIcon: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(22),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  earningsValue: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.gray900,
    marginBottom: verticalScale(SPACING.xs),
  },
  earningsLabel: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray500,
    textAlign: 'center',
  },
  additionalInfo: {
    marginTop: verticalScale(SPACING.md),
    paddingTop: verticalScale(SPACING.md),
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  infoLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray600,
  },
  infoValue: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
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
  itemsListContainer: {
    paddingHorizontal: wp('4%'),
    marginTop: verticalScale(SPACING.md),
  },
  earningsItemCard: {
    borderRadius: BORDER_RADIUS.lg,
    padding: moderateScale(SPACING.md),
    marginBottom: verticalScale(SPACING.sm),
    ...SHADOWS.sm,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: verticalScale(SPACING.sm),
  },
  itemDate: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.gray900,
  },
  itemDay: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray600,
    marginTop: verticalScale(SPACING.xs / 2),
  },
  itemEarning: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.bold,
    color: COLORS.green,
  },
  itemStats: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: moderateScale(SPACING.md),
  },
  itemStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(SPACING.xs),
  },
  itemStatText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray600,
  },
});

export default EarningsHistoryScreen;

