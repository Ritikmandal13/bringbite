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
  Platform,
  Alert,
  Modal,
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
import { Camera, useCameraDevices, VideoFile } from 'react-native-vision-camera';
import { request, check, PERMISSIONS, RESULTS } from 'react-native-permissions';
import RNFS from 'react-native-fs';
import Video from 'react-native-video';

type RootStackParamList = {
  OrderDetails: {
    orderId: number;
    sellerOtp?: string;
    sellerInfo?: {
      id: number;
      name: string;
      store_name: string;
      store_logo?: string;
      mobile: string;
      address: string;
    };
    items?: Array<{
      id: number;
      product_name: string;
      variant_name: string;
      image: string;
      quantity: number;
      price: number;
      sub_total: number;
    }>;
  };
  StoreDetails: {
    orderId: number;
  };
  UserDetails: {
    orderId: number;
  };
  OrderItems: {
    items: any[];
  };
};

type OrderDetailsRouteProp = RouteProp<RootStackParamList, 'OrderDetails'>;
type StoreDetailsRouteProp = RouteProp<RootStackParamList, 'StoreDetails'>;

const OrderDetailsScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const route = useRoute<OrderDetailsRouteProp>();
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
  const [reachedStoreData, setReachedStoreData] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [orderTotals, setOrderTotals] = useState<any>(null);
  
  // Video recording states
  const [showCamera, setShowCamera] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVideo, setRecordedVideo] = useState<string | null>(null);
  const [pickupVideoBase64, setPickupVideoBase64] = useState<string | null>(null);
  
  // Camera setup
  const cameraRef = useRef<Camera>(null);
  const devices = useCameraDevices();
  const device = devices.find(d => d.position === 'back');
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  
  // Slidable button states for pickup - using rn-swipe-button
  const { width: screenWidth } = Dimensions.get('window');
  const buttonWidth = screenWidth - wp('10%');
  const [isProcessingPickup, setIsProcessingPickup] = useState(false);
  const [hasPickedUp, setHasPickedUp] = useState(false);

  // Get all data from route params
  const orderId = route.params?.orderId;
  const sellerOtpFromParams = route.params?.sellerOtp;
  const sellerInfoFromParams = route.params?.sellerInfo;
  const itemsFromParams = route.params?.items;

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
             
        
        // If order has been picked up, navigate to UserDetailsScreen
        if (orderStatus === 'picked_up') {
          navigation.navigate('UserDetails', { orderId });
          setLoading(false);
          return;
        }
        
        // If order has reached store, show order details
        if (orderStatus === 'reached_store') {
          // Handle both old and new response formats
          // New format: orderData contains { seller_otp, seller_info, items, order_totals }
          // Old format: orderData might be nested differently
          const sellerOtp = orderData.seller_otp || null;
          const sellerInfo = orderData.seller_info || null;
          const items = orderData.items || [];
          const orderTotalsData = orderData.order_totals || null;
          let paymentMethodFromData = orderData.payment_method || null;
          
          // Check payment_method from items array (first item's payment_method)
          if (!paymentMethodFromData && items.length > 0 && items[0].payment_method) {
            paymentMethodFromData = items[0].payment_method;
          }
          
          // If payment_method not found in reached_store data, try to get from accepted order data
          if (!paymentMethodFromData) {
            const allOrders = await OrderStorageService.getAllAcceptedOrders();
            const acceptedOrderData = allOrders[orderId.toString()];
            // Check if there's an accepted order with payment_method
            if (acceptedOrderData && acceptedOrderData.data && acceptedOrderData.data.payment_method) {
              paymentMethodFromData = acceptedOrderData.data.payment_method;
            }
          }
          
          // Check if we have minimum required data (sellerOtp, sellerInfo, items)
          if (sellerOtp && sellerInfo && items.length > 0) {
            setOrderData({
              seller_otp: sellerOtp,
              seller_info: sellerInfo,
              items: items,
              payment_method: paymentMethodFromData,
              order_totals: orderTotalsData,
            });
            setReachedStoreData({
              seller_otp: sellerOtp,
              seller_info: sellerInfo,
              items: items,
            });
            setPaymentMethod(paymentMethodFromData);
            setOrderTotals(orderTotalsData);
            setHasPickedUp(false);
            setLoading(false);
            return;
          } else {
            // Log for debugging if data is missing
            console.warn('OrderDetailsScreen: Missing required data for reached_store:', {
              hasSellerOtp: !!sellerOtp,
              hasSellerInfo: !!sellerInfo,
              itemsCount: items.length,
              orderDataKeys: Object.keys(orderData || {}),
            });
          }
        }
        
        // Try to get payment_method from accepted order data
        if (orderStatus === 'accepted' && orderData.payment_method) {
          setPaymentMethod(orderData.payment_method);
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
  const generateMapUrl = useCallback(() => {
    if (!myCurrentLocation || !orderData?.seller_info) {
      return;
    }

    const storeLat = parseFloat(orderData.seller_info.latitude);
    const storeLng = parseFloat(orderData.seller_info.longitude);

    const mapUrl = GoogleMapsUtils.generateDeliveryMapUrl({
      deliveryBoyLocation: { lat: myCurrentLocation.latitude, lng: myCurrentLocation.longitude },
      shopLocation: { lat: storeLat, lng: storeLng },
      zoom: mapZoom,
      deliveryBoyIconSize: 'small',
      shopMarkerSize: 'normal',
      showRoute: true,
      mapSize: { width: 800, height: 600 }
    });

    setMapUrl(mapUrl);
  }, [myCurrentLocation, orderData, mapZoom]);

  // Calculate ETA when location or order data changes
  useEffect(() => {
    if (orderData?.seller_info?.latitude && orderData?.seller_info?.longitude) {
      calculateETA(orderData.seller_info.latitude, orderData.seller_info.longitude);
      generateMapUrl();
    }
  }, [myCurrentLocation, orderData, calculateETA, generateMapUrl]);

  // Reset state when order data changes
  useEffect(() => {
    if (orderData) {
      setHasPickedUp(false);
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

  // Convert video file to base64
  const convertVideoToBase64 = useCallback(async (videoPath: string): Promise<string | null> => {
    try {
      // Remove file:// prefix if present
      const cleanPath = videoPath.replace('file://', '');
      const base64 = await RNFS.readFile(cleanPath, 'base64');
      // Return in data URI format
      return `data:video/mp4;base64,${base64}`;
    } catch (error) {
      console.error('Error converting video to base64:', error);
      showToast('Error processing video', 'error');
      return null;
    }
  }, [showToast]);

  // Handle camera start
  const handleStartCamera = useCallback(async () => {
    const cameraPermission = Platform.select({
      android: PERMISSIONS.ANDROID.CAMERA,
      ios: PERMISSIONS.IOS.CAMERA,
    });

    try {
      let status = await check(cameraPermission!);
      
      if (status !== RESULTS.GRANTED) {
        status = await request(cameraPermission!);
      }

      if (status !== RESULTS.GRANTED) {
        Alert.alert(
          'Camera Permission Required',
          'Please grant camera permission to record pickup video.',
          [{ text: 'OK' }]
        );
        return;
      }

      setHasPermission(true);

      if (!device) {
        showToast('Camera not available', 'error');
        return;
      }

      setShowCamera(true);
    } catch (error) {
      console.error('Permission error:', error);
      Alert.alert(
        'Permission Error',
        'Failed to request camera permission. Please try again.',
        [{ text: 'OK' }]
      );
    }
  }, [device, showToast]);

  // Handle camera stop
  const handleStopCamera = useCallback(() => {
    setShowCamera(false);
    setIsRecording(false);
  }, []);

  // Start recording
  const startRecording = useCallback(async () => {
    if (!cameraRef.current || !device) {
      showToast('Camera not ready', 'error');
      return;
    }

    try {
      setIsRecording(true);
      await cameraRef.current.startRecording({
        flash: 'off',
        onRecordingFinished: async (video: VideoFile) => {
          const videoPath = `file://${video.path}`;
          setRecordedVideo(videoPath);
          setIsRecording(false);
          setShowCamera(false);
          
          // Convert video to base64
          const base64Video = await convertVideoToBase64(videoPath);
          if (base64Video) {
            setPickupVideoBase64(base64Video);
            showToast('Video recorded successfully', 'success');
          } else {
            setRecordedVideo(null);
            showToast('Failed to process video', 'error');
          }
        },
        onRecordingError: (error: Error) => {
          console.error('Recording error:', error);
          setIsRecording(false);
          showToast('Failed to record video', 'error');
        },
      });
    } catch (error) {
      console.error('Error starting recording:', error);
      setIsRecording(false);
      showToast('Failed to start recording', 'error');
    }
  }, [cameraRef, device, showToast, convertVideoToBase64]);

  // Stop recording
  const stopRecording = useCallback(async () => {
    try {
      await cameraRef.current?.stopRecording();
      setIsRecording(false);
    } catch (error) {
      console.error('Error stopping recording:', error);
      setIsRecording(false);
      setShowCamera(false);
    }
  }, []);

  // Handle retake video
  const handleRetakeVideo = useCallback(() => {
    setRecordedVideo(null);
    setPickupVideoBase64(null);
    setShowCamera(true);
  }, []);

  // Handle order pickup
  const handlePickupOrder = async () => {
    const sellerOtp = orderData?.seller_otp;
    if (!orderId || isProcessingPickup || hasPickedUp || !token || !sellerOtp) return;

    // Check if video is recorded
    if (!pickupVideoBase64) {
      showToast('Please record pickup video first', 'error');
      return;
    }

    setIsProcessingPickup(true);

    try {     
      // Default pickup notes
      const defaultPickupNotes = 'Products verified and ready for pickup. All items checked.';
      const response = await api.deliveryAPI.orderPickup(token, orderId, sellerOtp, pickupVideoBase64, defaultPickupNotes);
      
      if (response.status === 1 || response.status === true) {
        const message = typeof response.data === 'string' ? response.data : (typeof response.message === 'string' ? response.message : 'Order picked up successfully!');
        showToast(message, 'success');
        setHasPickedUp(true);

        // Extract data from response - new format: data is in response.message (object), response.data is just a string
        // Store complete response data: prefer response.message (object), fallback to response.data (if object), then response
        const responseDataToStore = (response.message && typeof response.message === 'object') 
          ? response.message 
          : ((response.data && typeof response.data === 'object') ? response.data : response);
        
        const customerInfo = responseDataToStore?.customer || null;
        const deliveryStatus = responseDataToStore?.delivery_status || 'picked_up';        

        // Update local storage status to pickup
        await ReachedStoreService.updateOrderStatusToPickup(orderId);

        // Update order_status and save orderPickup response data to OrderStorageService with status "picked_up"
        if (orderId && responseDataToStore) {
          try {
            await OrderStorageService.saveOrderPickupResponse(orderId, responseDataToStore);
            // Verify data was stored
            const allStorageData = await StorageUtilityService.getAllStorageData();        
          } catch (error) {
            console.error('OrderDetailsScreen: Error saving pickup response:', error);
            showToast('Error updating order status in storage', 'error');
          }
        }

        // Call getPickupTrip API and store response if available
        try {
          const tripResponse = await api.deliveryAPI.getPickupTrip(token, orderId);
          // Store trip response data if available (maintains picked_up status)
          if (tripResponse && (tripResponse.data || tripResponse.message || tripResponse)) {
            const tripData = tripResponse.data || tripResponse.message || tripResponse;
            await OrderStorageService.saveOrderPickupResponse(orderId, {
              ...responseDataToStore,
              trip_data: tripData,
            });
            // Verify data was stored
            const allStorageData = await StorageUtilityService.getAllStorageData();           
          }
        } catch (error) {
          showToast('Error calling getPickupTrip', 'error');
        }

        // Navigate to UserDetailsScreen (data will be fetched from localStorage)
        setTimeout(() => {
          navigation.navigate('UserDetails', { orderId });
        }, 500);
      } else {
        const message = typeof response.message === 'string' ? response.message : 'Failed to pickup order';
        showToast(message, 'error');
      }
    } catch (error) {
      showToast('Error picking up order', 'error');
      showToast('Failed to pickup order', 'error');
    } finally {
      setIsProcessingPickup(false);
    }
  };


  // Swipe button handler - using rn-swipe-button library


  if (loading && !orderData) {
    return (
      <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
        <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

        <CommonHeader
          title="Order Details"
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
          <Text style={[styles.loadingText, { color: theme.colors.onSurface }]}>Loading order details...</Text>
        </View>
      </View>
    );
  }

  const isReachedStore = !!reachedStoreData || !!orderData;
  const sellerInfo = orderData?.seller_info || {};
  const distances = orderData?.distances || {};

  // If reached store (from local storage), show different UI
  if (isReachedStore && orderData?.seller_info && orderData?.seller_otp) {
  return (
    <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

      <CommonHeader
        title="Order Details"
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

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[{ paddingBottom: bottom + verticalScale(SPACING.md) }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
          {/* Seller OTP Card */}
          <View style={[styles.otpCard, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.otpLabel, { color: theme.colors.onSurfaceVariant }]}>Seller OTP</Text>
            <Text style={[styles.otpValue, { color: COLORS.primary }]}>{orderData?.seller_otp}</Text>
        </View>

          {/* Seller Info Card - Compact */}
          <View style={[styles.sellerInfoCard, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.sellerInfoCompactRow}>
              <View style={styles.sellerInfoCompactLeft}>
                <View style={styles.sellerInfoCompactItem}>
                  <Ionicons name="storefront" size={moderateScale(16)} color={COLORS.primary} />
                  <Text style={[styles.sellerInfoCompactText, { color: theme.colors.onSurface }]} numberOfLines={1}>
                    {sellerInfo.store_name || sellerInfo.name}
              </Text>
          </View>
                <View style={styles.sellerInfoCompactItem}>
                  <Ionicons name="call" size={moderateScale(16)} color={COLORS.primary} />
                  <Text style={[styles.sellerInfoCompactText, { color: theme.colors.onSurface }]}>
                    {sellerInfo.mobile}
                  </Text>
            </View>
              </View>
              <View style={styles.sellerInfoCompactRight}>
                <View style={styles.sellerInfoCompactItem}>
                  <Ionicons name="person" size={moderateScale(16)} color={COLORS.primary} />
                  <Text style={[styles.sellerInfoCompactText, { color: theme.colors.onSurface }]} numberOfLines={1}>
                    {sellerInfo.name}
                  </Text>
                </View>
                <View style={styles.sellerInfoCompactItem}>
                  <Ionicons name="location" size={moderateScale(16)} color={COLORS.primary} />
                  <Text style={[styles.sellerInfoCompactText, { color: theme.colors.onSurface }]} numberOfLines={1}>
                    {sellerInfo.address}
              </Text>
            </View>
              </View>
            </View>
          </View>

          {/* Items Card - Compact */}
          {orderData?.items && orderData.items.length > 0 && (
            <View style={[styles.itemsCard, { backgroundColor: theme.colors.surface }]}>
              <View style={styles.itemsCardHeader}>
                <Text style={[styles.cardTitle, { color: theme.colors.onSurface }]}>Order Items</Text>
            <TouchableOpacity
                  onPress={() => navigation.navigate('OrderItems', { 
                    items: orderData.items || [],
                    paymentMethod: paymentMethod,
                    orderTotals: orderTotals,
                  })}
                  style={styles.viewAllButton}
            >
                  <Text style={[styles.viewAllText, { color: COLORS.primary }]}>View All</Text>
                  <Ionicons name="chevron-forward" size={moderateScale(16)} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
              {orderData.items.slice(0, 2).map((item: any, index: number) => (
                <View key={item.id || index} style={styles.itemRowCompact}>
                  <Image source={{ uri: item.image }} style={styles.itemImageCompact} />
                  <View style={styles.itemDetailsCompact}>
                    <Text style={[styles.itemNameCompact, { color: theme.colors.onSurface }]} numberOfLines={1}>
                      {item.product_name}
                    </Text>
                    <View style={styles.itemMetaRowCompact}>
                      <Text style={[styles.itemVariantCompact, { color: theme.colors.onSurfaceVariant }]}>
                        {item.variant_name && `${item.variant_name} • `}Qty: {item.quantity}
                      </Text>
                      {paymentMethod === 'COD' && (
                      <Text style={[styles.itemPriceCompact, { color: COLORS.green }]}>
                        ₹{item.sub_total?.toFixed(2) || item.price?.toFixed(2)}
                      </Text>
                      )}
                    </View>
                  </View>
                </View>
              ))}
              
              {/* COD Total Amount Card */}
              {paymentMethod === 'COD' && orderTotals && orderTotals.total && (
                <View style={[styles.codTotalCard, { backgroundColor: COLORS.green + '15' }]}>
                  <View style={styles.codTotalHeader}>
                    <Ionicons name="cash" size={moderateScale(20)} color={COLORS.green} />
                    <Text style={[styles.codTotalLabel, { color: theme.colors.onSurface }]}>
                      Amount to Collect (COD)
                    </Text>
                  </View>
                  <Text style={[styles.codTotalAmount, { color: COLORS.green }]}>
                    ₹{orderTotals.total.toFixed(2)}
                  </Text>
                  <Text style={[styles.codTotalNote, { color: theme.colors.onSurfaceVariant }]}>
                    Collect this amount from customer at delivery
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Pickup Video Section */}
          {!hasPickedUp && isReachedStore && (
            <View style={[styles.pickupVideoCard, { backgroundColor: theme.colors.surface }]}>
              <View style={styles.cardHeader}>
                <Ionicons name="videocam" size={moderateScale(20)} color={COLORS.primary} />
                <Text style={[styles.cardTitle, { color: theme.colors.onSurface }]}>
                  Pickup Video
                </Text>
              </View>

              <Text style={[styles.videoDescription, { color: theme.colors.onSurfaceVariant }]}>
                Record a video of the products before pickup. Video upload is mandatory to complete pickup.
              </Text>

              {!recordedVideo ? (
                <TouchableOpacity
                  style={[styles.recordButton, { backgroundColor: COLORS.primary }]}
                  onPress={handleStartCamera}
                  activeOpacity={0.8}
                >
                  <Ionicons name="videocam" size={moderateScale(24)} color={COLORS.white} />
                  <Text style={styles.recordButtonText}>Start Recording</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.videoPreviewContainer}>
                  <View style={styles.videoPreview}>
                    {recordedVideo ? (
                      <Video
                        source={{ uri: recordedVideo }}
                        style={styles.videoPlayer}
                        controls={true}
                        resizeMode="contain"
                        paused={false}
                        repeat={false}
                      />
                    ) : (
                      <View style={styles.videoPlaceholder}>
                        <Ionicons name="videocam" size={moderateScale(48)} color={COLORS.green} />
                        <Text style={[styles.videoPreviewText, { color: theme.colors.onSurface }]}>
                          Video Recorded
                        </Text>
                      </View>
                    )}
                  </View>
                  <TouchableOpacity
                    style={[styles.retakeButton, { backgroundColor: COLORS.primary }]}
                    onPress={handleRetakeVideo}
                    activeOpacity={0.8}
                    disabled={false}
                  >
                    <Ionicons name="refresh" size={moderateScale(20)} color={COLORS.white} />
                    <Text style={styles.retakeButtonText}>Retake Video</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          {/* Pickup Slidable Button */}
          {!hasPickedUp && isReachedStore && (
            <View style={styles.slidableButtonContainer}>
              {/* Instructions */}
              <View style={[
                styles.pickupInstructionsContainer,
                { backgroundColor: COLORS.white }
              ]}>
                <Ionicons 
                  name="information-circle" 
                  size={moderateScale(20)} 
                  color={pickupVideoBase64 ? COLORS.green : COLORS.orange} 
                />
                <Text style={[
                  styles.pickupInstructionsText, 
                  { color: pickupVideoBase64 ? COLORS.green : COLORS.orange }
                ]}>
                  {pickupVideoBase64 
                    ? 'Video recorded! Slide to pickup order' 
                    : '⚠️ You cannot pickup the order without recording video. Please record video first.'}
                </Text>
              </View>

              <SwipeButton
                disabled={isProcessingPickup || !pickupVideoBase64}
                swipeSuccessThreshold={100}
                height={moderateScale(60)}
                width={buttonWidth}
                title={!pickupVideoBase64 ? 'Record video first' : 'Pickup'}
                titleStyles={{
                  fontSize: moderateScale(16),
                  fontWeight: FONTS.weight.bold,
                  color: COLORS.white,
                }}
                thumbIconBackgroundColor={pickupVideoBase64 ? COLORS.white : COLORS.gray300}
                thumbIconBorderColor={pickupVideoBase64 ? COLORS.primary : COLORS.gray400}
                thumbIconComponent={() => (
                  isProcessingPickup ? (
                      <ActivityIndicator size="small" color={COLORS.primary} />
                  ) : (
                      <Ionicons
                        name="arrow-forward"
                        size={moderateScale(24)}
                        color={pickupVideoBase64 ? COLORS.primary : COLORS.gray500}
                      />
                  )
                )}
                railBackgroundColor={pickupVideoBase64 ? COLORS.green : COLORS.gray400}
                railBorderColor={pickupVideoBase64 ? COLORS.gray300 : COLORS.gray400}
                railFillBackgroundColor={pickupVideoBase64 ? COLORS.green : COLORS.gray400}
                railFillBorderColor={pickupVideoBase64 ? COLORS.green : COLORS.gray400}
                onSwipeSuccess={handlePickupOrder}
                shouldResetAfterSuccess={false}
              />
            </View>
          )}

          {/* Picked Up Confirmation */}
          {hasPickedUp && (
            <View style={styles.reachedConfirmationContainer}>
              <Ionicons name="checkmark-circle" size={moderateScale(32)} color={COLORS.primary} />
              <Text style={[styles.reachedConfirmationText, { color: theme.colors.onSurface }]}>
                Order Picked Up
                </Text>
            </View>
          )}
        </ScrollView>

        {/* Camera Modal */}
        <Modal
          visible={showCamera}
          animationType="slide"
          onRequestClose={handleStopCamera}
        >
          <View style={styles.cameraContainer}>
            {device && hasPermission ? (
              <>
                <Camera
                  ref={cameraRef}
                  style={StyleSheet.absoluteFill}
                  device={device}
                  isActive={showCamera}
                  video={true}
                  audio={false}
                />

                {/* Close Button */}
                <TouchableOpacity
                  style={[styles.closeCameraButton, { top: top + verticalScale(SPACING.sm) }]}
                  onPress={handleStopCamera}
                >
                  <Ionicons name="close" size={moderateScale(30)} color={COLORS.white} />
                </TouchableOpacity>

                {/* Camera Controls Overlay */}
                <View style={styles.cameraControls}>
                  <View style={styles.recordingControls}>
                    {!isRecording ? (
                      <TouchableOpacity
                        style={[styles.recordButtonCamera, { backgroundColor: COLORS.red500 }]}
                        onPress={startRecording}
                      >
                        <View style={styles.recordButtonInner} />
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={[styles.stopButtonCamera, { backgroundColor: COLORS.white }]}
                        onPress={stopRecording}
                      >
                        <View style={styles.stopButtonInner} />
                      </TouchableOpacity>
                    )}
                  </View>

                  {isRecording && (
                    <View style={styles.recordingIndicator}>
                      <View style={styles.recordingDot} />
                      <Text style={styles.recordingText}>Recording...</Text>
                    </View>
                  )}
                </View>
              </>
            ) : (
              <View style={styles.cameraPermissionContainer}>
                <Ionicons name="camera-outline" size={moderateScale(64)} color={COLORS.gray400} />
                <Text style={styles.cameraPermissionText}>Camera permission required</Text>
                <TouchableOpacity
                  style={[styles.permissionButton, { backgroundColor: COLORS.primary }]}
                  onPress={handleStartCamera}
                >
                  <Text style={styles.permissionButtonText}>Grant Permission</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </Modal>
      </View>
    );
  }

  if (!orderData || (!orderData?.order && !orderData?.seller_info)) {
    return (
      <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
        <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

        <CommonHeader
          title="Order Details"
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
          <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>No order details available</Text>
            </View>
            </View>
    );
  }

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
                {sellerInfo.store_name ? (
                  <Image source={{ uri: sellerInfo.logo }} style={styles.storeIcon} />
                ) : (
                  <Ionicons name="storefront" size={moderateScale(24)} color={COLORS.white} />
                )}
          </View>
              <View style={styles.storeInfo}>
                <Text style={[styles.storeName, { color: theme.colors.onSurface }]}>
                  {String(sellerInfo.store_name || sellerInfo.name || 'Store')}
                  </Text>
                <Text style={[styles.storeAddress, { color: theme.colors.onSurfaceVariant }]}>
                  {String(sellerInfo.address || 'Address not available')}
                  </Text>
                </View>
        </View>

            {/* Distance and ETA */}
            <View style={styles.distanceEtaContainer}>
              {distances?.to_seller && typeof distances.to_seller === 'number' ? (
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
              onPress={() => handleCall(sellerInfo.mobile, '')}
            >
              <Ionicons name="call" size={moderateScale(20)} color={COLORS.white} />
              <Text style={styles.actionButtonText}>Call Store</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.navigateButton]}
              onPress={() => handleNavigate(sellerInfo.latitude, sellerInfo.longitude)}
            >
              <Ionicons name="navigate" size={moderateScale(20)} color={COLORS.white} />
              <Text style={styles.actionButtonText}>Map</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      </View>
    </View>
  );
});

OrderDetailsScreen.displayName = 'OrderDetailsScreen';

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
    paddingVertical: verticalScale(SPACING.sm),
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
  pickupInstructionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
    marginBottom: verticalScale(SPACING.md),
    padding: moderateScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.sm,
  },
  pickupInstructionsText: {
    flex: 1,
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    lineHeight: moderateScale(20),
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
  // Reached Store UI Styles
  scrollView: {
    flex: 1,
  },
  otpCard: {
    marginHorizontal: moderateScale(SPACING.md),
    marginTop: verticalScale(SPACING.sm),
    padding: moderateScale(SPACING.lg),
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  otpLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    marginBottom: verticalScale(SPACING.xs),
  },
  otpValue: {
    fontSize: moderateScale(TYPOGRAPHY.h3.fontSize),
    fontWeight: FONTS.weight.bold,
    letterSpacing: moderateScale(4),
  },
  sellerInfoCard: {
    marginHorizontal: moderateScale(SPACING.md),
    marginTop: verticalScale(SPACING.sm),
    padding: verticalScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.sm,
  },
  sellerInfoCompactRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sellerInfoCompactLeft: {
    flex: 1,
    paddingRight: scale(SPACING.xs),
  },
  sellerInfoCompactRight: {
    flex: 1,
    paddingLeft: scale(SPACING.xs),
  },
  sellerInfoCompactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.xs),
    marginBottom: verticalScale(SPACING.xs),
  },
  sellerInfoCompactText: {
    flex: 1,
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
  },
  cardTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  itemsCard: {
    marginHorizontal: moderateScale(SPACING.md),
    marginTop: verticalScale(SPACING.sm),
    marginBottom: verticalScale(SPACING.sm),
    padding: verticalScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.sm,
  },
  itemsCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.xs),
  },
  viewAllText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  itemRowCompact: {
    flexDirection: 'row',
    marginBottom: verticalScale(SPACING.xs),
    paddingBottom: verticalScale(SPACING.xs),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  itemImageCompact: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: BORDER_RADIUS.sm,
    marginRight: scale(SPACING.sm),
  },
  itemDetailsCompact: {
    flex: 1,
    justifyContent: 'center',
  },
  itemNameCompact: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.medium,
    marginBottom: verticalScale(2),
  },
  itemMetaRowCompact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemVariantCompact: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize - 1),
  },
  itemPriceCompact: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  codTotalCard: {
    marginTop: verticalScale(SPACING.md),
    padding: moderateScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.green + '40',
  },
  codTotalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
    marginBottom: verticalScale(SPACING.xs),
  },
  codTotalLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  codTotalAmount: {
    fontSize: moderateScale(TYPOGRAPHY.h4.fontSize),
    fontWeight: FONTS.weight.bold,
    marginTop: verticalScale(SPACING.xs),
    marginBottom: verticalScale(SPACING.xs),
  },
  codTotalNote: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontStyle: 'italic',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
    marginBottom: verticalScale(SPACING.md),
  },
  pickupVideoCard: {
    marginHorizontal: moderateScale(SPACING.md),   
    padding: moderateScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.sm,
  },
  videoDescription: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    marginBottom: verticalScale(SPACING.md),
    lineHeight: moderateScale(18),
  },
  recordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
    gap: scale(SPACING.sm),
    ...SHADOWS.sm,
  },
  recordButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.white,
  },
  videoPreviewContainer: {
    alignItems: 'center',
    gap: verticalScale(SPACING.md),
  },
  videoPreview: {
    width: '100%',
    height: moderateScale(200),
    backgroundColor: COLORS.gray200,
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
  },
  videoPlayer: {
    width: '100%',
    height: '100%',
  },
  videoPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoPreviewText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: FONTS.weight.medium,
    marginTop: verticalScale(SPACING.sm),
  },
  retakeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(SPACING.sm),
    paddingHorizontal: moderateScale(SPACING.lg),
    borderRadius: BORDER_RADIUS.md,
    gap: scale(SPACING.sm),
  },
  retakeButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.white,
  },
  // Camera Modal Styles
  cameraContainer: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  cameraControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: verticalScale(SPACING.xl),
    paddingHorizontal: moderateScale(SPACING.md),
    alignItems: 'center',
  },
  closeCameraButton: {
    position: 'absolute',
    right: moderateScale(SPACING.sm),
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  recordingControls: {
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.md),
  },
  recordButtonCamera: {
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(40),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: COLORS.white,
  },
  recordButtonInner: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(30),
    backgroundColor: COLORS.white,
  },
  stopButtonCamera: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'center',
  },
  stopButtonInner: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(8),
    backgroundColor: COLORS.red500,
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 0, 0, 0.8)',
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.xs),
    borderRadius: BORDER_RADIUS.full,
    gap: scale(SPACING.xs),
  },
  recordingDot: {
    width: moderateScale(12),
    height: moderateScale(12),
    borderRadius: moderateScale(6),
    backgroundColor: COLORS.white,
  },
  recordingText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.white,
  },
  cameraPermissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: moderateScale(SPACING.lg),
  },
  cameraPermissionText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    color: COLORS.gray400,
    marginTop: verticalScale(SPACING.md),
    marginBottom: verticalScale(SPACING.lg),
    textAlign: 'center',
  },
  permissionButton: {
    paddingVertical: verticalScale(SPACING.md),
    paddingHorizontal: moderateScale(SPACING.lg),
    borderRadius: BORDER_RADIUS.md,
  },
  permissionButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.white,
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

export default OrderDetailsScreen;

