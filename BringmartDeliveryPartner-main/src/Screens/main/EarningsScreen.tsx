import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  RefreshControl,
  Platform,
  Image,
  ActivityIndicator,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { useToast, MainLayout } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme } from '../../Contexts/ThemeContext';
import { useOnlineStatus } from '../../Contexts/OnlineStatusContext';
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
  Transactions: undefined;
};

type EarningsNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Earnings'>;

const EarningsScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { isOnline, toggleOnlineStatus } = useOnlineStatus();
  const { user, token } = useAppSelector((state) => state.auth);

  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [activeTab, setActiveTab] = useState('earnings'); // This will be overridden by Footer component
  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    const pastDate = new Date(today);
    pastDate.setDate(today.getDate() - 6);
    pastDate.setHours(0, 0, 0, 0);
    return pastDate;
  });
  const [headerUserData, setHeaderUserData] = useState<any>(null);
  const [endDate, setEndDate] = useState(() => {
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    return today;
  });
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [earningsData, setEarningsData] = useState({
    today: 0,
    this_week: 0,
    this_month: 0,
    total_balance: 0
  });
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [transactionsMeta, setTransactionsMeta] = useState<any>(null);
  const [earningsChartData, setEarningsChartData] = useState<any[]>([]);
  const [earningsSummary, setEarningsSummary] = useState<any>(null);
  const [earningsChartFilter, setEarningsChartFilter] = useState<any>(null);
  const [isLoadingChart, setIsLoadingChart] = useState(false);
  
  // Refs to prevent multiple simultaneous API calls
  const isFetchingTransactionsRef = useRef(false);
  const isFetchingChartRef = useRef(false);
  const lastTransactionFetchParamsRef = useRef<{ start: string; end: string } | null>(null);
  const lastChartFetchParamsRef = useRef<{ start: string; end: string } | null>(null);
  const dateChangeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFetchingHeaderUserDataRef = useRef(false);
  const lastHeaderUserDataFetchRef = useRef<number>(0);

  const formatDateForApi = useCallback((date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, []);

  // Fetch user data for header
  const fetchHeaderUserData = useCallback(async () => {
    if (!user?.delivery_boy_id || !token) {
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
      // Suppress toast for 429 errors and rate limiting
      if (!error?.message?.includes('429') && !error?.message?.includes('Too many requests')) {
        // Silent fail for header data
      }
    } finally {
      isFetchingHeaderUserDataRef.current = false;
    }
  }, [user?.delivery_boy_id, token]);

  // Fetch total earnings data
  const fetchTotalEarnings = useCallback(async () => {
    if (!token) {
      return;
    }

    try {
      const response = await api.deliveryAPI.getTotalEarnings(token);

      if (response.status === 1 && response.message) {
        setEarningsData({
          today: response.message.today || 0,
          this_week: response.message.this_week || 0,
          this_month: response.message.this_month || 0,
          total_balance: response.message.total_balance || 0
        });
      }
    } catch (error) {
      console.error('Error fetching total earnings:', error);
    }
  }, [token]);

  // Fetch recent transactions
  const fetchRecentTransactions = useCallback(async (start: Date, end: Date) => {
    if (!token) {
      return;
    }

    // Prevent multiple simultaneous calls
    if (isFetchingTransactionsRef.current) {
      return;
    }

    const startStr = formatDateForApi(start);
    const endStr = formatDateForApi(end);
    
    // Check if we're fetching the same params
    if (lastTransactionFetchParamsRef.current?.start === startStr && lastTransactionFetchParamsRef.current?.end === endStr) {
     
      return;
    }

    isFetchingTransactionsRef.current = true;
    lastTransactionFetchParamsRef.current = { start: startStr, end: endStr };

    try {
      const response = await api.deliveryAPI.getTransactions(token, {
        limit: '10',
        offset: 0,
      });

      if (response.status === 1 && response.data) {
        const transactions = Array.isArray(response.data.transactions)
          ? response.data.transactions
          : [];

        const startBoundary = new Date(startStr);
        startBoundary.setHours(0, 0, 0, 0);
        const endBoundary = new Date(endStr);
        endBoundary.setHours(23, 59, 59, 999);

        const filteredTransactions = transactions.filter((transaction: any) => {
          if (!transaction?.transaction_date) {
            return true;
          }

          const transactionDate = new Date(transaction.transaction_date);
          if (Number.isNaN(transactionDate.getTime())) {
            return true;
          }

          return transactionDate >= startBoundary && transactionDate <= endBoundary;
        });

        setRecentTransactions(filteredTransactions);
        setTransactionsMeta(response.data.meta || null);
      } else {
        setRecentTransactions([]);
        setTransactionsMeta(null);
      }
    } catch (error: any) {
      console.error('Error fetching recent transactions:', error);
      // Don't show error for 429 (rate limit) - it's expected
      if (error?.message && !error.message.includes('429')) {
        console.error('Transaction fetch error:', error);
      }
      setRecentTransactions([]);
      setTransactionsMeta(null);
    } finally {
      isFetchingTransactionsRef.current = false;
    }
  }, [token, formatDateForApi]);

  const fetchEarningsChart = useCallback(async (start: Date, end: Date) => {
    if (!token) {
      return;
    }

    // Prevent multiple simultaneous calls
    if (isFetchingChartRef.current) {     
      return;
    }

    const startStr = formatDateForApi(start);
    const endStr = formatDateForApi(end);
    
    // Check if we're fetching the same params
    if (lastChartFetchParamsRef.current?.start === startStr && lastChartFetchParamsRef.current?.end === endStr) {
   
      return;
    }

    isFetchingChartRef.current = true;
    lastChartFetchParamsRef.current = { start: startStr, end: endStr };
    setIsLoadingChart(true);
    
    try {
      const response = await api.deliveryAPI.getEarningsChart(
        token,
        startStr,
        endStr
      );

      if (response.status === 1 && response.data) {
        const chartEntries = Array.isArray(response.data.chart) ? response.data.chart : [];
        setEarningsChartData(chartEntries);
        setEarningsChartFilter(response.data.filter || null);

        if (response.data.summary) {
          const summary = response.data.summary;
          setEarningsSummary(summary);
          setEarningsData({
            today: summary.today || 0,
            this_week: summary.this_week || 0,
            this_month: summary.this_month || 0,
            total_balance: summary.total_balance ?? summary.total_earning ?? 0,
          });
        }
      } else {
        setEarningsChartData([]);
        setEarningsChartFilter(null);
        setEarningsSummary(null);
      }
    } catch (error: any) {
      console.error('Error fetching earnings chart:', error);
      // Don't show error for 429 (rate limit) - it's expected
      if (error?.message && !error.message.includes('429')) {
        showToast('Failed to load earnings chart', 'error');
      }
      setEarningsChartData([]);
      setEarningsChartFilter(null);
      setEarningsSummary(null);
    } finally {
      setIsLoadingChart(false);
      isFetchingChartRef.current = false;
    }
  }, [token, formatDateForApi, showToast]);

  // Fetch data when component mounts (only once)
  useEffect(() => {
    if (token && user?.delivery_boy_id) {
      fetchHeaderUserData();
      fetchTotalEarnings();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, user?.delivery_boy_id]);

  // Fetch transactions and chart when date range changes or on mount (with debounce)
  useEffect(() => {
    if (!token) {
      return;
    }

    // Clear any pending timeout
    if (dateChangeTimeoutRef.current) {
      clearTimeout(dateChangeTimeoutRef.current);
    }

    // Debounce API calls by 500ms to prevent rapid calls
    dateChangeTimeoutRef.current = setTimeout(() => {
      // Reset fetch params when dates change to allow new fetch
      lastTransactionFetchParamsRef.current = null;
      lastChartFetchParamsRef.current = null;
      fetchRecentTransactions(startDate, endDate);
      fetchEarningsChart(startDate, endDate);
    }, 500);

    // Cleanup timeout on unmount or when dependencies change
    return () => {
      if (dateChangeTimeoutRef.current) {
        clearTimeout(dateChangeTimeoutRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDate, endDate, token]);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      fetchHeaderUserData(),
      fetchTotalEarnings(),
      fetchRecentTransactions(startDate, endDate),
      fetchEarningsChart(startDate, endDate),
    ]);
    setRefreshing(false);
  }, [fetchHeaderUserData, fetchTotalEarnings, fetchRecentTransactions, fetchEarningsChart, startDate, endDate]);

  const handleTabPress = useCallback((tab: string) => {
    switch (tab) {
      case 'home':
        navigation.navigate('Dashboard');
        break;
      case 'earnings':
        // Already on earnings
        break;
      case 'orders':
        navigation.navigate('Orders');
        break;
      case 'tripHistory':
        navigation.navigate('TripHistory');
        break;
      case 'profile':
        navigation.navigate('Profile');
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

  const handlePeriodChange = useCallback((period: string) => {
    setSelectedPeriod(period);
  }, []);

  const handleViewAllTransactions = useCallback(() => {
    navigation.navigate('Transactions');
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



  const handleStartDateChange = useCallback((event: any, selectedDate?: Date) => {
    setShowStartDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      const normalizedStart = new Date(selectedDate);
      normalizedStart.setHours(0, 0, 0, 0);

      if (normalizedStart > endDate) {
        showToast('Start date cannot be after end date', 'warning');
        return;
      }

      const maxAllowedDate = new Date(normalizedStart);
      maxAllowedDate.setDate(maxAllowedDate.getDate() + 6);
      maxAllowedDate.setHours(23, 59, 59, 999);

      if (endDate > maxAllowedDate) {
        showToast('Please select a range of 7 days or less', 'warning');
        return;
      }

      setStartDate(normalizedStart);
    }
  }, [endDate, showToast]);

  const handleEndDateChange = useCallback((event: any, selectedDate?: Date) => {
    setShowEndDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      const normalizedEnd = new Date(selectedDate);
      normalizedEnd.setHours(23, 59, 59, 999);

      if (normalizedEnd < startDate) {
        showToast('End date cannot be before start date', 'warning');
        return;
      }

      const minAllowedDate = new Date(normalizedEnd);
      minAllowedDate.setDate(minAllowedDate.getDate() - 6);
      minAllowedDate.setHours(0, 0, 0, 0);

      if (startDate < minAllowedDate) {
        showToast('Please select a range of 7 days or less', 'warning');
        return;
      }

      setEndDate(normalizedEnd);
    }
  }, [startDate, showToast]);

  const formatDate = useCallback((date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }, []);

  const getTransactionIcon = (transaction: any) => {
    const message = (transaction?.message || '').toLowerCase();
    const type = (transaction?.transaction_type || transaction?.type || '').toLowerCase();

    if (message.includes('bonus')) {
      return 'gift-outline';
    }

    if (message.includes('penalty')) {
      return 'warning-outline';
    }

    if (type === 'credit') {
      return 'arrow-down-circle';
    }

    if (type === 'debit') {
      return 'arrow-up-circle';
    }

    if (message.includes('cash') || message.includes('payment')) {
      return 'cash-outline';
    }

    return 'cash-outline';
  };

  const getTransactionColor = (transaction: any) => {
    const amountValue = Number(transaction?.amount || 0);

    if (amountValue > 0) {
      return COLORS.green;
    }

    if (amountValue < 0) {
      return COLORS.red500;
    }

    return COLORS.gray500;
  };

  const formatTransactionAmount = (amount: any) => {
    const value = Number(amount);

    if (Number.isNaN(value)) {
      return '₹0';
    }

    const sign = value > 0 ? '+' : value < 0 ? '-' : '';
    return `${sign}₹${Math.abs(value).toLocaleString()}`;
  };

  const formatTransactionMessage = useCallback((transaction: any) => {
    const rawMessage =
      transaction?.message ||
      transaction?.transaction_category ||
      transaction?.transaction_type ||
      'Transaction';

    return rawMessage.replace(/\s*-\s*/g, '\n').trim();
  }, []);

  const formatTransactionDate = useCallback((dateString?: string | null) => {
    if (!dateString) {
      return '';
    }

    const parsedDate = new Date(dateString);
    if (Number.isNaN(parsedDate.getTime())) {
      return '';
    }

    return parsedDate.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }, []);

  const formatCurrency = useCallback((amount?: number | null) => {
    const value = Number(amount ?? 0);

    if (Number.isNaN(value)) {
      return '₹0.00';
    }

    return `₹${value.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }, []);

  const chartEntries = useMemo(() => earningsChartData, [earningsChartData]);

  const maxChartValue = useMemo(() => {
    if (!chartEntries.length) {
      return 0;
    }

    return chartEntries.reduce((max, entry) => {
      const earningValue = Number(entry?.earning ?? entry?.net ?? 0);
      return earningValue > max ? earningValue : max;
    }, 0);
  }, [chartEntries]);

  const totalChartOrders = useMemo(
    () => chartEntries.reduce((sum, entry) => sum + Number(entry?.orders ?? 0), 0),
    [chartEntries],
  );

  const chartSummaryMetrics = useMemo(() => {
    if (!earningsSummary) {
      return [];
    }

    return [
      {
        key: 'totalCredit',
        label: 'Total Credit',
        value: formatCurrency(earningsSummary.total_credit),
      },
      {
        key: 'totalDebit',
        label: 'Total Debit',
        value: formatCurrency(earningsSummary.total_debit),
      },
      {
        key: 'netEarning',
        label: 'Net Earning',
        value: formatCurrency(earningsSummary.total_earning),
      },
      {
        key: 'orders',
        label: 'Total Orders',
        value: totalChartOrders.toLocaleString(),
      },
    ];
  }, [earningsSummary, totalChartOrders, formatCurrency]);

  return (
    <MainLayout
      activeTab="earnings"
      onTabPress={handleTabPress}
      stats={{ totalEarnings: earningsData.total_balance, totalOrders: 0, pendingOrders: 0 }}
      user={headerUserData || user}
      hideHeader={true}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[{ paddingBottom: verticalScale(20) }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
          }
        >
        {/* Earnings Overview */}
        <View style={styles.overviewSection}>
          <Image
            source={isDark ? require('../../../assets/images/waves/wave-dark-top.png') : require('../../../assets/images/waves/wave-top.png')}
            style={styles.waveBackground}
            resizeMode="cover"
          />
          <View style={styles.overviewSectionContent}>
            <View style={[styles.overviewCard, { backgroundColor: theme.colors.surface }]}>
              <Text style={[styles.overviewTitle, { color: theme.colors.onSurface }]}>Total Balance</Text>
              <Text style={[styles.overviewAmount, { color: theme.colors.onSurface }]}>{formatCurrency(earningsData.total_balance)}</Text>
              <View style={styles.overviewStats}>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: theme.colors.onSurface }]}>{formatCurrency(earningsData.today)}</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>Today</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: theme.colors.onSurface }]}>{formatCurrency(earningsData.this_week)}</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>This Week</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: theme.colors.onSurface }]}>{formatCurrency(earningsData.this_month)}</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>This Month</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Date Range Selector */}
        <View style={[styles.dateRangeSection, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.dateRangeTitle, { color: theme.colors.onSurface }]}>Filter by Date Range</Text>
          <View style={[styles.dateRangeContainer, { backgroundColor: theme.colors.surface }]}>
            <TouchableOpacity
              style={[styles.dateButton, { backgroundColor: theme.colors.surfaceVariant }]}
              onPress={() => setShowStartDatePicker(true)}
            >
              <Ionicons name="calendar-outline" size={moderateScale(16)} color={COLORS.primary} />
              <Text style={[styles.dateButtonText, { color: theme.colors.onSurface }]}>{formatDate(startDate)}</Text>
            </TouchableOpacity>

            <View style={styles.dateSeparator}>
              <Text style={[styles.dateSeparatorText, { color: theme.colors.onSurfaceVariant }]}>to</Text>
            </View>

            <TouchableOpacity
              style={[styles.dateButton, { backgroundColor: theme.colors.surfaceVariant }]}
              onPress={() => setShowEndDatePicker(true)}
            >
              <Ionicons name="calendar-outline" size={moderateScale(16)} color={COLORS.primary} />
              <Text style={[styles.dateButtonText, { color: theme.colors.onSurface }]}>{formatDate(endDate)}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Earnings Chart */}
        <View style={[styles.chartSection, { backgroundColor: theme.colors.surface }]}>
          <View style={[styles.chartCard, { backgroundColor: isDark ? theme.colors.surfaceVariant : COLORS.white }]}>
            <Text style={[styles.chartTitle, { color: theme.colors.onSurface }]}>Earnings Chart ({formatDate(startDate)} - {formatDate(endDate)})</Text>
            {earningsChartFilter && (
              <Text style={[styles.chartSubtitle, { color: theme.colors.onSurfaceVariant }]}>
                Showing last {earningsChartFilter.days} days • {earningsChartFilter.start_date} to {earningsChartFilter.end_date}
              </Text>
            )}
            <View style={[styles.chartContainer, { backgroundColor: isDark ? theme.colors.surfaceVariant : COLORS.white }]}>
              {isLoadingChart ? (
                <View style={styles.chartState}>
                  <ActivityIndicator size="small" color={COLORS.primary} />
                  <Text style={[styles.chartStateText, { color: theme.colors.onSurfaceVariant }]}>Loading chart...</Text>
                </View>
              ) : chartEntries.length === 0 ? (
                <View style={styles.chartState}>
                  <Text style={[styles.chartStateText, { color: theme.colors.onSurfaceVariant }]}>No earnings data for the selected range</Text>
                </View>
              ) : (
                <View style={styles.chartBarsContainer}>
                  {chartEntries.map((item, index) => {
                    const earningValue = Number(item?.earning ?? item?.net ?? 0);
                    const barHeight = maxChartValue > 0 ? (earningValue / maxChartValue) * verticalScale(100) : 0;

                    return (
                      <View key={item?.date || index} style={styles.chartBar}>
                        <View
                          style={[
                            styles.chartBarFill,
                            {
                              height: Math.max(barHeight, verticalScale(4)),
                              backgroundColor: COLORS.primary,
                            },
                          ]}
                        />
                        <Text style={[styles.chartBarLabel, { color: theme.colors.onSurface }]}>{item?.label || '-'}</Text>
                        <Text style={[styles.chartBarValue, { color: theme.colors.onSurfaceVariant }]}>{formatCurrency(earningValue)}</Text>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
            {chartSummaryMetrics.length > 0 && (
              <View style={styles.chartSummaryGrid}>
                {chartSummaryMetrics.map((metric) => (
                  <View key={metric.key} style={[styles.chartSummaryCard, { backgroundColor: theme.colors.surfaceVariant }]}>
                    <Text style={[styles.chartSummaryLabel, { color: theme.colors.onSurfaceVariant }]}>{metric.label}</Text>
                    <Text style={[styles.chartSummaryValue, { color: theme.colors.onSurface }]}>{metric.value}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={[styles.transactionsSection, { backgroundColor: theme.colors.surface}]}>
          <View style={[styles.transactionsCard, { backgroundColor: isDark ? theme.colors.surface : COLORS.white }]}>
            <View style={styles.transactionsHeader}>
              <Text style={[styles.transactionsTitle, { color: theme.colors.onSurface }]}>Recent Transactions</Text>
              <TouchableOpacity onPress={handleViewAllTransactions}>
                <Text style={[styles.viewAllText, { color: theme.colors.onSurface }]}>View All</Text>
              </TouchableOpacity>
            </View>
            {transactionsMeta?.total !== undefined && (
              <Text style={[styles.transactionCountText, { color: theme.colors.onSurfaceVariant }]}>
                Showing {recentTransactions.length} of {transactionsMeta.total}
              </Text>
            )}
            <View style={styles.transactionsList}>
              {recentTransactions.length === 0 ? (
                <View style={styles.emptyTransactions}>
                  <Image source={require('../../../assets/images/empty/transaction.webp')} style={styles.emptyImage} />
                  <Text style={[styles.emptyText, { color: isDark ? COLORS.white : COLORS.gray500 }]}>
                    No transactions found for the selected range
                  </Text>
                </View>
              ) : (
                recentTransactions.map((transaction, index) => (
                  <View
                    key={transaction.id || index}
                    style={[
                      styles.transactionItem,
                      index === recentTransactions.length - 1 && styles.lastTransactionItem
                    ]}
                  >
                    <View style={styles.transactionLeft}>
                      <View
                        style={[
                          styles.transactionIcon,
                          { backgroundColor: getTransactionColor(transaction) + '20' },
                        ]}
                      >
                        <Ionicons
                          name={getTransactionIcon(transaction)}
                          size={moderateScale(20)}
                          color={getTransactionColor(transaction)}
                        />
                      </View>
                      <View style={styles.transactionDetails}>
                        <Text style={[styles.transactionType, { color: theme.colors.onSurface }]}>
                          {formatTransactionMessage(transaction)}
                        </Text>
                        <Text style={[styles.transactionTime, { color: theme.colors.onSurfaceVariant }]}>
                          {formatTransactionDate(transaction.transaction_date) || transaction.created_at || transaction.date || ''}
                        </Text>
                      </View>
                    </View>
                    <Text
                      style={[
                        styles.transactionAmount,
                        { color: getTransactionColor(transaction) },
                      ]}
                    >
                      {formatTransactionAmount(transaction.amount)}
                    </Text>
                  </View>
                ))
              )}
            </View>
          </View>
        </View>
        </ScrollView>

        {/* Date Pickers */}
      {showStartDatePicker && (
        <DateTimePicker
          value={startDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleStartDateChange}
          maximumDate={endDate}
          minimumDate={new Date(endDate.getTime() - 6 * 24 * 60 * 60 * 1000)}
          accentColor={COLORS.primary}
          themeVariant="light"
        />
      )}

      {showEndDatePicker && (
        <DateTimePicker
          value={endDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleEndDateChange}
          maximumDate={new Date(Math.min(Date.now(), startDate.getTime() + 6 * 24 * 60 * 60 * 1000))}
          minimumDate={startDate}
          accentColor={COLORS.primary}
          themeVariant="light"
        />
        )}
      </View>
    </MainLayout>
  );
});

EarningsScreen.displayName = 'EarningsScreen';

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
    paddingVertical: verticalScale(SPACING.lg),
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
  overviewSectionContent: {
    paddingHorizontal: wp('4%'),
  },
  overviewCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: moderateScale(SPACING.sm),
    paddingHorizontal: moderateScale(SPACING.lg),
    alignItems: 'center',
    ...SHADOWS.md,
  },
  overviewTitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray600,
    marginBottom: verticalScale(SPACING.sm),
  },
  overviewAmount: {
    fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
    fontWeight: FONTS.weight.bold,
    color: COLORS.gray900,
    marginBottom: verticalScale(SPACING.lg),
  },
  overviewStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.bold,
    color: COLORS.gray900,
    marginBottom: verticalScale(SPACING.xs),
  },
  statLabel: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray500,
  },
  dateRangeSection: {
    backgroundColor: COLORS.white,
    paddingHorizontal: wp('4%'),
  },
  dateRangeTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray900,
    marginBottom: verticalScale(SPACING.sm),
  },
  dateRangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray50,
    borderRadius: BORDER_RADIUS.md,
    // padding: moderateScale(SPACING.sm),
  },
  dateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.sm,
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
  chartSection: {
    paddingHorizontal: wp('0%'),
    paddingVertical: verticalScale(SPACING.sm),
  },
  chartCard: {
    backgroundColor: COLORS.white,
    padding: moderateScale(SPACING.md),
    borderRadius: BORDER_RADIUS.lg,
    ...SHADOWS.sm,
  },
  chartTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray900,
    marginBottom: verticalScale(SPACING.xs),
    textAlign: 'center',
  },
  chartSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    marginTop: verticalScale(SPACING.xs),
    textAlign: 'center',
  },
  chartContainer: {
    marginTop: verticalScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: moderateScale(SPACING.sm),
    paddingVertical: verticalScale(SPACING.sm),
  },
  chartState: {
    height: verticalScale(140),
    alignItems: 'center',
    justifyContent: 'center',
    gap: verticalScale(SPACING.sm),
  },
  chartStateText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    textAlign: 'center',
  },
  chartBarsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: verticalScale(140),
  },
  chartBar: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: scale(SPACING.xs),
  },
  chartBarFill: {
    width: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: verticalScale(SPACING.xs),
    minHeight: verticalScale(4),
  },
  chartBarLabel: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray500,
    marginBottom: verticalScale(SPACING.xs),
  },
  chartBarValue: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray700,
    marginTop: verticalScale(2),
  },
  chartSummaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: scale(SPACING.sm),
    marginTop: verticalScale(SPACING.lg),
  },
  chartSummaryCard: {
    flexBasis: '48%',
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: verticalScale(SPACING.sm),
    paddingHorizontal: moderateScale(SPACING.sm),
  },
  chartSummaryLabel: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    marginBottom: verticalScale(2),
  },
  chartSummaryValue: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.bold,
  },
  transactionsSection: {
    paddingHorizontal: wp('0%'),    
    paddingBottom: verticalScale(SPACING['3xl']),
  },
  transactionsCard: {
    backgroundColor: COLORS.white,    
    paddingHorizontal: moderateScale(SPACING.md),
    ...SHADOWS.sm,
  },
  transactionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  transactionsTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray900,
  },
  viewAllText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.primary,
    fontWeight: FONTS.weight.medium,
  },
  transactionsList: {
    // Remove background and border radius since it's now inside the card
  },
  transactionCountText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    marginBottom: verticalScale(SPACING.xs),
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(SPACING.xs),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  lastTransactionItem: {
    borderBottomWidth: 0,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(SPACING.md),
  },
  transactionDetails: {
    flex: 1,    
    justifyContent: 'center',
  },
  transactionType: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray900,
    marginBottom: verticalScale(SPACING.xs),
    lineHeight: moderateScale(TYPOGRAPHY.bodySmall.fontSize) * 1.4,
  },
  transactionTime: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray500,
  },
  transactionAmount: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.bold,
    alignSelf: 'center',
  },
  emptyTransactions: {
    paddingVertical: verticalScale(SPACING.xl),
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyImage: {
    width: wp('100%'),
    height: hp('20%'),
    resizeMode: 'contain',
  },
  emptyText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),    
    textAlign: 'center',
    marginTop: verticalScale(SPACING.md),
  },
});

export default EarningsScreen;
