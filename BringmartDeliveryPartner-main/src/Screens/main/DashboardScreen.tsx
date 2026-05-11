import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Platform,
  PermissionsAndroid,
  Animated,
  PanResponder,
  Image,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { BlurView } from '@react-native-community/blur';
import { APP_CONFIG } from '../../Config/config';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { useToast, MainLayout } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import ProtectedRoute from '../../Components/Auth/ProtectedRoute';
import { useAppSelector } from '../../store/hooks';
import api from '../../Api/api';
import Geolocation from 'react-native-geolocation-service';
import AsyncStorage from '@react-native-async-storage/async-storage';
import StorageUtilityService from '../../Services/StorageUtilityService';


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
};

type DashboardNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Dashboard'>;

const DashboardScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { user, token } = useAppSelector((state) => state.auth) as { user: any; token: string | null };

  const [headerUserData, setHeaderUserData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'home' | 'earnings' | 'orders' | 'gigs' | 'profile' | 'settings'>('home');

  // Map-related states
  const [mapZoom, setMapZoom] = useState(13);
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const webViewRef = useRef<WebView | null>(null);

  // Promotional slider states
  const [currentPromoSlide, setCurrentPromoSlide] = useState(0);
  const promoSliderRef = useRef<ScrollView>(null);
  const promoSlideInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  // Location loading states
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const locationLoaderRotation = useRef(new Animated.Value(0)).current;

  // Bottom modal states
  const bottomModalAnim = useRef(new Animated.Value(0)).current;
  const [isBottomModalExpanded, setIsBottomModalExpanded] = useState(false);

  // Upcoming gigs state
  const [upcomingGigs, setUpcomingGigs] = useState<any[]>([]);
  const [isLoadingGigs, setIsLoadingGigs] = useState(false);
  const [bookedGigsCount, setBookedGigsCount] = useState(0);

  // Return requests state (polled in Dashboard only)
  const [returnRequests, setReturnRequests] = useState<any[]>([]);
  const [isLoadingReturnRequests, setIsLoadingReturnRequests] = useState(false);
  const returnRequestsIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [dashboardData, setDashboardData] = useState({
    order_count: 0,
    balance: '0.00'
  });
  const [todaysDashboardStats, setTodaysDashboardStats] = useState({
    order_count: 0,
    balance: '0.00',
    today_cancelled_orders: 0
  });
  const [isLoadingTodaysStats, setIsLoadingTodaysStats] = useState(false);
  const [cancelledOrdersData, setCancelledOrdersData] = useState({
    total_cancelled_orders: 0,
  });
  const [isLoadingCancelledOrders, setIsLoadingCancelledOrders] = useState(false);
  const [cancelledOrders, setCancelledOrders] = useState([]);
  const [showCancelledOrdersModal, setShowCancelledOrdersModal] = useState(false);
  const [totalTripsData, setTotalTripsData] = useState({
    total_trips: 0,
  });
  const [isLoadingTotalTrips, setIsLoadingTotalTrips] = useState(false);

  const [isLoadingDashboard, setIsLoadingDashboard] = useState(false);
  const [isLoadingBalance, setIsLoadingBalance] = useState(false);
  const [hasInitialDataLoaded, setHasInitialDataLoaded] = useState(false);

  const [earningsData, setEarningsData] = useState({
    earning: 0,
    orders: 0,
    hours: '0h',
    trips: 0,
    balance: 0,
    cash_in_hand: 0
  });
  const [isLoadingEarnings, setIsLoadingEarnings] = useState(false);
  const [workingHoursData, setWorkingHoursData] = useState({
    total_orders_assigned: 0,
    total_orders_completed: 0,
    total_distance_km: 0,
    total_working_hours: 0,
    avg_delivery_time_minutes: 0,
    avg_distance_per_order_km: 0
  });
  const [isLoadingWorkingHours, setIsLoadingWorkingHours] = useState(false);
  const [dailyPerformanceData, setDailyPerformanceData] = useState({
    order_assigned: 0,
    order_delivered: 0,
    working_hours: '0 min',
    trips: 0,
  });
  const [isLoadingDailyPerformance, setIsLoadingDailyPerformance] = useState(false);
  const isFetchingDailyPerformanceRef = useRef(false);
  const lastDailyPerformanceDateRef = useRef<string | null>(null);
  const dailyPerformanceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFetchingHeaderUserDataRef = useRef(false);
  const lastHeaderUserDataFetchRef = useRef<number>(0);
  const isSendingLocationRef = useRef(false);
  const lastSendLocationRef = useRef<number>(0);

  // Status and location tracking states
  const [userStatus, setUserStatus] = useState<any>(null);
  const [locationInterval, setLocationInterval] = useState<ReturnType<typeof setInterval> | null>(null);
  const [isLocationTracking, setIsLocationTracking] = useState(false);

  // Get all local storage data for debugging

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
        showToast('Error fetching header user data', 'error');
      }
    } finally {
      isFetchingHeaderUserDataRef.current = false;
    }
  }, [user?.delivery_boy_id, token, showToast]);

  // Fetch today's dashboard stats
  const fetchTodaysDashboardStats = useCallback(async () => {
    if (!token) return;

    try {
      setIsLoadingTodaysStats(true);
      const response = await api.deliveryAPI.getTodaysDashboardStats(token);

      if (response.status === 1 || response.status === true) {
        const todayEarning = response.data?.today_earning || 0;
        const todayOrders = response.data?.today_orders || 0;
        const todayCancelledOrders = response.data?.today_cancelled_orders || 0;

        // Format balance to 2 decimal places
        let formattedBalance = '0.00';
        try {
          const balanceNum = typeof todayEarning === 'number' ? todayEarning : parseFloat(todayEarning.toString());
          if (!isNaN(balanceNum)) {
            formattedBalance = balanceNum.toFixed(2);
          }
        } catch (error) {
          console.error('Error formatting balance:', error);
          formattedBalance = '0.00';
        }

        setTodaysDashboardStats({
          order_count: todayOrders || 0,
          balance: formattedBalance,
          today_cancelled_orders: todayCancelledOrders || 0
        });
      }
    } catch (error: any) {
      // Suppress console.error and toast for 429 errors
      if (!error?.message?.includes('429') && !error?.message?.includes('Too many requests')) {
        console.error('Error fetching today\'s dashboard stats:', error);
        showToast('Error fetching today\'s stats', 'error');
      }
    } finally {
      setIsLoadingTodaysStats(false);
    }
  }, [token, showToast]);

  // Fetch total balance from getTotalBalance API
  const fetchTotalBalance = useCallback(async () => {
    if (!token) {
      return;
    }

    try {
      setIsLoadingBalance(true);
      const response = await api.deliveryAPI.getTotalBalance(token);

      if (response.status === 1 || response.success) {
        const balance = response.data?.balance || response.balance || 0;
        // Format balance to 2 decimal places
        let formattedBalance = '0.00';
        try {
          const balanceNum = typeof balance === 'number' ? balance : parseFloat(balance.toString());
          if (!isNaN(balanceNum)) {
            formattedBalance = balanceNum.toFixed(2);
          }
        } catch (error) {
          console.error('Error formatting balance:', error);
          formattedBalance = '0.00';
        }
        setDashboardData(prev => ({
          ...prev,
          balance: formattedBalance
        }));
      }
    } catch (error) {
      showToast('Error fetching total balance', 'error');
    } finally {
      setIsLoadingBalance(false);
    }
  }, [token]);

  // Fetch dashboard data
  const fetchDashboardData = useCallback(async () => {
    if (!token) {
      return;
    }

    if (isLoadingDashboard) {
      return;
    }

    setIsLoadingDashboard(true);
    try {
      const response = await api.deliveryAPI.getDashboardData(token);

      if (response.status === 1 && response.data) {
        setDashboardData(prev => ({
          ...prev,
          order_count: response.data.order_count || 0,
        }));
      }
    } catch (error) {
      showToast('Error fetching dashboard data', 'error');
      showToast('Failed to load dashboard data', 'error');
    } finally {
      setIsLoadingDashboard(false);
    }
  }, [token, showToast]);

  // Fetch cancelled orders data
  const fetchCancelledOrders = useCallback(async () => {
    if (!token) {
      return;
    }

    if (isLoadingCancelledOrders) {
      return;
    }

    setIsLoadingCancelledOrders(true);
    try {
      const response = await api.deliveryAPI.getCancelledOrders(token);

      if (response.status === 1 && response.data) {
        setCancelledOrdersData({
          total_cancelled_orders: response.data.total_cancelled_orders || 0
        });
        setCancelledOrders(response.data.orders || []);
      }
    } catch (error) {
      showToast('Error fetching cancelled orders data', 'error');
      showToast('Failed to load cancelled orders data', 'error');
    } finally {
      setIsLoadingCancelledOrders(false);
    }
  }, [token, showToast]);

  // Fetch total trips data
  const fetchTotalTrips = useCallback(async (startDate = '', endDate = '') => {
    if (!token) {
      return;
    }

    if (isLoadingTotalTrips) {
      return;
    }

    setIsLoadingTotalTrips(true);
    try {
      const response = await api.deliveryAPI.getTotalTrips(token, startDate, endDate);

      if (response.status === 1 && response.data) {
        setTotalTripsData({
          total_trips: response.data.total_trips || 0
        });
      }
    } catch (error) {
      showToast('Error fetching total trips data', 'error');
      showToast('Failed to load total trips data', 'error');
    } finally {
      setIsLoadingTotalTrips(false);
    }
  }, [token, showToast]);

  // Fetch earnings data
  const fetchEarningsData = useCallback(async (date: Date) => {
    if (!token) {
      return;
    }

    setIsLoadingEarnings(true);
    try {
      // Format date to YYYY-MM-DD
      const formatDateString = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };

      const dateStr = formatDateString(date);

      const response = await api.deliveryAPI.getEarningsData(
        token,
        dateStr,
        dateStr,
        dateStr
      );

      if (response.status === 1 && response.data) {
        setEarningsData({
          earning: response.data.earning || 0,
          orders: response.data.orders || 0,
          hours: response.data.hours || '0h',
          trips: response.data.trips || 0,
          balance: response.data.balance || 0,
          cash_in_hand: response.data.cash_in_hand || 0
        });
      }
    } catch (error) {
      showToast('Error fetching earnings data', 'error');
    } finally {
      setIsLoadingEarnings(false);
    }
  }, [token]);

  // Fetch daily performance data
  const fetchDailyPerformance = useCallback(async (date: Date) => {
    if (!token || isFetchingDailyPerformanceRef.current) {
      return;
    }

    // Format date to YYYY-MM-DD
    const formatDateString = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const dateStr = formatDateString(date);

    // Prevent duplicate calls with same date
    if (lastDailyPerformanceDateRef.current === dateStr) {
      return;
    }

    isFetchingDailyPerformanceRef.current = true;
    lastDailyPerformanceDateRef.current = dateStr;
    setIsLoadingDailyPerformance(true);

    try {
      const response = await api.deliveryAPI.getDailyPerformance(token, dateStr);

      if (response.status === 1 && response.data) {
        setDailyPerformanceData({
          order_assigned: response.data.order_assigned || 0,
          order_delivered: response.data.order_delivered || 0,
          working_hours: response.data.working_hours || response.data.hours || '0 min',
          trips: response.data.trips || response.data.total_trip || 0,
        });
      }
    } catch (error: any) {
      console.error('Error fetching daily performance:', error);
      // Suppress toast for 429 errors
      if (!error?.message?.includes('429')) {
        showToast('Error fetching daily performance', 'error');
      }
      // Reset last date ref on error so it can retry
      lastDailyPerformanceDateRef.current = null;
    } finally {
      setIsLoadingDailyPerformance(false);
      isFetchingDailyPerformanceRef.current = false;
    }
  }, [token, showToast]);

  // Fetch working hours data
  const fetchWorkingHours = useCallback(async (date: Date) => {
    if (!token || !user?.delivery_boy_id) {
      return;
    }

    setIsLoadingWorkingHours(true);
    try {
      // Format date to YYYY-MM-DD
      const formatDateString = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };

      const dateStr = formatDateString(date);

      const requestBody = {
        delivery_boy_id: user.delivery_boy_id,
        period: 'day',
        date: dateStr,
        start_date: dateStr,
        end_date: dateStr,
        limit: 20,
        offset: 0
      };

      const response = await api.deliveryAPI.getWorkingHours(token, requestBody);

      if (response.status === 1 && response.data) {
        setWorkingHoursData({
          total_orders_assigned: response.data.total_orders_assigned || 0,
          total_orders_completed: response.data.total_orders_completed || 0,
          total_distance_km: response.data.total_distance_km || 0,
          total_working_hours: response.data.total_working_hours || 0,
          avg_delivery_time_minutes: response.data.avg_delivery_time_minutes || 0,
          avg_distance_per_order_km: response.data.avg_distance_per_order_km || 0
        });
      }
    } catch (error) {
      showToast('Error fetching working hours', 'error');
    } finally {
      setIsLoadingWorkingHours(false);
    }
  }, [token, user?.delivery_boy_id]);

  // Request location permission
  const requestLocationPermission = useCallback(async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'This app needs access to location to track your position for delivery services.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true;
  }, []);

  // Get current location
  const getCurrentLocation = useCallback(() => {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          showToast('Error getting location', 'error');
          reject(error);
        },
        {
          enableHighAccuracy: true,
          maximumAge: 10000,
        }
      );
    });
  }, []);

  // Send location to server
  const sendLocationToServer = useCallback(async (latitude: number, longitude: number) => {
    if (!token) {
      return;
    }

    // Prevent duplicate calls - throttle to at least 30 seconds between calls
    const now = Date.now();
    const timeSinceLastSend = now - lastSendLocationRef.current;
    if (isSendingLocationRef.current || timeSinceLastSend < 30000) {
      return;
    }

    isSendingLocationRef.current = true;
    lastSendLocationRef.current = now;

    try {
      const response = await api.deliveryAPI.updateLocation(token, latitude, longitude);
    } catch (error: any) {
      // Suppress 429 errors - don't show toast for rate limiting
      if (!error?.message?.includes('429') && !error?.message?.includes('Too many requests')) {
        showToast('Error sending location', 'error');
      }
    } finally {
      isSendingLocationRef.current = false;
    }
  }, [token, showToast]);

  // Start location tracking
  const startLocationTracking = useCallback(async () => {
    if (isLocationTracking) {
      return;
    }

    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      return;
    }

    setIsLocationTracking(true);

    // Send location and order request immediately
    try {
      const location = await getCurrentLocation() as { latitude: number; longitude: number };
      await sendLocationToServer(location.latitude, location.longitude);
    } catch (error) {
      showToast('Error getting initial location or sending order request', 'error');
    }

    // Set up interval for continuous tracking
    const interval = setInterval(async () => {
      try {
        const location = await getCurrentLocation() as { latitude: number; longitude: number };
        await sendLocationToServer(location.latitude, location.longitude);
      } catch (error) {
        showToast('Error in location tracking interval', 'error');
      }
    }, 60000); // Every 60 seconds (1 minute)

    setLocationInterval(interval);
  }, [isLocationTracking, requestLocationPermission, getCurrentLocation, sendLocationToServer]);

  // Stop location tracking
  const stopLocationTracking = useCallback(() => {
    if (locationInterval) {
      clearInterval(locationInterval);
      setLocationInterval(null);
    }
    setIsLocationTracking(false);
  }, [locationInterval]);

  // Get user current status
  const getUserCurrentStatus = useCallback(async () => {
    if (!token) {
      return;
    }

    try {
      const response = await api.deliveryAPI.getUserCurrentStatus(token);

      if (response.status === true && response.data) {
        setUserStatus(response.data);

        // If user is online, start location tracking
        if (response.data.is_online) {
          startLocationTracking();
        } else {
          stopLocationTracking();
        }
      }
    } catch (error) {
      showToast('Error fetching user status', 'error');
    }
  }, [token, startLocationTracking, stopLocationTracking]);

  // Fetch data only once when component mounts (first navigation to screen)
  useEffect(() => {
    if (!token || hasInitialDataLoaded) return;

    const loadInitialData = async () => {
      const clearedStorageData = await StorageUtilityService.getAllStorageData();

      setHasInitialDataLoaded(true);
      const currentDate = new Date().toISOString().split('T')[0];
      await Promise.all([
        fetchHeaderUserData(),
        fetchDashboardData(),
        fetchTotalBalance(),
        fetchTodaysDashboardStats(),
        fetchCancelledOrders(),
        getUserCurrentStatus(),
        fetchTotalTrips(currentDate, currentDate),
        fetchEarningsData(new Date()),
        fetchWorkingHours(new Date()),
        fetchDailyPerformance(new Date()),
      ]);
      fetchUpcomingGigs();
    };

    loadInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Handle date change and update trips and earnings - only update UI, don't call API
  // API will be called only on refresh or navigation
  // Removed automatic API calls on date change to prevent 429 errors

  // Handle online status changes
  useEffect(() => {
    if (userStatus) {
      if (userStatus.is_online) {
        startLocationTracking();
      } else {
        stopLocationTracking();
      }
    }
  }, [userStatus?.is_online, startLocationTracking, stopLocationTracking]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopLocationTracking();
    };
  }, [stopLocationTracking]);


  // Stats data - using today's data from API
  const stats = {
    totalEarnings: parseFloat(todaysDashboardStats.balance.replace(/,/g, '')) || 0,
    totalOrders: todaysDashboardStats.order_count || 0,
    pendingOrders: todaysDashboardStats.today_cancelled_orders || 0, // Using today's cancelled orders from API
  };

  // Debug: Log current dashboard data



  const handleTabPress = useCallback((tab: string) => {
    switch (tab) {
      case 'home':
        // Already on dashboard/home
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

  // Handle status toggle from header
  const handleStatusToggle = useCallback((isOnline: boolean) => {
    if (isOnline) {
      startLocationTracking();
    } else {
      stopLocationTracking();
    }
  }, [startLocationTracking, stopLocationTracking]);

  // Fetch upcoming gigs from available gigs API and booked gigs count
  const fetchUpcomingGigs = useCallback(async () => {
    if (!token) return;

    try {
      setIsLoadingGigs(true);

      // Fetch available gigs for upcoming gigs display
      const availableGigsResponse = await api.deliveryAPI.getAvailableGigs(token);

      if (availableGigsResponse.status === true && availableGigsResponse.data && availableGigsResponse.data.gigs) {
        const gigs = availableGigsResponse.data.gigs;
        const now = new Date();

        // Filter upcoming gigs (gigs that haven't started yet) and get the first one
        const upcoming = gigs
          .filter((gig: any) => {
            if (!gig.start_time) return false;
            const startTime = new Date(gig.start_time);
            return startTime > now;
          })
          .sort((a: any, b: any) => {
            return new Date(a.start_time).getTime() - new Date(b.start_time).getTime();
          })
          .slice(0, 1); // Get only the first upcoming gig

        setUpcomingGigs(upcoming);
      }

      // Fetch booked gigs to get count
      const bookedGigsResponse = await api.deliveryAPI.getMyBookingsGigs(token);

      if (bookedGigsResponse.status === 1 && bookedGigsResponse.data && bookedGigsResponse.data.bookings) {
        setBookedGigsCount(bookedGigsResponse.data.bookings.length || 0);
      }
    } catch (error) {
      console.error('Error fetching gigs:', error);
    } finally {
      setIsLoadingGigs(false);
    }
  }, [token]);

  // Handle Book Now button click
  const handleBookNow = useCallback(() => {
    navigation.navigate('Gigs');
  }, [navigation]);

  // Fetch return requests with status=2 (Approved)
  const fetchReturnRequests = useCallback(async () => {
    if (!token) return;

    try {
      setIsLoadingReturnRequests(true);
      const response = await api.deliveryAPI.getReturnRequests(token, 2 as any);

      if (response && response.status === 1 && response.data && Array.isArray(response.data)) {
        setReturnRequests(response.data);
      } else {
        setReturnRequests([]);
      }
    } catch (error) {
      console.error('Error fetching return requests:', error);
      setReturnRequests([]);
    } finally {
      setIsLoadingReturnRequests(false);
    }
  }, [token]);

  // Setup return requests polling every 20 seconds in Dashboard
  useEffect(() => {
    if (!token) {
      return;
    }

    // Fetch immediately on mount
    fetchReturnRequests();

    // Set up interval to fetch every 20 seconds
    returnRequestsIntervalRef.current = setInterval(() => {
      fetchReturnRequests();
    }, 20000); // 20 seconds

    // Cleanup on unmount
    return () => {
      if (returnRequestsIntervalRef.current) {
        clearInterval(returnRequestsIntervalRef.current);
        returnRequestsIntervalRef.current = null;
      }
    };
  }, [token, fetchReturnRequests]);




  // Generate HTML for Google Maps WebView
  const getMapHtml = (lat: number, lng: number, zoom: number): string => {
    const apiKey = APP_CONFIG.googleMaps.GOOGLE_MAP_API;
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
          <style>
            body { margin: 0; padding: 0; }
            #map { width: 100%; height: 100vh; }
          </style>
          <script src="https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=geometry"></script>
        </head>
        <body>
          <div id="map"></div>
          <script>
            let map;
            let marker;
            
            function initMap() {
              const center = { lat: ${lat}, lng: ${lng} };
              
              map = new google.maps.Map(document.getElementById('map'), {
                center: center,
                zoom: ${zoom},
                zoomControl: true,
                mapTypeControl: false,
                streetViewControl: false,
                fullscreenControl: false,
                disableDefaultUI: false,
              });
              
              marker = new google.maps.Marker({
                position: center,
                map: map,
                title: 'Your Location',
              });
              
              // Listen for zoom changes
              map.addListener('zoom_changed', function() {
                const newZoom = map.getZoom();
                window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'zoom', zoom: newZoom }));
              });
              
              // Listen for center changes
              map.addListener('center_changed', function() {
                const center = map.getCenter();
                window.ReactNativeWebView.postMessage(JSON.stringify({ 
                  type: 'center', 
                  lat: center.lat(), 
                  lng: center.lng() 
                }));
              });
            }
            
            function updateMapLocation(lat, lng, zoom) {
              if (map && marker) {
                const newPosition = new google.maps.LatLng(lat, lng);
                map.setCenter(newPosition);
                map.setZoom(zoom);
                marker.setPosition(newPosition);
              }
            }
            
            window.updateMapLocation = updateMapLocation;
            
            window.onload = initMap;
          </script>
        </body>
      </html>
    `;
  };

  // Get current location
  useEffect(() => {
    const getLocation = async () => {
      try {
        const position = await new Promise<Geolocation.GeoPosition>((resolve, reject) => {
          Geolocation.getCurrentPosition(
            resolve,
            reject,
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
          );
        });

        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        setCurrentLocation(location);
      } catch (error) {
        console.error('Error getting location:', error);
      }
    };

    getLocation();
  }, []);

  // Update map when location or zoom changes
  useEffect(() => {
    if (currentLocation && webViewRef.current) {
      const script = `updateMapLocation(${currentLocation.latitude}, ${currentLocation.longitude}, ${mapZoom});`;
      webViewRef.current.injectJavaScript(script);
    }
  }, [currentLocation, mapZoom]);

  // Auto-slide promotional cards
  useEffect(() => {
    const startAutoSlide = () => {
      promoSlideInterval.current = setInterval(() => {
        setCurrentPromoSlide(prev => {
          const nextSlide = (prev + 1) % 2; // 2 promotional cards
          const scrollX = nextSlide * wp('100%'); // Full width
          promoSliderRef.current?.scrollTo({
            x: scrollX,
            animated: true,
          });
          return nextSlide;
        });
      }, 3000); // Auto slide every 3 seconds
    };

    startAutoSlide();
    return () => {
      if (promoSlideInterval.current) {
        clearInterval(promoSlideInterval.current);
      }
    };
  }, []);

  // Start/Stop loader rotation animation
  const startLoaderRotation = useCallback(() => {
    locationLoaderRotation.setValue(0);
    Animated.loop(
      Animated.timing(locationLoaderRotation, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      })
    ).start();
  }, [locationLoaderRotation]);

  const stopLoaderRotation = useCallback(() => {
    locationLoaderRotation.stopAnimation();
    Animated.timing(locationLoaderRotation, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [locationLoaderRotation]);

  // Handle bottom modal swipe gestures
  const bottomModalPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Allow pan responder when swiping down on collapsed modal or up on expanded modal
        return Math.abs(gestureState.dy) > 10;
      },
      onPanResponderMove: (_, gestureState) => {
        // Allow dragging - we'll handle the final state in release
      },
      onPanResponderRelease: (_, gestureState) => {
        const { dy, vy } = gestureState;

        // Swipe down (positive dy) or downward velocity - collapse modal to previous state
        if (dy > 30 || vy > 0.3) {
          Animated.spring(bottomModalAnim, {
            toValue: 0,
            useNativeDriver: false,
            tension: 80,
            friction: 8,
          }).start();
          setIsBottomModalExpanded(false);
        }
        // Swipe up (negative dy) or upward velocity - expand modal
        else if (dy < -30 || vy < -0.3) {
          Animated.spring(bottomModalAnim, {
            toValue: 1,
            useNativeDriver: false,
            tension: 80,
            friction: 8,
          }).start();
          setIsBottomModalExpanded(true);
        }
        // If swipe is not strong enough, maintain current state
      },
    })
  ).current;

  // Get current location with loading state
  const handleGetCurrentLocation = useCallback(async () => {
    try {
      setIsGettingLocation(true);
      startLoaderRotation();

      const position = await new Promise<Geolocation.GeoPosition>((resolve, reject) => {
        Geolocation.getCurrentPosition(
          resolve,
          reject,
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
        );
      });

      const location = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };

      setCurrentLocation(location);
      await sendLocationToServer(location.latitude, location.longitude);

      // Update map to new location
      if (webViewRef.current) {
        const script = `updateMapLocation(${location.latitude}, ${location.longitude}, ${mapZoom});`;
        webViewRef.current.injectJavaScript(script);
      }

      stopLoaderRotation();
      setIsGettingLocation(false);
    } catch (error) {
      stopLoaderRotation();
      setIsGettingLocation(false);
      showToast('Error getting location', 'error');
    }
  }, [startLoaderRotation, stopLoaderRotation, sendLocationToServer, mapZoom, showToast]);

  return (
    <ProtectedRoute requireAuth={true}>
      <MainLayout
        activeTab={activeTab}
        onTabPress={handleTabPress}
        onStatusToggle={handleStatusToggle}
        stats={stats}
        user={headerUserData || user}
      >
        <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

        {/* Promotional Cards Slider */}
        <View style={styles.promoCardsContainer}>
          <ScrollView
            ref={promoSliderRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(event) => {
              const slideIndex = Math.round(event.nativeEvent.contentOffset.x / wp('100%'));
              setCurrentPromoSlide(slideIndex);
            }}
            decelerationRate="fast"
          >
            {/* Work for 2 days card */}
            <View style={styles.promoCard}>
              <View style={[styles.promoCardContent, { backgroundColor: COLORS.primary }]}>
                <Ionicons name="bag-outline" size={moderateScale(20)} color={COLORS.white} />
                <View style={styles.promoCardTextContainer}>
                  <Text style={styles.promoCardTitle}>Work for 2 days</Text>
                  <Text style={styles.promoCardSubtitle}>to get Bringmart bag</Text>
                </View>
                <TouchableOpacity style={styles.promoCardButton}>
                  <Text style={styles.promoCardButtonText}>Know more</Text>
                </TouchableOpacity>
              </View>
              {/* Indicators inside card */}
              <View style={styles.promoIndicators}>
                {[0, 1].map((index) => (
                  <View
                    key={index}
                    style={[
                      styles.promoIndicator,
                      currentPromoSlide === index && styles.promoIndicatorActive,
                    ]}
                  />
                ))}
              </View>
            </View>

            {/* Submit Bank Details card */}
            <View style={styles.promoCard}>
              <View style={[styles.promoCardContent, { backgroundColor: COLORS.yellow }]}>
                <Ionicons name="cash-outline" size={moderateScale(20)} color={COLORS.black} />
                <View style={styles.promoCardTextContainer}>
                  <Text style={[styles.promoCardTitle, { color: COLORS.black, fontWeight: '700' }]}>Submit bank details</Text>
                  <Text style={[styles.promoCardSubtitle, { color: COLORS.gray700 }]}>PAN & bank details required for payouts</Text>
                </View>
                <TouchableOpacity style={[styles.submitBankButton]}>
                  <Text style={[styles.submitBankButtonText]}>Submit</Text>
                </TouchableOpacity>
              </View>
              {/* Indicators inside card */}
              <View style={styles.promoIndicators}>
                {[0, 1].map((index) => (
                  <View
                    key={index}
                    style={[
                      styles.promoIndicator,
                      currentPromoSlide === index && styles.promoIndicatorActive,
                    ]}
                  />
                ))}
              </View>
            </View>
          </ScrollView>
        </View>

        {/* Map View */}
        <View style={styles.mapContainer}>
          <>
            {currentLocation ? (
              <>
                <WebView
                  ref={webViewRef}
                  source={{ html: getMapHtml(currentLocation.latitude, currentLocation.longitude, mapZoom) }}
                  style={styles.mapImage}
                  javaScriptEnabled={true}
                  domStorageEnabled={true}
                  startInLoadingState={true}
                  scalesPageToFit={true}
                  onMessage={(event) => {
                    // Handle messages from WebView if needed
                    try {
                      const data = JSON.parse(event.nativeEvent.data);
                      if (data.type === 'zoom') {
                        setMapZoom(data.zoom);
                      }
                    } catch (error) {
                      throw error;
                    }
                  }}
                  onLoadEnd={() => {
                    // Map loaded successfully
                  }}
                />
                {/* Blur overlay when getting location */}
                {isGettingLocation && (
                  <BlurView
                    style={styles.mapBlurOverlay}
                    blurType="dark"
                    blurAmount={10}
                    reducedTransparencyFallbackColor={COLORS.black}
                  />
                )}
              </>
            ) : (
              <View style={[styles.mapImage, styles.mapLoadingContainer]}>
                <Ionicons
                  name="map-outline"
                  size={moderateScale(40)}
                  color={COLORS.gray500}
                />
                <Text style={styles.mapLoadingText}>Loading map...</Text>
              </View>
            )}

            {/* Zoom Controls */}
            <View style={styles.zoomControls}>
              <TouchableOpacity
                style={styles.zoomButton}
                onPress={() => {
                  const newZoom = Math.min(mapZoom + 1, 20);
                  setMapZoom(newZoom);
                  if (webViewRef.current) {
                    webViewRef.current.injectJavaScript(`map.setZoom(${newZoom});`);
                  }
                }}
              >
                <Ionicons name="add" size={moderateScale(20)} color={COLORS.white} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.zoomButton}
                onPress={() => {
                  const newZoom = Math.max(mapZoom - 1, 1);
                  setMapZoom(newZoom);
                  if (webViewRef.current) {
                    webViewRef.current.injectJavaScript(`map.setZoom(${newZoom});`);
                  }
                }}
              >
                <Ionicons name="remove" size={moderateScale(20)} color={COLORS.white} />
              </TouchableOpacity>
            </View>

            {/* Small Ring Loader when getting location */}
            {isGettingLocation && (
              <View style={styles.mapLoaderContainer}>
                <View style={styles.ringLoaderBackground} />
                <Animated.View
                  style={[
                    styles.ringLoader,
                    {
                      transform: [
                        {
                          rotate: locationLoaderRotation.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['0deg', '360deg'],
                          }),
                        },
                      ],
                    },
                  ]}
                />
              </View>
            )}

            {/* Current Location Button - Bottom Right - Hide when modal is expanded */}
            {!isBottomModalExpanded && (
              <TouchableOpacity
                style={styles.currentLocationButton}
                onPress={handleGetCurrentLocation}
                activeOpacity={0.8}
                disabled={isGettingLocation}
              >
                <Ionicons
                  name="locate"
                  size={moderateScale(20)}
                  color={isGettingLocation ? COLORS.gray400 : COLORS.white}
                />
              </TouchableOpacity>
            )}
          </>
        </View>

        {/* Bottom Modal with Chevron - Above Footer */}
        <Animated.View
          style={[
            styles.bottomModalContainer,
            {
              height: bottomModalAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [60, hp('75%')], // Reduced collapsed height, expanded to reach promo container
              }),
            },
          ]}
        >
          <View
            style={styles.bottomModalHeader}
            {...bottomModalPanResponder.panHandlers}
          >
            <View style={styles.bottomModalHandle} />
            <Animated.View
              style={[
                styles.bottomModalChevron,
                {
                  transform: [
                    {
                      rotate: bottomModalAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0deg', '180deg'],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Ionicons
                name="chevron-up"
                size={moderateScale(24)}
                color={COLORS.gray600}
              />
            </Animated.View>
          </View>

          <ScrollView
            style={styles.bottomModalScrollView}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled={true}
            scrollEnabled={isBottomModalExpanded}
            bounces={false}
          >
            <View style={styles.bottomModalContent}>
              {/* Promo Image at top */}
              <Image
                source={require('../../../assets/promos/p2.png')}
                style={styles.modalPromoImage}
                resizeMode="contain"
              />

              {/* Upcoming Gigs Section */}
              {upcomingGigs.length > 0 && (
                <View style={styles.upcomingGigsCard}>
                  <View style={styles.upcomingGigsHeader}>
                    <Ionicons name="time-outline" size={moderateScale(18)} color={COLORS.white} />
                    <Text style={styles.upcomingGigsHeaderText}>Upcoming Gigs</Text>
                  </View>
                  <View style={styles.upcomingGigsContent}>
                    {upcomingGigs.map((gig, index) => {
                      const startTime = new Date(gig.start_time);
                      const formattedTime = startTime.toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                      });
                      const formattedDate = startTime.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      });

                      return (
                        <View key={index} style={styles.gigItem}>
                          <View style={styles.gigInfo}>
                            <Text style={styles.gigName}>{gig.gig_type || 'Gig'}</Text>
                            <Text style={styles.gigTime}>
                              {formattedDate} at {formattedTime}
                            </Text>
                          </View>
                          <TouchableOpacity
                            style={styles.bookNowButton}
                            onPress={handleBookNow}
                            activeOpacity={0.8}
                          >
                            <Text style={styles.bookNowButtonText}>Book now</Text>
                            <Ionicons name="arrow-forward" size={moderateScale(16)} color={COLORS.white} />
                          </TouchableOpacity>
                        </View>
                      );
                    })}
                  </View>
                </View>
              )}

              {upcomingGigs.length === 0 && !isLoadingGigs && (
                <View style={styles.noGigsContainer}>
                  <Ionicons name="calendar-outline" size={moderateScale(40)} color={COLORS.gray400} />
                  <Text style={styles.noGigsText}>No upcoming gigs</Text>
                </View>
              )}

              {/* Return Requests Section - Only show when data is available */}
              {!isLoadingReturnRequests && returnRequests.length > 0 && (
                <View style={styles.returnRequestsCard}>
                  <View style={styles.returnRequestsHeader}>
                    <Ionicons name="return-down-back-outline" size={moderateScale(18)} color={COLORS.white} />
                    <Text style={styles.returnRequestsHeaderText}>Return Requests</Text>
                  </View>
                  <View style={styles.returnRequestsContent}>
                    {returnRequests.slice(0, 3).map((request: any, index: number) => (
                      <View key={request.id || index} style={styles.returnRequestItem}>
                        <View style={styles.returnRequestInfo}>
                          <Text style={styles.returnRequestOrderNumber}>
                            Order #{request.order?.order_number || request.order_id}
                          </Text>
                          <Text style={styles.returnRequestProduct} numberOfLines={1}>
                            {request.product?.name || 'Product'}
                          </Text>
                          <Text style={styles.returnRequestCustomer}>
                            {request.customer?.name || 'Customer'}
                          </Text>
                        </View>
                        <View style={styles.returnRequestStatus}>
                          <View style={[styles.statusBadge, { backgroundColor: COLORS.green + '20' }]}>
                            <Text style={[styles.statusText, { color: COLORS.green }]}>
                              {request.status_text || 'Approved'}
                            </Text>
                          </View>
                        </View>
                      </View>
                    ))}
                    {returnRequests.length > 3 && (
                      <Text style={styles.moreItemsText}>
                        +{returnRequests.length - 3} more request{returnRequests.length - 3 > 1 ? 's' : ''}
                      </Text>
                    )}
                    <TouchableOpacity
                      style={styles.viewAllButton}
                      onPress={() => navigation.navigate('ReturnRequests')}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.viewAllButtonText}>View All Details</Text>
                      <Ionicons name="arrow-forward" size={moderateScale(16)} color={COLORS.white} />
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Today's Stats Card */}
              <View style={styles.todaysStatsCard}>
                <View style={styles.todaysStatsHeader}>
                  <Ionicons name="calendar-outline" size={moderateScale(18)} color={COLORS.white} />
                  <Text style={styles.todaysStatsHeaderText}>Today's progress</Text>
                </View>
                <View style={styles.todaysStatsGrid}>
                  {/* Earnings */}
                  <TouchableOpacity style={styles.statItem}>
                    <Text style={styles.statValue}>₹ {todaysDashboardStats.balance}</Text>
                    <View style={styles.statLabelRow}>
                      <Text style={styles.statLabel}>Earnings</Text>
                      <Ionicons name="chevron-forward" size={moderateScale(14)} color={COLORS.gray600} />
                    </View>
                  </TouchableOpacity>

                  {/* Trips */}
                  <TouchableOpacity style={styles.statItem}>
                    <Text style={styles.statValue}>{todaysDashboardStats.order_count}</Text>
                    <View style={styles.statLabelRow}>
                      <Text style={styles.statLabel}>Trips</Text>
                      <Ionicons name="chevron-forward" size={moderateScale(14)} color={COLORS.gray600} />
                    </View>
                  </TouchableOpacity>

                  {/* Time on orders */}
                  <TouchableOpacity style={styles.statItem}>
                    <Text style={styles.statValue}>
                      {dailyPerformanceData.working_hours || '00:00 hrs'}
                    </Text>
                    <View style={styles.statLabelRow}>
                      <Text style={styles.statLabel}>Time on orders</Text>
                      <Ionicons name="chevron-forward" size={moderateScale(14)} color={COLORS.gray600} />
                    </View>
                  </TouchableOpacity>

                  {/* Gigs */}
                  <TouchableOpacity style={styles.statItem}>
                    <Text style={styles.statValue}>{bookedGigsCount} Gigs</Text>
                    <View style={styles.statLabelRow}>
                      <Text style={styles.statLabel}>History</Text>
                      <Ionicons name="chevron-forward" size={moderateScale(14)} color={COLORS.gray600} />
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ScrollView>
        </Animated.View>
      </MainLayout>
    </ProtectedRoute>
  );
});

DashboardScreen.displayName = 'DashboardScreen';

const styles = StyleSheet.create({
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  mapImage: {
    width: '100%',
    height: '100%',
  },
  mapLoadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.gray100,
  },
  mapLoadingText: {
    marginTop: verticalScale(SPACING.md),
    fontSize: moderateScale(14),
    color: COLORS.gray500,
  },
  zoomControls: {
    position: 'absolute',
    top: verticalScale(SPACING.lg),
    left: scale(SPACING.md),
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    ...SHADOWS.md,
  },
  zoomButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  locationButton: {
    position: 'absolute',
    bottom: hp('15%'),
    right: scale(SPACING.md),
    width: moderateScale(30),
    height: moderateScale(30),
    borderRadius: moderateScale(24),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.lg,
  },
  // Promotional Cards Slider Styles
  promoCardsContainer: {

    backgroundColor: 'transparent',
  },
  promoCard: {
    width: wp('100%'),
    borderRadius: 0,
    overflow: 'hidden',
    ...SHADOWS.md,
  },
  promoCardContent: {
    paddingHorizontal: scale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    minHeight: verticalScale(20),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  promoCardTextContainer: {
    flex: 1,
    marginLeft: scale(SPACING.sm),
  },
  promoCardTitle: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: verticalScale(2),
  },
  promoCardSubtitle: {
    fontSize: moderateScale(12),
    color: COLORS.white,
    opacity: 0.9,
  },
  promoCardDescription: {
    fontSize: moderateScale(12),
    color: COLORS.white,
    opacity: 0.8,
    marginTop: verticalScale(4),
  },
  promoCardButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: scale(SPACING.md),
    paddingVertical: verticalScale(SPACING.xs),
    borderRadius: BORDER_RADIUS.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
  },
  promoCardButtonText: {
    fontSize: moderateScale(10),
    color: COLORS.white,
    fontWeight: '600',
  },
  submitBankButton: {
    backgroundColor: COLORS.yellow,
    paddingHorizontal: scale(SPACING.md),
    paddingVertical: verticalScale(SPACING.xs),
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.black,
  },
  submitBankButtonText: {
    fontSize: moderateScale(10),
    color: COLORS.black,
    fontWeight: '700',
  },
  promoCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.xs),
    marginTop: verticalScale(SPACING.xs),
  },
  promoCardAmount: {
    fontSize: moderateScale(24),
    fontWeight: '700',
    color: COLORS.white,
  },
  promoCardTime: {
    fontSize: moderateScale(12),
    color: COLORS.white,
    opacity: 0.8,
    marginLeft: scale(4),
  },
  promoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  liveBadge: {
    backgroundColor: COLORS.green,
    paddingHorizontal: scale(SPACING.xs),
    paddingVertical: verticalScale(2),
    borderRadius: BORDER_RADIUS.sm,
  },
  liveBadgeText: {
    fontSize: moderateScale(10),
    color: COLORS.white,
    fontWeight: '600',
  },
  earningsRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: scale(SPACING.md),
    marginTop: verticalScale(SPACING.sm),
  },
  earningsAmount: {
    fontSize: moderateScale(28),
    fontWeight: '700',
    color: COLORS.white,
  },
  earningsOrders: {
    fontSize: moderateScale(14),
    color: COLORS.white,
    opacity: 0.8,
  },
  progressRow: {
    flexDirection: 'row',
    gap: scale(SPACING.md),
    marginTop: verticalScale(SPACING.md),
  },
  progressCircle: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(30),
    borderWidth: 3,
    borderColor: COLORS.white,
    borderStyle: 'solid',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressText: {
    fontSize: moderateScale(10),
    color: COLORS.white,
    fontWeight: '600',
    textAlign: 'center',
  },
  promoIndicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: scale(4),
    paddingVertical: verticalScale(SPACING.xs),
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  promoIndicator: {
    width: scale(5),
    height: scale(5),
    borderRadius: scale(2.5),
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  promoIndicatorActive: {
    backgroundColor: COLORS.white,
    width: scale(16),
  },
  // Current Location Button Styles
  currentLocationButton: {
    position: 'absolute',
    bottom: hp('18%'), // Above chevron card (footer at 9% + modal collapsed height ~60px + spacing)
    right: scale(SPACING.sm),
    backgroundColor: COLORS.primary,
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(25),
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.lg,
    zIndex: 11,
  },
  // Map Blur Overlay
  mapBlurOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  // Small Ring Loader Styles
  mapLoaderContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    pointerEvents: 'none',
  },
  ringLoaderWrapper: {
    width: moderateScale(40),
    height: moderateScale(40),
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringLoaderBackground: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    backgroundColor: COLORS.white,
    position: 'absolute',
  },
  ringLoader: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    borderWidth: 3,
    borderColor: COLORS.primary,
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
    backgroundColor: 'transparent',
  },
  // Bottom Modal Styles
  bottomModalContainer: {
    position: 'absolute',
    bottom: hp('9%'), // Position above footer
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    ...SHADOWS.lg,
    zIndex: 10, // Lower than footer zIndex (20)
    overflow: 'hidden',
  },
  bottomModalScrollView: {
    flex: 1,
  },
  bottomModalHeader: {
    paddingTop: verticalScale(SPACING.xs),
    paddingBottom: verticalScale(SPACING.xs),
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
    backgroundColor: COLORS.white,
    minHeight: 60,
  },
  bottomModalHandle: {
    position: 'absolute',
    top: verticalScale(8),
    width: scale(40),
    height: verticalScale(4),
    backgroundColor: COLORS.gray300,
    borderRadius: scale(2),
  },
  bottomModalChevron: {
    marginTop: verticalScale(4),
  },
  bottomModalContent: {
    paddingHorizontal: scale(SPACING.sm),
    flex: 1,
  },
  bottomModalTitle: {
    fontSize: moderateScale(18),
    fontWeight: '700',
    color: COLORS.gray900,
    marginBottom: verticalScale(SPACING.md),
  },
  bottomModalText: {
    fontSize: moderateScale(14),
    color: COLORS.gray600,
    lineHeight: moderateScale(20),
  },
  modalPromoImage: {
    width: '100%',
    height: hp('20%'),
    borderRadius: BORDER_RADIUS.md,
  },
  upcomingGigsCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    marginBottom: verticalScale(SPACING.sm),
    ...SHADOWS.sm,
  },
  upcomingGigsHeader: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    padding: scale(SPACING.md),
    gap: scale(SPACING.xs),
  },
  upcomingGigsHeaderText: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: COLORS.white,
  },
  upcomingGigsContent: {
    padding: scale(SPACING.md),
  },
  gigItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: verticalScale(SPACING.sm),
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  gigInfo: {
    flex: 1,
    marginRight: scale(SPACING.sm),
  },
  gigName: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: verticalScale(4),
  },
  gigTime: {
    fontSize: moderateScale(12),
    color: COLORS.gray600,
  },
  bookNowButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: scale(SPACING.md),
    paddingVertical: verticalScale(SPACING.xs),
    borderRadius: BORDER_RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.xs),
  },
  bookNowButtonText: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: COLORS.white,
  },
  noGigsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(SPACING.xl),
  },
  noGigsText: {
    fontSize: moderateScale(14),
    color: COLORS.gray500,
    marginTop: verticalScale(SPACING.sm),
  },
  returnRequestsCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    marginBottom: verticalScale(SPACING.sm),
    ...SHADOWS.sm,
  },
  returnRequestsHeader: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    padding: scale(SPACING.md),
    gap: scale(SPACING.xs),
  },
  returnRequestsHeaderText: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: COLORS.white,
  },
  returnRequestsContent: {
    padding: scale(SPACING.md),
  },
  returnRequestsLoading: {
    paddingVertical: verticalScale(SPACING.md),
    alignItems: 'center',
  },
  returnRequestsLoadingText: {
    fontSize: moderateScale(12),
    color: COLORS.gray500,
  },
  returnRequestItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  returnRequestInfo: {
    flex: 1,
    marginRight: scale(SPACING.sm),
  },
  returnRequestOrderNumber: {
    fontSize: moderateScale(13),
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: verticalScale(2),
  },
  returnRequestProduct: {
    fontSize: moderateScale(11),
    color: COLORS.gray600,
    marginBottom: verticalScale(2),
  },
  returnRequestCustomer: {
    fontSize: moderateScale(11),
    color: COLORS.gray500,
  },
  returnRequestStatus: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: scale(SPACING.xs),
    paddingVertical: verticalScale(2),
    borderRadius: BORDER_RADIUS.sm,
  },
  statusText: {
    fontSize: moderateScale(10),
    fontWeight: '600',
  },
  moreItemsText: {
    fontSize: moderateScale(11),
    color: COLORS.gray500,
    textAlign: 'center',
    marginTop: verticalScale(SPACING.xs),
    marginBottom: verticalScale(SPACING.xs),
  },
  viewAllButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: scale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(SPACING.xs),
    marginTop: verticalScale(SPACING.sm),
  },
  viewAllButtonText: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: COLORS.white,
  },
  noReturnRequestsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(SPACING.xl),
  },
  noReturnRequestsText: {
    fontSize: moderateScale(14),
    color: COLORS.gray500,
    marginTop: verticalScale(SPACING.sm),
  },
  todaysStatsCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    marginBottom: verticalScale(SPACING.md),
    ...SHADOWS.sm,
  },
  todaysStatsHeader: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    padding: scale(SPACING.md),
    gap: scale(SPACING.xs),
  },
  todaysStatsHeaderText: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: COLORS.white,
  },
  todaysStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: scale(SPACING.md),
  },
  statItem: {
    width: '50%',
    padding: scale(SPACING.sm),
    marginBottom: verticalScale(SPACING.sm),
  },
  statValue: {
    fontSize: moderateScale(16),
    fontWeight: '700',
    color: COLORS.gray900,
    marginBottom: verticalScale(4),
  },
  statLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statLabel: {
    fontSize: moderateScale(11),
    color: COLORS.gray600,
  },
});

export default DashboardScreen; 
