import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Image,
  Linking,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import SwipeButton from 'rn-swipe-button';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS, COMPANY } from '../../Constants/constants';
import { useToast, CommonHeader } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { useLiveTracking } from '../../Contexts/LiveTrackingContext';
import { useAppSelector } from '../../store/hooks';
import api from '../../Api/api';
import Geolocation from 'react-native-geolocation-service';
import { GoogleMapsUtils } from '../../Config/config';
import ReachedStoreService from '../../Services/ReachedStoreService';
import OrderStorageService from '../../Services/OrderStorageService';
import StorageUtilityService from '../../Services/StorageUtilityService';

type RootStackParamList = {
  UserDetails: {
    orderId: number;
    customerInfo?: {
      user_id: number;
      name: string;
      mobile: string;
      profile_photo?: string;
      address: string;
      latitude: string;
      longitude: string;
      distance_from_seller?: string;
    };
    deliveryStatus?: string;
  };
  OrderDetails: {
    orderId: number;
  };
  StoreDetails: {
    orderId: number;
  };
  OrderItems: {
    items: any[];
  };
};

type UserDetailsRouteProp = RouteProp<RootStackParamList, 'UserDetails'>;

const UserDetailsScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const route = useRoute<UserDetailsRouteProp>();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { token } = useAppSelector((state) => state.auth);
  const { isTracking, currentLocation, startTracking, stopTracking, updateOrderStatus } = useLiveTracking();

  const [refreshing, setRefreshing] = useState(false);
  const [orderData, setOrderData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [myCurrentLocation, setMyCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [eta, setEta] = useState<string>('');
  const [mapUrl, setMapUrl] = useState<string>('');
  const [mapZoom, setMapZoom] = useState<number>(13);
  const [hasReachedCustomer, setHasReachedCustomer] = useState(false);

  // Slidable button states for reached customer - using rn-swipe-button
  const { width: screenWidth } = Dimensions.get('window');
  const buttonWidth = screenWidth - wp('10%');
  const [isProcessingReached, setIsProcessingReached] = useState(false);

  // Get order ID and customer info from route params
  const orderId = route.params?.orderId;
  const customerInfoFromParams = route.params?.customerInfo;
  const deliveryStatusFromParams = route.params?.deliveryStatus;

  // Fetch order details - Get from localStorage only
  const fetchOrderDetails = useCallback(async () => {
    if (!orderId) {
      console.warn('Missing orderId:', { orderId });
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      // Check OrderStorageService for order data
      const orderStorageData = await OrderStorageService.getAcceptedOrder(orderId);

      if (orderStorageData && orderStorageData.data) {
        const orderData = orderStorageData.data;
        const orderStatus = orderStorageData.order_status;

        // If order has been picked up, show customer info
        if (orderStatus === 'picked_up') {
          // Handle both old and new response formats
          // New format: orderData contains { order_id, delivery_status, pickup_video, customer }
          // Old format: orderData might have customer directly
          const customerInfo = orderData.customer || null;         

          if (customerInfo) {
            setOrderData({
              user: customerInfo,
              order: { status_id: '5' }
            });
            setLoading(false);
            return;
          } else {
            // Log for debugging if customer info is missing
            console.warn('UserDetailsScreen: Customer info not found in picked_up data:', {
              orderDataKeys: Object.keys(orderData || {}),
              orderData: orderData,
            });
          }
        }

        // If order hasn't been picked up yet, navigate to OrderDetailsScreen
        if (orderStatus === 'reached_store') {
          navigation.navigate('OrderDetails', { orderId });
          setLoading(false);
          return;
        }

        // If order is still accepted, navigate to StoreDetailsScreen
        if (orderStatus === 'accepted') {
          navigation.navigate('StoreDetails', { orderId });
          setLoading(false);
          return;
        }
      }

      // If order not found in local storage, show empty state
      setLoading(false);
    } catch (error: any) {
      showToast('Error loading order details', 'error');
      setLoading(false);
    }
  }, [orderId, navigation]);

  useEffect(() => {
    fetchOrderDetails();
    getCurrentLocation();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrderDetails();
    setRefreshing(false);
  };

  const handleCall = (phoneNumber: string, countryCode: string = '') => {
    const phone = countryCode ? `${countryCode}${phoneNumber}` : phoneNumber;
    Linking.openURL(`tel:${phone}`);
  };

  // Get current location
  const getCurrentLocation = useCallback(() => {
    Geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setMyCurrentLocation({ latitude, longitude });
      },
      (error) => {
        showToast('Error getting location', 'error');
        showToast('Unable to get current location', 'warning');
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      }
    );
  }, [showToast]);

  // Calculate ETA based on distance
  const calculateETA = useCallback((destinationLat: string, destinationLng: string) => {
    if (!myCurrentLocation) {
      const distance = orderData?.distances?.to_user || orderData?.distances?.to_customer || 0;
      if (distance > 0) {
        const approximateMinutes = Math.round(distance * 2);
        const etaText = `${approximateMinutes} mins`;
        setEta(etaText);
        return etaText;
      }
      return null;
    }

    try {
      const R = 6371;
      const dLat = (parseFloat(destinationLat) - myCurrentLocation.latitude) * Math.PI / 180;
      const dLon = (parseFloat(destinationLng) - myCurrentLocation.longitude) * Math.PI / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(myCurrentLocation.latitude * Math.PI / 180) * Math.cos(parseFloat(destinationLat) * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distance = R * c;

      const averageSpeed = 30;
      const timeInHours = distance / averageSpeed;
      const timeInMinutes = Math.round(timeInHours * 60);

      let etaText;
      if (timeInMinutes < 60) {
        etaText = `${timeInMinutes} mins`;
      } else {
        const hours = Math.floor(timeInMinutes / 60);
        const minutes = timeInMinutes % 60;
        etaText = minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
      }

      setEta(etaText);
      return etaText;
    } catch (error) {
      showToast('Error calculating ETA', 'error');
      const distance = orderData?.distances?.to_user || orderData?.distances?.to_customer || 0;
      if (distance > 0) {
        const approximateMinutes = Math.round(distance * 2);
        const etaText = `${approximateMinutes} mins`;
        setEta(etaText);
        return etaText;
      }
      return null;
    }
  }, [myCurrentLocation, orderData]);

  // Generate map URL with delivery boy and user locations
  const generateMapUrl = useCallback(async () => {
    const activeUserInfo = orderData?.user;
    if (!myCurrentLocation || !activeUserInfo?.latitude || !activeUserInfo?.longitude) {
      return;
    }

    const userLat = parseFloat(activeUserInfo.latitude);
    const userLng = parseFloat(activeUserInfo.longitude);

    try {
      const mapUrl = await GoogleMapsUtils.generateDeliveryMapUrlWithRoute({
        deliveryBoyLocation: { lat: myCurrentLocation.latitude, lng: myCurrentLocation.longitude },
        shopLocation: { lat: userLat, lng: userLng },
        zoom: mapZoom,
        deliveryBoyIconSize: 'small',
        shopMarkerSize: 'normal',
        showRoute: true,
        mapSize: { width: 800, height: 600 }
      });

      setMapUrl(mapUrl);
    } catch (error) {
      console.error('Error generating map URL:', error);
      // Fallback to simple map without route
      const fallbackUrl = GoogleMapsUtils.generateDeliveryMapUrl({
        deliveryBoyLocation: { lat: myCurrentLocation.latitude, lng: myCurrentLocation.longitude },
        shopLocation: { lat: userLat, lng: userLng },
        zoom: mapZoom,
        deliveryBoyIconSize: 'small',
        shopMarkerSize: 'normal',
        showRoute: false,
        mapSize: { width: 800, height: 600 }
      });
      setMapUrl(fallbackUrl);
    }
  }, [myCurrentLocation, orderData, mapZoom]);

  useEffect(() => {
    const activeUserInfo = orderData?.user;
    if (activeUserInfo?.latitude && activeUserInfo?.longitude) {
      calculateETA(activeUserInfo.latitude, activeUserInfo.longitude);
      generateMapUrl();
    }
  }, [myCurrentLocation, orderData, calculateETA, generateMapUrl]);

  const handleNavigate = (latitude: string, longitude: string) => {
    getCurrentLocation();
    const etaTime = calculateETA(latitude, longitude);
    const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`;
    Linking.openURL(url);
    if (etaTime) {
      showToast(`Estimated arrival time: ${etaTime}`, 'info');
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleSupportPress = () => {
    Linking.openURL(`tel:${COMPANY.phone}`);
  };

  const handleHelpPress = () => {
    navigation.navigate('HelpCenter' as never);
  };

  // Handle reached customer
  const handleReachedCustomer = async () => {
    if (!orderId || isProcessingReached || hasReachedCustomer || !token) return;

    setIsProcessingReached(true);

    try {
      const response = await api.deliveryAPI.reachedCustomer(token, orderId);

      if (response.status === 1 || response.status === true) {
        const message = typeof response.message === 'string' ? response.message : 'Reached customer location!';
        showToast(message, 'success');
        setHasReachedCustomer(true);

        // Update order status in local storage
        if (response.data || response.message) {
          try {
            // Update order_status to "reached_customer" and save response data
            const responseData = response.data || response.message;
            await OrderStorageService.saveReachedCustomerResponse(orderId, responseData);
            // Verify data was stored
            const allStorageData = await StorageUtilityService.getAllStorageData();
           
          } catch (error) {
            showToast('Error updating order status in storage', 'error');
          }
        }

        // Call getReachedCustomerTrip API
        try {
          await api.deliveryAPI.getReachedCustomerTrip(token, orderId);
         
        } catch (error) {
          showToast('Error calling getReachedCustomerTrip', 'error');
        }

        // Update live tracking status
        if (updateOrderStatus) {
          updateOrderStatus('6'); // Status 6 = Delivered/Reached Customer
        }

        // Navigate to ProductVerificationScreen after a short delay
        setTimeout(() => {
          navigation.navigate('ProductVerification', { orderId });
        }, 500);
      } else {
        const message = typeof response.message === 'string' ? response.message : 'Failed to mark as reached';
        showToast(message, 'error');
      }
    } catch (error) {
      showToast('Error marking as reached customer', 'error');
      showToast('Failed to mark as reached customer', 'error');
    } finally {
      setIsProcessingReached(false);
    }
  };

  // Swipe button handler - using rn-swipe-button library

  // Reset state when order data changes
  useEffect(() => {
    if (orderData) {
      setHasReachedCustomer(false);
    }
  }, [orderData]);

  if (loading && !orderData) {
    return (
      <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
        <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />
        <CommonHeader
          title="User Details"
          onBackPress={handleBack}
          showBackButton={true}
          rightComponent={
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.headerActionButton} onPress={handleHelpPress}>
                <Ionicons name="help-circle-outline" size={moderateScale(22)} color={isDark ? COLORS.white : COLORS.black} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.headerActionButton} onPress={handleSupportPress}>
                <Ionicons name="call-outline" size={moderateScale(22)} color={isDark ? COLORS.white : COLORS.black} />
              </TouchableOpacity>
            </View>
          }
        />
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: theme.colors.onSurface }]}>Loading user details...</Text>
        </View>
      </View>
    );
  }

  if (!orderData) {
    return (
      <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
        <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />
        <CommonHeader
          title="User Details"
          onBackPress={handleBack}
          showBackButton={true}
          rightComponent={
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.headerActionButton} onPress={handleHelpPress}>
                <Ionicons name="help-circle-outline" size={moderateScale(22)} color={isDark ? COLORS.white : COLORS.black} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.headerActionButton} onPress={handleSupportPress}>
                <Ionicons name="call-outline" size={moderateScale(22)} color={isDark ? COLORS.white : COLORS.black} />
              </TouchableOpacity>
            </View>
          }
        />
        <View style={styles.emptyContainer}>
          <Ionicons name="receipt-outline" size={moderateScale(64)} color={COLORS.gray300} />
          <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>No user details available</Text>
        </View>
      </View>
    );
  }

  // Use customer info from orderData (from localStorage)
  const userInfo = orderData?.user || {};
  const distances = orderData?.distances || {};

  // Map customer info from API response format to expected format
  const mappedUserInfo = userInfo;

  return (
    <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />
      <CommonHeader
        title="User Details"
        onBackPress={handleBack}
        showBackButton={true}
        rightComponent={
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerActionButton} onPress={handleHelpPress}>
              <Ionicons name="help-circle-outline" size={moderateScale(22)} color={isDark ? COLORS.white : COLORS.black} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerActionButton} onPress={handleSupportPress}>
              <Ionicons name="call-outline" size={moderateScale(22)} color={isDark ? COLORS.white : COLORS.black} />
            </TouchableOpacity>
          </View>
        }
      />

      {/* Map Section - 60% of screen */}
      <View style={styles.mapContainer}>
        {mapUrl ? (
          <Image
            source={{ uri: mapUrl }}
            style={styles.mapImage}
            resizeMode="cover"
          />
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

        {/* Map Controls */}
        <View style={styles.mapControls}>
          <TouchableOpacity
            style={styles.mapControlButton}
            onPress={() => setMapZoom(prev => Math.min(prev + 1, 20))}
          >
            <Ionicons name="add" size={moderateScale(20)} color={COLORS.white} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.mapControlButton}
            onPress={() => setMapZoom(prev => Math.max(prev - 1, 1))}
          >
            <Ionicons name="remove" size={moderateScale(20)} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </View>

      {/* User Details Section - 40% of screen */}
      <View style={[styles.storeDetailsContainer, { backgroundColor: theme.colors.surface }]}>
        <ScrollView
          style={styles.storeDetailsScroll}
          contentContainerStyle={[{ paddingBottom: bottom + verticalScale(SPACING.md) }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
          }
        >
          {/* User Info Card */}
          <View style={[styles.storeInfoCard, { backgroundColor: isDark ? theme.colors.surface : COLORS.white }]}>
            <View style={styles.storeHeader}>
              <View style={styles.storeIconContainer}>
                {mappedUserInfo.profile_photo ? (
                  <Image source={{ uri: mappedUserInfo.profile_photo }} style={styles.storeIcon} />
                ) : (
                  <Ionicons name="person" size={moderateScale(24)} color={COLORS.white} />
                )}
              </View>
              <View style={styles.storeInfo}>
                <Text style={[styles.storeName, { color: theme.colors.onSurface }]}>
                  {String(mappedUserInfo.name || mappedUserInfo.user_name || 'User')}
                </Text>
                <Text style={[styles.storeAddress, { color: theme.colors.onSurfaceVariant }]}>
                  {String(mappedUserInfo.address || mappedUserInfo.order_address || 'Address not available')}
                </Text>
              </View>
            </View>

            {/* Distance and ETA */}
            <View style={styles.distanceEtaContainer}>
              {mappedUserInfo.distance_from_seller ? (
                <View style={styles.distanceItem}>
                  <Ionicons name="location" size={moderateScale(16)} color={COLORS.primary} />
                  <Text style={[styles.distanceText, { color: theme.colors.onSurface }]}>
                    {mappedUserInfo.distance_from_seller} away
                  </Text>
                </View>
              ) : (distances?.to_user || distances?.to_customer) && typeof (distances?.to_user || distances?.to_customer) === 'number' ? (
                <View style={styles.distanceItem}>
                  <Ionicons name="location" size={moderateScale(16)} color={COLORS.primary} />
                  <Text style={[styles.distanceText, { color: theme.colors.onSurface }]}>
                    {((distances?.to_user || distances?.to_customer) as number).toFixed(2)} km away
                  </Text>
                </View>
              ) : null}

              {eta && (
                <View style={styles.distanceItem}>
                  <Ionicons name="time" size={moderateScale(16)} color={COLORS.green} />
                  <Text style={[styles.etaText, { color: COLORS.green }]}>
                    ETA: {eta}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity
              style={[styles.actionButton, styles.callButton]}
              onPress={() => handleCall(mappedUserInfo.mobile || mappedUserInfo.phone_number || '', '')}
            >
              <Ionicons name="call" size={moderateScale(20)} color={COLORS.white} />
              <Text style={styles.actionButtonText}>Call User</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.navigateButton]}
              onPress={() => handleNavigate(mappedUserInfo.latitude || '', mappedUserInfo.longitude || '')}
            >
              <Ionicons name="navigate" size={moderateScale(20)} color={COLORS.white} />
              <Text style={styles.actionButtonText}>Map</Text>
            </TouchableOpacity>
          </View>

          {/* Reached Customer Slidable Button */}
          {!hasReachedCustomer && (
            <View style={styles.slidableButtonContainer}>
              <SwipeButton
                disabled={isProcessingReached}
                swipeSuccessThreshold={100}
                height={moderateScale(60)}
                width={buttonWidth}
                title="Reached Customer"
                titleStyles={{
                  fontSize: moderateScale(16),
                  fontWeight: FONTS.weight.bold,
                  color: COLORS.white,
                }}
                thumbIconBackgroundColor={COLORS.white}
                thumbIconBorderColor={COLORS.primary}
                thumbIconComponent={() => (
                  isProcessingReached ? (
                      <ActivityIndicator size="small" color={COLORS.primary} />
                  ) : (
                    <Ionicons name="arrow-forward" size={moderateScale(24)} color={COLORS.primary} />
                  )
                )}
                railBackgroundColor={COLORS.green}
                railBorderColor={COLORS.gray300}
                railFillBackgroundColor={COLORS.green}
                railFillBorderColor={COLORS.green}
                onSwipeSuccess={handleReachedCustomer}
                shouldResetAfterSuccess={false}
              />
            </View>
          )}

          {/* Reached Confirmation */}
          {hasReachedCustomer && (
            <View style={styles.reachedConfirmationContainer}>
              <Ionicons name="checkmark-circle" size={moderateScale(32)} color={COLORS.green} />
              <Text style={[styles.reachedConfirmationText, { color: theme.colors.onSurface }]}>
                Reached Customer Location
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
});

UserDetailsScreen.displayName = 'UserDetailsScreen';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray50,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    color: COLORS.gray600,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(SPACING['4xl']),
  },
  emptyText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    color: COLORS.gray500,
    marginTop: verticalScale(SPACING.md),
  },
  mapContainer: {
    height: hp('40%'),
    position: 'relative',
  },
  mapImage: {
    width: '100%',
    height: '100%',
  },
  mapLoadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.gray300,
    gap: verticalScale(SPACING.sm),
  },
  mapLoadingText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray500,
    fontWeight: FONTS.weight.medium,
  },
  mapControls: {
    position: 'absolute',
    top: verticalScale(SPACING.md),
    right: scale(SPACING.md),
    flexDirection: 'column',
    gap: verticalScale(SPACING.xs),
  },
  mapControlButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: BORDER_RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.md,
  },
  storeDetailsContainer: {
    flex: 1,
    ...SHADOWS.lg,
  },
  storeDetailsScroll: {
    flex: 1,
  },
  storeInfoCard: {
    marginHorizontal: moderateScale(SPACING.md),
    marginVertical: verticalScale(SPACING.sm),
    paddingVertical: verticalScale(SPACING.sm),
  },
  storeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.md),
  },
  storeIconContainer: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(SPACING.md),
  },
  storeIcon: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(25),
  },
  storeInfo: {
    flex: 1,
  },
  storeName: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
    marginBottom: verticalScale(SPACING.xs),
  },
  storeAddress: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    lineHeight: moderateScale(20),
    opacity: 0.8,
  },
  distanceEtaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: verticalScale(SPACING.xs),
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  distanceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.xs),
  },
  distanceText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
  },
  etaText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    marginHorizontal: moderateScale(SPACING.md),
    gap: scale(SPACING.md),
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
    gap: scale(SPACING.sm),
  },
  callButton: {
    backgroundColor: COLORS.green,
  },
  navigateButton: {
    backgroundColor: COLORS.primary,
  },
  actionButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.white,
  },
  // Slidable Button Styles
  slidableButtonContainer: {
    marginHorizontal: moderateScale(SPACING.md),
    marginVertical: verticalScale(SPACING.md),
  },
  slidableButtonInstructions: {
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  slidableButtonInstructionText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.medium,
    textAlign: 'center',
  },
  slidableButton: {
    height: moderateScale(60),
    borderRadius: moderateScale(30),
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.gray300,
  },
  slidableButtonProgressContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  slidableButtonMainText: {
    fontSize: moderateScale(16),
    fontWeight: FONTS.weight.bold,
    color: COLORS.white,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    marginBottom: verticalScale(2),
  },
  slidableButtonProgressSubText: {
    fontSize: moderateScale(9),
    fontWeight: FONTS.weight.medium,
    color: COLORS.white,
    opacity: 0.9,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  slidableButtonThresholdIndicator: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slidableButtonThresholdText: {
    position: 'absolute',
    top: moderateScale(-20),
    fontSize: moderateScale(9),
    fontWeight: FONTS.weight.bold,
    color: COLORS.orange,
    backgroundColor: COLORS.white,
    paddingHorizontal: moderateScale(3),
    paddingVertical: moderateScale(1),
    borderRadius: moderateScale(3),
    borderWidth: 1,
    borderColor: COLORS.orange,
  },
  slidableButtonThumb: {
    position: 'absolute',
    left: 0,
    top: '50%',
    marginTop: moderateScale(-25),
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
    ...SHADOWS.lg,
    elevation: 8,
    zIndex: 10,
  },
  slidableButtonIconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  slidableButtonProcessingIndicator: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  slidableButtonProcessingText: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.bold,
    color: COLORS.gray700,
  },
  reachedConfirmationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(SPACING.lg),
    marginHorizontal: moderateScale(SPACING.md),
  },
  reachedConfirmationText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    marginTop: verticalScale(SPACING.sm),
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
  },
  headerActionButton: {
    padding: moderateScale(SPACING.xs),
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default UserDetailsScreen;
