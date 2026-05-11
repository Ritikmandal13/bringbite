import React, { useState, useCallback, useEffect } from 'react';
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
import { useToast } from '../../Components';
import ConfirmationModal from '../../Components/Common/Modal/ConfirmationModal';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { deliveryAPI } from '../../Api/api';
import { useAppSelector } from '../../store/hooks';
import api from '../../Api/api';
import { getKolkataTime, canBookGig, hasGigPassed, hasStartTimePassed, isWithin15MinutesBeforeStart } from '../../Utils/TimeZoneUtils';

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
  GigsBooking: {
    gigsData?: any;
  };
  CashDeposit: undefined;
};

type GigsBookingNavigationProp = NativeStackNavigationProp<RootStackParamList, 'GigsBooking'>;

interface GigsBookingScreenProps {
  route?: {
    params?: {
      gigsData?: any;
    };
  };
}

const GigsBookingScreen: React.FC<GigsBookingScreenProps> = React.memo(({ route }) => {
  const navigation = useNavigationWithLoading();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { token, isAuthenticated } = useAppSelector((state) => state.auth);

  const [activeTab, setActiveTab] = useState('all');
  const [selectedGigs, setSelectedGigs] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [gigsData, setGigsData] = useState<any>(null);
  const [currentTime, setCurrentTime] = useState(getKolkataTime());
  const [bookedGigsData, setBookedGigsData] = useState<any>(null);
  const [loadingBookedGigs, setLoadingBookedGigs] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedBookingToCancel, setSelectedBookingToCancel] = useState<any>(null);
  const [isCanceling, setIsCanceling] = useState(false);
  const [showCashLimitModal, setShowCashLimitModal] = useState(false);

  // Get gigs data from route params
  React.useEffect(() => {
    if (route?.params?.gigsData) {
      setGigsData(route.params.gigsData);
    }
  }, [route?.params?.gigsData]);

  // Fetch initial data based on active tab
  React.useEffect(() => {
    if (isAuthenticated && token) {
      if (activeTab === 'booked') {
        fetchBookedGigs();
      } else if (!gigsData) {
        fetchAvailableGigs();
      }
    }
  }, [isAuthenticated, token, activeTab]);

  // Update current time every minute (Kolkata timezone)
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(getKolkataTime());
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  // Process gigs data for display
  const processedGigsData = React.useMemo(() => {
    if (!gigsData?.gigs) return {};

    // Group gigs by type and time
    const groupedGigs: any = {};

    gigsData.gigs.forEach((gig: any) => {
      const gigType = gig.gig_type;
      const startTime = new Date(gig.start_time);
      const endTime = new Date(gig.end_time);

      // Check if gig end time has passed using Kolkata timezone
      const hasEnded = hasGigPassed(endTime);

      // Check if start time has passed (current time >= start time)
      const hasStarted = hasStartTimePassed(startTime);

      // Check if less than 15 minutes remain before start OR start time has passed
      // This will be true if: start time passed OR less than 15 min remain
      const isWithin15Minutes = isWithin15MinutesBeforeStart(startTime);

      // Check if gig can be booked (using Kolkata timezone - must be more than 15 min before start)
      const canBook = canBookGig(startTime, endTime, gig.can_book, gig.is_booked);

      const isUpcoming = currentTime < startTime;

      if (!groupedGigs[gigType]) {
        groupedGigs[gigType] = {
          title: gig.gig_type_label,
          icon: gig.gig_type_icon,
          gigs: []
        };
      }

      // Show "Passed" status if:
      // 1. Gig end time has passed, OR
      // 2. Start time has passed (current time >= start time), OR
      // 3. Less than 15 minutes remain before start (booking window closed)
      const showPassed = hasEnded || hasStarted || isWithin15Minutes;

      groupedGigs[gigType].gigs.push({
        id: gig.id.toString(),
        timeRange: `${startTime.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
          timeZone: 'Asia/Kolkata'
        })} - ${endTime.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
          timeZone: 'Asia/Kolkata'
        })}`,
        payRange: gig.rate_range,
        isSelected: false,
        gigData: gig,
        canBook: canBook, // Uses Kolkata timezone check with 15-minute window
        isFeatured: gig.is_featured,
        availableSlots: gig.available_slots,
        capacity: gig.capacity,
        bookingPercentage: gig.booking_percentage,
        minRate: gig.min_rate,
        maxRate: gig.max_rate,
        bonusRate: gig.bonus_rate,
        totalRate: gig.total_rate,
        description: gig.description,
        requirements: gig.requirements,
        hasPassed: showPassed, // Show passed if gig ended OR less than 15 min remain
        isUpcoming,
        startTime,
        endTime,
      });
    });

    // Sort gigs within each type by start time
    Object.keys(groupedGigs).forEach(gigType => {
      groupedGigs[gigType].gigs.sort((a: any, b: any) => {
        return a.startTime.getTime() - b.startTime.getTime();
      });
    });

    return groupedGigs;
  }, [gigsData, currentTime]);

  // Mock gigs data (fallback)
  const mockGigsData = {
    breakfast: {
      title: 'Breakfast Gigs',
      timeRange: '6:00am - 11:00am',
      gigCount: 5,
      icon: 'sunrise',
      gigs: [
        {
          id: '1',
          timeRange: '6:00am - 7:00am',
          payRange: '₹110 - ₹135 per hour',
          isSelected: false,
        },
        {
          id: '2',
          timeRange: '7:00am - 8:00am',
          payRange: '₹55 - ₹80 per hour',
          isSelected: false,
        },
        {
          id: '3',
          timeRange: '8:00am - 9:00am',
          payRange: '₹55 - ₹80 per hour',
          isSelected: false,
        },
        {
          id: '4',
          timeRange: '9:00am - 10:00am',
          payRange: '₹55 - ₹80 per hour',
          isSelected: false,
        },
        {
          id: '5',
          timeRange: '10:00am - 12:00pm',
          payRange: '₹65 - ₹90 per hour',
          isSelected: false,
        },
      ],
    },
    lunch: {
      title: 'Lunch Gigs',
      timeRange: '11:00am - 3:00pm',
      gigCount: 2,
      icon: 'sunny',
      gigs: [
        {
          id: '6',
          timeRange: '11:00am - 12:00pm',
          payRange: '₹75 - ₹100 per hour',
          isSelected: false,
        },
        {
          id: '7',
          timeRange: '12:00pm - 2:00pm',
          payRange: '₹85 - ₹110 per hour',
          isSelected: false,
        },
      ],
    },
  };

  // Fetch booked gigs from API
  const fetchBookedGigs = useCallback(async () => {
    try {
      setLoadingBookedGigs(true);

      // Check if user is authenticated and token exists
      if (!isAuthenticated || !token) {
        showToast('Please login to view your bookings', 'error');
        return;
      }

      const response = await deliveryAPI.getMyBookingsGigs(token);

      if (response.status) {
        setBookedGigsData(response.data);
      } else {
        const message = typeof response.message === 'string' ? response.message : 'Failed to fetch booked gigs';
        showToast(message, 'error');
      }
    } catch (error) {
      console.error('❌ Error fetching booked gigs:', error);
      showToast('Failed to fetch booked gigs. Please try again.', 'error');
    } finally {
      setLoadingBookedGigs(false);
    }
  }, [isAuthenticated, token, showToast]);

  // Fetch available gigs from API
  const fetchAvailableGigs = useCallback(async () => {
    try {
      // Check if user is authenticated and token exists
      if (!isAuthenticated || !token) {
        showToast('Please login to view available gigs', 'error');
        return;
      }

      const response = await deliveryAPI.getAvailableGigs(token);

      if (response.status) {
        setGigsData(response.data);
      } else {
        const message = typeof response.message === 'string' ? response.message : 'Failed to fetch available gigs';
        showToast(message, 'error');
      }
    } catch (error) {
      console.error('❌ Error fetching available gigs:', error);
      showToast('Failed to fetch available gigs. Please try again.', 'error');
    }
  }, [isAuthenticated, token, showToast]);

  const handleTabPress = useCallback((tab: string) => {
    setActiveTab(tab);

    // Fetch data when switching tabs
    if (tab === 'booked') {
      fetchBookedGigs();
    } else if ((tab === 'all' || tab === 'open') && !gigsData) {
      fetchAvailableGigs();
    }
  }, [bookedGigsData, gigsData, fetchBookedGigs, fetchAvailableGigs]);

  const handleGigSelect = useCallback((gigId: string) => {
    setSelectedGigs(prev => {
      if (prev.includes(gigId)) {
        return prev.filter(id => id !== gigId);
      } else {
        return [...prev, gigId];
      }
    });
  }, []);

  // Check cash information before booking
  const checkCashLimit = useCallback(async () => {
    try {
      const response = await api.deliveryAPI.getCashInformation(token);

      if (response.status === 1 && response.data) {
        const cashInfo = response.data;

        // Check if cash exceeds limit (₹2000)
        if (cashInfo.cash_in_hand > 2000) {
          setShowCashLimitModal(true);
          return false;
        }
        return true;
      }
      return true; // Allow booking if API fails
    } catch (error) {
      console.error('Error checking cash limit:', error);
      return true; // Allow booking if check fails
    }
  }, [token]);

  const handleContinue = useCallback(async () => {
    if (selectedGigs.length === 0) {
      showToast('Please select at least one gig', 'warning');
      return;
    }

    try {
      setIsBooking(true);

      // Check if user is authenticated and token exists
      if (!isAuthenticated || !token) {
        showToast('Please login to book gigs', 'error');
        return;
      }

      // Check cash limit before booking
      const canBook = await checkCashLimit();
      if (!canBook) {
        setIsBooking(false);
        return;
      }

      // Book all selected gigs at once
      const result = await deliveryAPI.bookGig(token, selectedGigs);

      if (result.status) {
        showToast(`Successfully booked ${selectedGigs.length} gig(s)!`, 'success');

        // Clear selected gigs
        setSelectedGigs([]);

        // Auto-activate booked tab and refresh data
        setActiveTab('booked');
        await fetchBookedGigs();

        // Stay on the screen, don't navigate back - user can see their booked gigs
      } else {
        // Check if the error message indicates already booked gigs
        const errorMessage = result.message || '';
        const isAlreadyBooked = errorMessage.toLowerCase().includes('already') || 
                               errorMessage.toLowerCase().includes('booked') ||
                               errorMessage.toLowerCase().includes('duplicate') ||
                               errorMessage.toLowerCase().includes('exists');
        
        if (isAlreadyBooked) {
          showToast('One or more of the selected gigs are already booked. Please select different gigs.', 'warning');
        } else {
          showToast(errorMessage || 'Failed to book gigs. Please try again.', 'error');
        }
      }
    } catch (error: any) {
      console.error('❌ Error booking gigs:', error);
      
      // Check if it's a 400 error (typically means already booked or invalid request)
      if (error?.status === 400) {
        // Try to get error message from response
        const errorMessage = error?.errorData?.message || error?.message || '';
        const isAlreadyBooked = errorMessage.toLowerCase().includes('already') || 
                               errorMessage.toLowerCase().includes('booked') ||
                               errorMessage.toLowerCase().includes('duplicate') ||
                               errorMessage.toLowerCase().includes('exists') ||
                               errorMessage.toLowerCase().includes('already booked');
        
        // For 400 errors, assume it's likely an already booked gig issue
        if (isAlreadyBooked) {
          showToast('One or more of the selected gigs are already booked. Please select different gigs.', 'warning');
        } else if (errorMessage) {
          showToast(errorMessage, 'error');
        } else {
          // Default message for 400 errors - likely already booked
          showToast('One or more of the selected gigs are already booked. Please select different gigs.', 'warning');
        }
      } else {
        // Check if error message indicates already booked
        const errorMessage = error instanceof Error ? error.message : String(error);
        const isAlreadyBooked = errorMessage.toLowerCase().includes('already') || 
                               errorMessage.toLowerCase().includes('booked') ||
                               errorMessage.toLowerCase().includes('duplicate') ||
                               errorMessage.toLowerCase().includes('exists');
        
        if (isAlreadyBooked) {
          showToast('One or more of the selected gigs are already booked. Please select different gigs.', 'warning');
        } else {
          showToast('Failed to book gigs. Please try again.', 'error');
        }
      }
    } finally {
      setIsBooking(false);
    }
  }, [selectedGigs, showToast, isAuthenticated, token, deliveryAPI, navigation, route, checkCashLimit]);

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleCancelGig = useCallback((gig: any) => {
    setSelectedBookingToCancel(gig);
    setShowCancelModal(true);
  }, []);

  const handleConfirmCancel = useCallback(async () => {
    if (!selectedBookingToCancel || !isAuthenticated || !token) {
      showToast('Missing booking information. Please try again.', 'error');
      return;
    }

    // Validate bookingId
    const bookingId = selectedBookingToCancel.bookingId;
    if (!bookingId) {
      console.error('❌ Booking ID is missing:', selectedBookingToCancel);
      showToast('Invalid booking ID. Please try again.', 'error');
      return;
    }

    try {
      setIsCanceling(true);
      const result = await deliveryAPI.cancelGigBooking(token, bookingId);

      if (result.status === 1 || result.status === true) {
        showToast('Gig booking cancelled successfully!', 'success');

        // Ensure we're on the booked tab
        setActiveTab('booked');

        // Refresh the booked gigs data
        await fetchBookedGigs();

        // Close modal
        setShowCancelModal(false);
        setSelectedBookingToCancel(null);
      } else {
        const errorMessage = result.message || 'Failed to cancel gig booking. Please try again.';
        console.error('❌ Cancel gig failed:', result);
        showToast(errorMessage, 'error');
      }
    } catch (error: any) {
      console.error('❌ Error cancelling gig booking:', error);
      const errorMessage = error?.message || 'Failed to cancel gig booking. Please try again.';
      showToast(errorMessage, 'error');
    } finally {
      setIsCanceling(false);
    }
  }, [selectedBookingToCancel, isAuthenticated, token, showToast, fetchBookedGigs]);

  const handleCancelModalClose = useCallback(() => {
    setShowCancelModal(false);
    setSelectedBookingToCancel(null);
  }, []);

  const handleCashLimitModalClose = useCallback(() => {
    setShowCashLimitModal(false);
  }, []);

  const handleNavigateToCashDeposit = useCallback(() => {
    setShowCashLimitModal(false);
    navigation.navigate('CashDeposit');
  }, [navigation]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);

    const refreshPromises = [];

    if (activeTab === 'booked') {
      // Refresh booked gigs
      refreshPromises.push(fetchBookedGigs());
    } else {
      // Refresh available gigs for all/open tabs
      refreshPromises.push(fetchAvailableGigs());
    }

    Promise.all(refreshPromises).finally(() => {
      setRefreshing(false);
    });
  }, [activeTab, fetchBookedGigs, fetchAvailableGigs, showToast]);

  const getTabStyle = (tab: string) => {
    const isActive = activeTab === tab;
    return {
      backgroundColor: isActive ? theme.colors.primary : 'transparent',
      borderColor: theme.colors.primary,
    };
  };

  const getTabTextStyle = (tab: string) => {
    const isActive = activeTab === tab;
    return {
      color: isActive ? (isDark ? theme.colors.onSurface : COLORS.white) : theme.colors.primary,
    };
  };

  const getGigIconColor = (category: string) => {
    return category === 'breakfast' ? COLORS.yellow : COLORS.orange;
  };

  const getGigIconName = (category: string): 'sunny' => {
    return 'sunny';
  };

  // Define gig type order (fallback for when time sorting is not available)
  const gigTypeOrder = ['breakfast', 'lunch', 'dinner', 'evening', 'night'];

  // Process booked gigs data for display
  const processedBookedGigsData = React.useMemo(() => {
    if (!bookedGigsData?.bookings) return {};

    // Group booked gigs by type
    const groupedGigs: any = {};

    bookedGigsData.bookings.forEach((booking: any) => {
      // Skip if booking data is incomplete
      if (!booking || !booking.gig_type || !booking.booking_id) {
        console.warn('Skipping incomplete booking data:', booking);
        return;
      }

      const gigType = booking.gig_type.toLowerCase();

      if (!groupedGigs[gigType]) {
        groupedGigs[gigType] = {
          title: booking.gig_type,
          icon: booking.gig_type_icon || '📅',
          gigs: []
        };
      }

      // Create date object for time comparison - API returns ISO format
      const startTime = booking.start_time ? new Date(booking.start_time) : new Date();
      const endTime = booking.end_time ? new Date(booking.end_time) : new Date();

      // Check if booking has passed using Kolkata timezone
      const hasPassed = hasGigPassed(endTime);

      groupedGigs[gigType].gigs.push({
        id: booking.booking_id.toString(),
        timeRange: `${startTime.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
          timeZone: 'Asia/Kolkata'
        })} - ${endTime.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
          timeZone: 'Asia/Kolkata'
        })}`,
        payRange: booking.rate_range || 'N/A',
        isSelected: false,
        gigData: booking,
        canBook: false, // Booked gigs cannot be booked again
        isFeatured: false,
        availableSlots: 0,
        capacity: 0,
        bookingPercentage: 0,
        minRate: 0,
        maxRate: 0,
        bonusRate: booking.bonus_rate ? parseFloat(booking.bonus_rate.replace('₹', '')) : 0,
        totalRate: booking.total_potential ? parseFloat(booking.total_potential.replace('₹', '')) : 0,
        description: booking.description || '',
        requirements: booking.requirements || '',
        hasPassed,
        isUpcoming: !hasPassed,
        startTime,
        endTime,
        bookingId: booking.booking_id,
        status: booking.status || 'unknown',
        canCancel: true, // TEMPORARY: Force all to be cancellable for testing
        // canCancel: booking.can_cancel === true || booking.can_cancel === 'true' || booking.can_cancel === 1,
        cityName: booking.city_name || '',
        bookingTime: booking.booking_time || '',
      });

      const processedCanCancel = booking.can_cancel === true || booking.can_cancel === 'true' || booking.can_cancel === 1;

    });

    // Sort booked gigs within each type by start time
    Object.keys(groupedGigs).forEach(gigType => {
      groupedGigs[gigType].gigs.sort((a: any, b: any) => {
        return a.startTime.getTime() - b.startTime.getTime();
      });
    });

    return groupedGigs;
  }, [bookedGigsData, currentTime]);

  // Filter gigs based on active tab
  const getFilteredGigs = () => {
    // Use booked gigs data for booked tab
    if (activeTab === 'booked') {
      return processedBookedGigsData;
    }

    if (!processedGigsData || Object.keys(processedGigsData).length === 0) return {};

    const filteredGigs: any = {};

    // Sort gig types by the earliest gig start time within each type
    const sortedGigTypes = Object.entries(processedGigsData).sort(([, aData], [, bData]) => {
      const aDataTyped = aData as any;
      const bDataTyped = bData as any;
      const aEarliestTime = aDataTyped.gigs.length > 0 ?
        Math.min(...aDataTyped.gigs.map((gig: any) => gig.startTime.getTime())) :
        Infinity;
      const bEarliestTime = bDataTyped.gigs.length > 0 ?
        Math.min(...bDataTyped.gigs.map((gig: any) => gig.startTime.getTime())) :
        Infinity;

      return aEarliestTime - bEarliestTime;
    });

    sortedGigTypes.forEach(([gigType, gigTypeData]: [string, any]) => {
      let filteredGigsList = gigTypeData.gigs;

      if (activeTab === 'open') {
        // Show only upcoming gigs (not passed)
        filteredGigsList = gigTypeData.gigs.filter((gig: any) => !gig.hasPassed);
      }
      // 'all' tab shows all gigs

      if (filteredGigsList.length > 0) {
        filteredGigs[gigType] = {
          ...gigTypeData,
          gigs: filteredGigsList
        };
      }
    });

    return filteredGigs;
  };

  const filteredGigsData = getFilteredGigs();

  return (
    <View style={[styles.container, { paddingTop: top, paddingBottom: bottom, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

      {/* Custom Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
        <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
          <Ionicons name="arrow-back" size={moderateScale(20)} color={theme.colors.onSurface} />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: theme.colors.onSurface }]}>
          Gigs, {gigsData?.today_date ?
            new Date(gigsData.today_date.split('/').reverse().join('-')).toLocaleDateString('en-US', {
              day: 'numeric',
              month: 'short'
            }) :
            'Loading...'
          }
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      {/* Tab Navigation */}
      <View style={[styles.tabContainer, { backgroundColor: theme.colors.surface }]}>
        <TouchableOpacity
          style={[styles.tab, getTabStyle('all')]}
          onPress={() => handleTabPress('all')}
        >
          <Text style={[styles.tabText, getTabTextStyle('all')]}>All</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, getTabStyle('open')]}
          onPress={() => handleTabPress('open')}
        >
          <Text style={[styles.tabText, getTabTextStyle('open')]}>Open</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, getTabStyle('booked')]}
          onPress={() => handleTabPress('booked')}
        >
          <Text style={[styles.tabText, getTabTextStyle('booked')]}>Booked</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[{ paddingBottom: bottom + verticalScale(100) }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {/* Dynamic Gigs Sections */}
        {Object.keys(filteredGigsData).length > 0 ? (
          Object.entries(filteredGigsData)
            .sort(([, aData], [, bData]) => {
              // Sort by earliest gig time within each type
              const aDataTyped = aData as any;
              const bDataTyped = bData as any;
              const aEarliestTime = aDataTyped.gigs.length > 0 ?
                Math.min(...aDataTyped.gigs.map((gig: any) => gig.startTime.getTime())) :
                Infinity;
              const bEarliestTime = bDataTyped.gigs.length > 0 ?
                Math.min(...bDataTyped.gigs.map((gig: any) => gig.startTime.getTime())) :
                Infinity;

              return aEarliestTime - bEarliestTime;
            })
            .map(([gigType, gigTypeData]) => {
              const gigTypeDataTyped = gigTypeData as any;
              return (
                <View key={gigType} style={styles.gigSection}>
                  <View style={[styles.sectionHeader, { backgroundColor: theme.colors.primary }]}>
                    <View style={styles.sectionHeaderLeft}>
                      <Text style={[styles.sectionTitle, { color: isDark ? theme.colors.onSurface : COLORS.white }]}>
                        {gigTypeDataTyped.title}
                      </Text>
                      <Text style={[styles.sectionSubtitle, { color: isDark ? theme.colors.onSurface : COLORS.white }]}>
                        {gigTypeDataTyped.gigs.length} Gigs Available
                      </Text>
                    </View>
                    <View style={styles.sectionIcon}>
                      <Text style={styles.gigTypeIcon}>{gigTypeDataTyped.icon}</Text>
                    </View>
                  </View>

                  {gigTypeDataTyped.gigs.map((gig: any) => {

                    return (
                      <TouchableOpacity
                        key={gig.id}
                        style={[
                          styles.gigItem,
                          {
                            backgroundColor: activeTab === 'booked'
                              ? (isDark ? theme.colors.surface : COLORS.white)
                              : selectedGigs.includes(gig.id)
                                ? theme.colors.primaryContainer
                                : theme.colors.surface,
                            opacity: activeTab === 'booked' ? 1 : (gig.canBook ? 1 : 0.5),
                            borderLeftWidth: gig.hasPassed ? 4 : selectedGigs.includes(gig.id) ? 4 : 0,
                            borderLeftColor: gig.hasPassed ? COLORS.gray400 : selectedGigs.includes(gig.id) ? theme.colors.primary : 'transparent',
                            borderWidth: activeTab === 'booked' && !isDark ? 1 : 0,
                            borderColor: activeTab === 'booked' && !isDark ? COLORS.gray200 : 'transparent',
                          }
                        ]}
                        onPress={() => {
                          if (activeTab === 'booked' && gig.canCancel) {
                            handleCancelGig(gig);
                          } else if (gig.canBook) {
                            handleGigSelect(gig.id);
                          }
                        }}
                        activeOpacity={gig.canBook || (activeTab === 'booked' && gig.canCancel) ? 0.7 : 1}
                        disabled={!gig.canBook && !(activeTab === 'booked' && gig.canCancel)}
                      >
                        <View style={styles.gigItemLeft}>
                          <View style={styles.gigTimeContainer}>
                            <Text style={[
                              styles.gigTimeRange,
                              {
                                color: activeTab === 'booked'
                                  ? (isDark ? theme.colors.onSurface : COLORS.gray800)
                                  : selectedGigs.includes(gig.id)
                                    ? theme.colors.onPrimaryContainer
                                    : theme.colors.onSurface
                              }
                            ]}>
                              {gig.timeRange}
                            </Text>
                            <View style={styles.badgeContainer}>
                              {gig.isFeatured && (
                                <View style={styles.featuredBadge}>
                                  <Text style={styles.featuredText}>⭐ Featured</Text>
                                </View>
                              )}
                              {gig.hasPassed && (
                                <View style={styles.passedBadge}>
                                  <Text style={styles.passedText}>⏰ Passed</Text>
                                </View>
                              )}
                              {gig.is_booked && (
                                <View style={styles.bookedBadge}>
                                  <Text style={styles.bookedText}>✅ Booked</Text>
                                </View>
                              )}
                            </View>
                          </View>
                          <Text style={[
                            styles.gigPayRange,
                            {
                              color: activeTab === 'booked'
                                ? (isDark ? theme.colors.onSurfaceVariant : COLORS.gray600)
                                : selectedGigs.includes(gig.id)
                                  ? theme.colors.onPrimaryContainer
                                  : theme.colors.onSurfaceVariant
                            }
                          ]}>
                            {gig.payRange}
                          </Text>

                          <View style={styles.gigStats}>
                            {activeTab === 'booked' ? (
                              <>
                                <Text style={[
                                  styles.gigStatText,
                                  { color: isDark ? theme.colors.onSurfaceVariant : COLORS.gray600 }
                                ]}>
                                  Status: {gig.status}
                                </Text>
                                {gig.cityName && (
                                  <Text style={[
                                    styles.gigStatText,
                                    { color: isDark ? theme.colors.onSurfaceVariant : COLORS.gray600 }
                                  ]}>
                                    {gig.cityName}
                                  </Text>
                                )}
                              </>
                            ) : (
                              <>
                                <Text style={[
                                  styles.gigStatText,
                                  { color: selectedGigs.includes(gig.id) ? theme.colors.onPrimaryContainer : theme.colors.onSurfaceVariant }
                                ]}>
                                  Available: {gig.availableSlots}/{gig.capacity} slots
                                </Text>
                                {gig.bonusRate > 0 && (
                                  <Text style={[styles.bonusText, { color: COLORS.green }]}>
                                    +₹{gig.bonusRate} bonus
                                  </Text>
                                )}
                              </>
                            )}
                          </View>
                        </View>
                        <View style={styles.gigItemRight}>
                          {activeTab === 'booked' ? (
                            <TouchableOpacity
                              style={styles.bookedGigIcon}
                              onPress={() => {
                                if (gig.canCancel) {
                                  handleCancelGig(gig);
                                }
                              }}
                              disabled={!gig.canCancel}
                            >
                              <Ionicons
                                name={gig.canCancel ? 'close-circle' : (gig.status === 'booked' ? 'checkmark-circle' : 'time')}
                                size={moderateScale(20)}
                                color={gig.canCancel ? COLORS.red500 : (gig.status === 'booked' ? COLORS.green : COLORS.orange)}
                              />
                              {gig.canCancel && (
                                <Text style={[styles.cancelHintText, { color: COLORS.red500 }]}>
                                  Tap to cancel
                                </Text>
                              )}
                              {/* Debug: Show canCancel status */}
                              <Text style={[styles.cancelHintText, { color: COLORS.gray500, fontSize: moderateScale(8) }]}>
                                Cancel: {gig.canCancel ? 'YES' : 'NO'}
                              </Text>
                            </TouchableOpacity>
                          ) : gig.canBook ? (
                            <View style={[
                              styles.checkbox,
                              {
                                backgroundColor: selectedGigs.includes(gig.id) ? theme.colors.primary : 'transparent',
                                borderColor: theme.colors.outline,
                              }
                            ]}>
                              {selectedGigs.includes(gig.id) && (
                                <Ionicons name="checkmark" size={moderateScale(16)} color={theme.colors.surface} />
                              )}
                            </View>
                          ) : (
                            <Ionicons name="lock-closed" size={moderateScale(20)} color={COLORS.gray500} />
                          )}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              );
            })
        ) : (
          <View style={[styles.emptyStateContainer, { alignItems: 'center', paddingVertical: verticalScale(SPACING.xl) }]}>
            {activeTab === 'booked' && loadingBookedGigs ? (
              <View style={styles.loadingContainer}>
                <Text style={[styles.loadingText, { color: theme.colors.onSurface }]}>
                  Loading your bookings...
                </Text>
              </View>
            ) : (
              <>
                <Image
                  source={require('../../../assets/images/booking-not-found.png')}
                  style={styles.emptyStateImage}
                  resizeMode="contain"
                />
                <Text style={[styles.emptyStateTitle, { color: theme.colors.onSurface }]}>
                  {activeTab === 'open' ? 'No upcoming gigs available' :
                    activeTab === 'booked' ? 'No bookings found' :
                      'No gigs available'}
                </Text>
                <Text style={[styles.emptyStateSubtitle, { color: theme.colors.onSurfaceVariant }]}>
                  {activeTab === 'open' ? 'Check back later for new opportunities' :
                    activeTab === 'booked' ? 'Your bookings will appear here' :
                      'Check back later for new opportunities'}
                </Text>
              </>
            )}
          </View>
        )}
      </ScrollView>

      {/* Continue Button - Only show for available gigs, not booked tab */}
      {activeTab !== 'booked' && (
        <View style={[styles.continueButtonContainer, { backgroundColor: theme.colors.surface }]}>
          <TouchableOpacity
            style={[
              styles.continueButton,
              {
                backgroundColor: selectedGigs.length > 0 && !isBooking ? theme.colors.primary : theme.colors.outline,
                opacity: selectedGigs.length > 0 && !isBooking ? 1 : 0.6,
              }
            ]}
            onPress={handleContinue}
            activeOpacity={selectedGigs.length > 0 && !isBooking ? 0.8 : 1}
            disabled={selectedGigs.length === 0 || isBooking}
          >
            <Text style={[
              styles.continueButtonText,
              {
                color: selectedGigs.length > 0 && !isBooking ?
                  (isDark ? theme.colors.onSurface : COLORS.white) :
                  theme.colors.onSurfaceVariant
              }
            ]}>
              {isBooking ? 'Booking...' : `Continue ${selectedGigs.length > 0 ? `(${selectedGigs.length})` : ''}`}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Confirmation Modal for Canceling Gigs */}
      <ConfirmationModal
        visible={showCancelModal}
        onClose={handleCancelModalClose}
        onConfirm={handleConfirmCancel}
        title="Cancel Gig Booking"
        message={`Are you sure you want to cancel this gig booking?\n\nThis action cannot be undone and you may lose potential earnings.`}
        confirmText="Yes, Cancel"
        cancelText="Keep Booking"
        type="warning"
        icon="AlertTriangle"
        loading={isCanceling}
        confirmButtonColor={COLORS.red500}
      />

      {/* Cash Limit Modal */}
      <ConfirmationModal
        visible={showCashLimitModal}
        onClose={handleCashLimitModalClose}
        onConfirm={handleNavigateToCashDeposit}
        title="Cash Limit Exceeded"
        message={`Your cash in hand exceeds the limit of ₹2,000.\n\nTo continue booking gigs, please deposit your excess cash first.\n\nThis helps maintain proper cash flow and ensures smooth operations.`}
        confirmText="Deposit Cash Now"
        cancelText="Cancel"
        type="warning"
        icon="AlertTriangle"
        confirmButtonColor={COLORS.orange}
      />

    </View>
  );
});

GigsBookingScreen.displayName = 'GigsBookingScreen';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightBlue,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  backButton: {
    padding: scale(SPACING.xs),
    marginRight: scale(SPACING.sm),
  },
  headerTitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    flex: 1,
    textAlign: 'left',
  },
  headerSpacer: {
    width: moderateScale(40),
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    gap: scale(SPACING.sm),
  },
  tab: {
    flex: 1,
    paddingVertical: verticalScale(SPACING.sm),
    paddingHorizontal: moderateScale(SPACING.md),
    borderRadius: moderateScale(20),
    borderWidth: 1,
    alignItems: 'center',
  },
  tabText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
  },
  scrollView: {
    flex: 1,
  },
  gigSection: {
    marginBottom: verticalScale(SPACING.sm),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    marginHorizontal: moderateScale(SPACING.md),
    marginBottom: verticalScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
  },
  sectionHeaderLeft: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.bold,
    marginBottom: verticalScale(SPACING.xs),
  },
  sectionSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.medium,
  },
  sectionIcon: {
    padding: scale(SPACING.xs),
  },
  gigItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    marginHorizontal: moderateScale(SPACING.md),
    marginBottom: verticalScale(SPACING.xs),
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.sm,
  },
  gigItemLeft: {
    flex: 1,
  },
  gigTimeRange: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    marginBottom: verticalScale(SPACING.xs),
  },
  gigPayRange: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.normal,
  },
  gigItemRight: {
    padding: scale(SPACING.xs),
  },
  checkbox: {
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(4),
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  continueButtonContainer: {
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  continueButton: {
    paddingVertical: verticalScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  continueButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.bold,
  },
  gigTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(SPACING.xs),
  },
  featuredBadge: {
    backgroundColor: COLORS.yellow,
    paddingHorizontal: moderateScale(SPACING.xs),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(10),
  },
  featuredText: {
    fontSize: moderateScale(10),
    fontWeight: FONTS.weight.bold,
    color: COLORS.gray900,
  },
  gigStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gigStatText: {
    fontSize: moderateScale(10),
    fontWeight: FONTS.weight.medium,
  },
  bonusText: {
    fontSize: moderateScale(10),
    fontWeight: FONTS.weight.bold,
  },
  gigTypeIcon: {
    fontSize: moderateScale(24),
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'flex-start',
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: scale(SPACING.xs),
  },
  passedBadge: {
    backgroundColor: COLORS.gray400,
    paddingHorizontal: moderateScale(SPACING.xs),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(10),
  },
  passedText: {
    fontSize: moderateScale(10),
    fontWeight: FONTS.weight.bold,
    color: COLORS.gray900,
  },
  bookedBadge: {
    backgroundColor: COLORS.green,
    paddingHorizontal: moderateScale(SPACING.xs),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(10),
  },
  bookedText: {
    fontSize: moderateScale(10),
    fontWeight: FONTS.weight.bold,
    color: COLORS.white,
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: moderateScale(SPACING.lg),
    paddingVertical: verticalScale(SPACING.xl * 2),
  },
  emptyStateImage: {
    width: wp('60%'),
    height: hp('25%'),
    marginBottom: verticalScale(SPACING.lg),
  },
  emptyStateTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.bold,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  emptyStateSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.normal,
    textAlign: 'center',
    lineHeight: moderateScale(20),
  },
  bookedGigIcon: {
    padding: scale(SPACING.xs),
    alignItems: 'center',
  },
  cancelHintText: {
    fontSize: moderateScale(8),
    fontWeight: FONTS.weight.medium,
    textAlign: 'center',
    marginTop: verticalScale(2),
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(SPACING.xl),
  },
  loadingText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
  },
});

export default GigsBookingScreen;
