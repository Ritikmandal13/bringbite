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
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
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
  StoreDetails: {
    orderId: number;
    deliveryStatus?: string;
    sellerPickupOtp?: string;
    sellerInfo?: {
      seller_id: number;
      seller_name: string;
      store_name: string;
      store_logo?: string;
      phone_number: string;
      address: string;
      latitude: string;
      longitude: string;
      distance_from_you?: string;
      distance_to_customer?: string;
    };
    customerAddress?: {
      address: string;
      latitude: string;
      longitude: string;
    };
  };
  OrderDetails: {
    orderId: number;
  };
  OrderItems: {
    items: any[];
  };
};

type StoreDetailsRouteProp = RouteProp<RootStackParamList, 'StoreDetails'>;

const StoreDetailsScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const route = useRoute<StoreDetailsRouteProp>();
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
  
  // Slidable button states - using rn-swipe-button
  const { width: screenWidth } = Dimensions.get('window');
  const buttonWidth = screenWidth - wp('10%');
  const [isProcessingReached, setIsProcessingReached] = useState(false);
  const [hasReachedStore, setHasReachedStore] = useState(false);

  // Get all data from route params
  const orderId = route.params?.orderId;
  const deliveryStatus = route.params?.deliveryStatus;
  const sellerPickupOtp = route.params?.sellerPickupOtp;
  const sellerInfoFromParams = route.params?.sellerInfo;
  const customerAddress = route.params?.customerAddress;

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
        
        // If order has reached store or picked up, navigate to appropriate screen
        if (orderStatus === 'reached_store' || orderStatus === 'picked_up') {
          navigation.navigate('OrderDetails', { orderId });
          setLoading(false);
          return;
        }
        
        // If order is accepted, show seller info
        if (orderStatus === 'accepted') {
          const sellerInfo = orderData.seller || null;
          const customerAddress = orderData.customer_address || null;
          
          if (sellerInfo) {
            // Parse distance strings (e.g., "2.5 km" -> 2.5)
            const parseDistance = (distanceStr: string | undefined): number | null => {
              if (!distanceStr) return null;
              const numStr = distanceStr.replace(/[^\d.]/g, '');
              const num = parseFloat(numStr);
              return isNaN(num) ? null : num;
            };
            
            // Set seller info from local storage
            setOrderData({
              seller_info: sellerInfo,
              customer_address: customerAddress,
              distances: {
                to_seller: parseDistance(sellerInfo.distance_from_you),
                to_customer: parseDistance(sellerInfo.distance_to_customer),
              }
            });
            setLoading(false);
            return;
          }
        }
      }
      
      // If order not found in local storage, show empty state
      setLoading(false);
    } catch (error: any) {
      showToast('Error loading order details from storage', 'error');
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

  // Calculate ETA based on distance (simplified approach)
  const calculateETA = useCallback((destinationLat: string, destinationLng: string) => {
    if (!myCurrentLocation) {
      // Use distance from order data if available
      const distance = orderData?.distances?.to_seller || 0;
      if (distance > 0) {
        const approximateMinutes = Math.round(distance * 2); // Assuming 30 km/h average speed
        const etaText = `${approximateMinutes} mins`;
        setEta(etaText);
        return etaText;
      }
      return null;
    }

    try {
      // Calculate distance using Haversine formula
      const R = 6371; // Earth's radius in kilometers
      const dLat = (parseFloat(destinationLat) - myCurrentLocation.latitude) * Math.PI / 180;
      const dLon = (parseFloat(destinationLng) - myCurrentLocation.longitude) * Math.PI / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(myCurrentLocation.latitude * Math.PI / 180) * Math.cos(parseFloat(destinationLat) * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distance = R * c; // Distance in kilometers

      // Calculate ETA based on average speed (30 km/h for city driving)
      const averageSpeed = 30; // km/h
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
      // Fallback calculation based on distance from order data
      const distance = orderData?.distances?.to_seller || 0;
      if (distance > 0) {
        const approximateMinutes = Math.round(distance * 2);
        const etaText = `${approximateMinutes} mins`;
        setEta(etaText);
        return etaText;
      }
      return null;
    }
  }, [myCurrentLocation, orderData]);

  // Generate map URL with delivery boy and store locations
  const generateMapUrl = useCallback(async () => {
    const activeSellerInfo = orderData?.seller_info;
    if (!myCurrentLocation || !activeSellerInfo) {
      return;
    }

    const storeLat = parseFloat(activeSellerInfo.latitude);
    const storeLng = parseFloat(activeSellerInfo.longitude);

    try {
      const mapUrl = await GoogleMapsUtils.generateDeliveryMapUrlWithRoute({
        deliveryBoyLocation: { lat: myCurrentLocation.latitude, lng: myCurrentLocation.longitude },
        shopLocation: { lat: storeLat, lng: storeLng },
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
        shopLocation: { lat: storeLat, lng: storeLng },
        zoom: mapZoom,
        deliveryBoyIconSize: 'small',
        shopMarkerSize: 'normal',
        showRoute: false,
        mapSize: { width: 800, height: 600 }
      });
      setMapUrl(fallbackUrl);
    }
  }, [myCurrentLocation, orderData, mapZoom]);

  // Calculate ETA when location or order data changes
  useEffect(() => {
    const activeSellerInfo = orderData?.seller_info;
    if (activeSellerInfo?.latitude && activeSellerInfo?.longitude) {
      calculateETA(activeSellerInfo.latitude, activeSellerInfo.longitude);
      generateMapUrl();
    }
  }, [myCurrentLocation, orderData, calculateETA, generateMapUrl]);

  // Reset state when order data changes
  useEffect(() => {
    if (orderData) {
      setHasReachedStore(false);
    }
  }, [orderData]);

  const handleNavigate = (latitude: string, longitude: string) => {
    // Get current location first
    getCurrentLocation();

    // Calculate ETA
    const etaTime = calculateETA(latitude, longitude);

    // Open Google Maps with ETA information
    const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`;
    Linking.openURL(url);

    // Show ETA in toast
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

  // Handle reached seller
  const handleReachedSeller = async () => {
    if (!orderId || isProcessingReached || hasReachedStore || !token) return;

    setIsProcessingReached(true);

    try {
      const response = await api.deliveryAPI.reachDestination(token, orderId);    

      if (response.status === 1 || response.status === true) {
        const message = typeof response.data === 'string' ? response.data : (typeof response.message === 'string' ? response.message : 'Reached seller location!');
        showToast(message, 'success');
        setHasReachedStore(true);

        // Extract data from response - new format: data is in response.message (object), response.data is just a string
        // Store complete response data: prefer response.message (object), fallback to response.data (if object), then response
        const responseDataToStore = (response.message && typeof response.message === 'object') 
          ? response.message 
          : ((response.data && typeof response.data === 'object') ? response.data : response);
        const reachedStoreData = responseDataToStore;

        // Save reached store data to local storage
        if (reachedStoreData) {
          try {
            await ReachedStoreService.saveReachedStoreOrder(orderId, reachedStoreData);
            // Also save reachDestination response data to OrderStorageService with status "reached_store"
            await OrderStorageService.saveReachDestinationResponse(orderId, responseDataToStore);
            // Verify data was stored
            const allStorageData = await StorageUtilityService.getAllStorageData();
            
          } catch (error) {
            showToast('Error saving reached store data', 'error');
          }
        }

        // Call getReachedSellerTrip API and store response if available
        try {
          const tripResponse = await api.deliveryAPI.getReachedSellerTrip(token, orderId);
          // Store trip response data if available (maintains reached_store status)
          if (tripResponse && (tripResponse.data || tripResponse.message || tripResponse)) {
            const tripData = tripResponse.data || tripResponse.message || tripResponse;
            await OrderStorageService.saveReachDestinationResponse(orderId, {
              ...reachedStoreData,
              trip_data: tripData,
            });
            // Verify data was stored
            const allStorageData = await StorageUtilityService.getAllStorageData();
           
          }
        } catch (error) {
          showToast('Error calling getReachedSellerTrip', 'error');
        }

        // Navigate to OrderDetailsScreen (data will be fetched from localStorage)
        navigation.navigate('OrderDetails', { orderId });
      } else {
        const message = typeof response.message === 'string' ? response.message : 'Failed to mark as reached';
        showToast(message, 'error');
      }
    } catch (error) {
      showToast('Error marking as reached', 'error');
      showToast('Failed to mark as reached', 'error');
    } finally {
      setIsProcessingReached(false);
    }
  };

  // Swipe button handler - using rn-swipe-button library


  if (loading && !orderData) {
    return (
      <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
        <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

        <CommonHeader
          title="Store Details"
          onBackPress={handleBack}
          showBackButton={true}
        />

        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: theme.colors.onSurface }]}>Loading store details...</Text>
        </View>
      </View>
    );
  }

  if (!orderData) {
    return (
      <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
        <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

        <CommonHeader
          title="Store Details"
          onBackPress={handleBack}
          showBackButton={true}
        />

        <View style={styles.emptyContainer}>
          <Ionicons name="receipt-outline" size={moderateScale(64)} color={COLORS.gray300} />
          <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>No store details available</Text>
        </View>
      </View>
    );
  }

  // Use seller info from orderData (from localStorage)
  const sellerInfo = orderData?.seller_info || {};
  const distances = orderData?.distances || {};
  const customerAddressFromStorage = orderData?.customer_address || null;
  
  // Map seller info from API response format to expected format
  const mappedSellerInfo = sellerInfo;

  return (
    <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

      <CommonHeader
        title="Store Details"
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

      {/* Store Details Section - 40% of screen */}
      <View style={[styles.storeDetailsContainer, { backgroundColor: theme.colors.surface }]}>
        <ScrollView
          style={styles.storeDetailsScroll}
          contentContainerStyle={[{ paddingBottom: bottom + verticalScale(SPACING.md) }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
          }
        >
          {/* Store Info Card */}
          <View style={[styles.storeInfoCard, { backgroundColor: isDark ? theme.colors.surface : COLORS.white }]}>
            <View style={styles.storeHeader}>
              <View style={styles.storeIconContainer}>
                {mappedSellerInfo.store_logo ? (
                  <Image source={{ uri: mappedSellerInfo.store_logo }} style={styles.storeIcon} />
                ) : (
                  <Ionicons name="storefront" size={moderateScale(24)} color={COLORS.white} />
                )}
              </View>
              <View style={styles.storeInfo}>
                <Text style={[styles.storeName, { color: theme.colors.onSurface }]}>
                  {String(mappedSellerInfo.store_name || mappedSellerInfo.name || 'Store')}
                </Text>
                <Text style={[styles.storeAddress, { color: theme.colors.onSurfaceVariant }]}>
                  {String(mappedSellerInfo.address || 'Address not available')}
                </Text>
              </View>
            </View>

            {/* Distance and ETA */}
            <View style={styles.distanceEtaContainer}>
              {mappedSellerInfo.distance_from_you ? (
                <View style={styles.distanceItem}>
                  <Ionicons name="location" size={moderateScale(16)} color={COLORS.primary} />
                  <Text style={[styles.distanceText, { color: theme.colors.onSurface }]}>
                    {mappedSellerInfo.distance_from_you} away
                  </Text>
                </View>
              ) : distances?.to_seller && typeof distances.to_seller === 'number' ? (
                <View style={styles.distanceItem}>
                  <Ionicons name="location" size={moderateScale(16)} color={COLORS.primary} />
                  <Text style={[styles.distanceText, { color: theme.colors.onSurface }]}>
                    {distances.to_seller.toFixed(2)} km away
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
              onPress={() => handleCall(mappedSellerInfo.phone_number, '')}
            >
              <Ionicons name="call" size={moderateScale(20)} color={COLORS.white} />
              <Text style={styles.actionButtonText}>Call Store</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.navigateButton]}
              onPress={() => handleNavigate(mappedSellerInfo.latitude, mappedSellerInfo.longitude)}
            >
              <Ionicons name="navigate" size={moderateScale(20)} color={COLORS.white} />
              <Text style={styles.actionButtonText}>Map</Text>
            </TouchableOpacity>
          </View>

          {/* Reached Seller Slidable Button */}
          {!hasReachedStore && (
            <View style={styles.slidableButtonContainer}>
              <SwipeButton
                disabled={isProcessingReached}
                swipeSuccessThreshold={100}
                height={moderateScale(60)}
                width={buttonWidth}
                title="Reached Store"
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
                onSwipeSuccess={handleReachedSeller}
                shouldResetAfterSuccess={false}
              />
            </View>
          )}

          {/* Reached Confirmation */}
          {hasReachedStore && (
            <View style={styles.reachedConfirmationContainer}>
              <Ionicons name="checkmark-circle" size={moderateScale(32)} color={COLORS.green} />
              <Text style={[styles.reachedConfirmationText, { color: theme.colors.onSurface }]}>
                Reached Seller Location
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
});

StoreDetailsScreen.displayName = 'StoreDetailsScreen';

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

  // Map Section Styles (60% of screen)
  mapContainer: {
    height: hp('50%'),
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

  // Store Details Section Styles (40% of screen)
  storeDetailsContainer: {
    flex: 1,   
    ...SHADOWS.lg,
  },
  storeDetailsScroll: {
    flex: 1,
  },

  // Store Info Card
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
    backgroundColor: COLORS.orange,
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

  // Distance and ETA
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
  distanceLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    marginLeft: scale(SPACING.xs),
  },
  etaText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
  },

  // Action Buttons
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

  // Legacy styles (keeping for compatibility)
  orderNumberContainer: {
    paddingHorizontal: moderateScale(SPACING.sm),
    paddingVertical: verticalScale(SPACING.xs),
  },
  orderNumberText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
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
  slidableButtonProgressText: {
    fontSize: moderateScale(12),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.white,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    marginBottom: verticalScale(1),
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
  
  // Order Info Card Styles
  orderInfoCard: {
    marginHorizontal: moderateScale(SPACING.md),
    marginVertical: verticalScale(SPACING.sm),
    padding: moderateScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: verticalScale(SPACING.sm),
    paddingVertical: verticalScale(SPACING.xs),
  },
  infoLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    flex: 1,
  },
  infoValue: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    flex: 1,
    textAlign: 'right',
  },
  statusBadge: {
    paddingHorizontal: moderateScale(SPACING.sm),
    paddingVertical: verticalScale(SPACING.xs),
    borderRadius: BORDER_RADIUS.sm,
  },
  statusText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    textTransform: 'capitalize',
  },
  otpContainer: {
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.sm,
    minWidth: moderateScale(100),
    alignItems: 'center',
  },
  otpText: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.bold,
    letterSpacing: 2,
  },
  
  
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  sectionTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
    marginLeft: scale(SPACING.sm),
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

export default StoreDetailsScreen;

