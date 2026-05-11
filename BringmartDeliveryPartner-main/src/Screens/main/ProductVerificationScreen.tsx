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
  Platform,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS, COMPANY } from '../../Constants/constants';
import { useToast, CommonHeader } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import OrderStorageService from '../../Services/OrderStorageService';
import StorageUtilityService from '../../Services/StorageUtilityService';
import ReachedStoreService from '../../Services/ReachedStoreService';
import { Camera, useCameraDevices, VideoFile } from 'react-native-vision-camera';
import { request, check, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { useAppSelector } from '../../store/hooks';
import api from '../../Api/api';
import Video from 'react-native-video';

type RootStackParamList = {
  ProductVerification: {
    orderId: number;
  };
  CompleteOrder: {
    orderId: number;
  };
  Dashboard: undefined;
};

type ProductVerificationRouteProp = RouteProp<RootStackParamList, 'ProductVerification'>;

const { width, height } = Dimensions.get('window');

const ProductVerificationScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const route = useRoute<ProductVerificationRouteProp>();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { token } = useAppSelector((state) => state.auth) as { token: string | null };

  const [refreshing, setRefreshing] = useState(false);
  const [orderData, setOrderData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showCamera, setShowCamera] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVideo, setRecordedVideo] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [defectNotes, setDefectNotes] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [orderTotals, setOrderTotals] = useState<any>(null);

  // Camera setup
  const cameraRef = useRef<Camera>(null);
  const devices = useCameraDevices();
  const device = devices.find(d => d.position === 'back');
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const orderId = route.params?.orderId;

  // Fetch order details from localStorage
  const fetchOrderDetails = useCallback(async () => {
    if (!orderId) {
      console.warn('ProductVerificationScreen: Missing orderId:', { orderId });
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      // Get order data from OrderStorageService
      const orderStorageData = await OrderStorageService.getAcceptedOrder(orderId);

      if (orderStorageData && orderStorageData.order_status) {
        const orderStatus = orderStorageData.order_status;

        // If order status is product_verified, navigate to CompleteOrderScreen
        if (orderStatus === 'product_verified') {
          setLoading(false);
          navigation.navigate('CompleteOrder', { orderId });
          return;
        }

        // If order status is reached_customer, load the data
        if (orderStatus === 'reached_customer') {        
          const data = orderStorageData.data || {};

          let items: any[] = [];
          let customerInfo: any = null;
          let paymentMethodFromData: string | null = null;
          let orderTotalsData: any = null;

          // Try to get items from OrderStorageService data first
          if (data.items && Array.isArray(data.items) && data.items.length > 0) {
            items = data.items;          

            // Check payment_method from items array (first item's payment_method)
            if (items[0] && items[0].payment_method) {
              paymentMethodFromData = items[0].payment_method;
            }
          }

          // Get order_totals from data
          if (data.order_totals) {
            orderTotalsData = data.order_totals;
          }

          // Try to get customer_info from OrderStorageService data
          if (data.customer_info) {
            customerInfo = data.customer_info;            
          }

          // If items not found in OrderStorageService, try ReachedStoreService
          if (items.length === 0) {           
            try {
              const reachedStoreData = await ReachedStoreService.getReachedStoreOrder(orderId);
              if (reachedStoreData && reachedStoreData.data && reachedStoreData.data.items) {
                items = reachedStoreData.data.items;                
              }
            } catch (error) {
              throw error;
            }
          }

          // If customer_info not found, try to get from other order statuses
          if (!customerInfo) {           
            // Try to get from picked_up status data
            try {
              const allOrders = await OrderStorageService.getAllAcceptedOrders();
              const orderKey = orderId.toString();

              // Check if there's data in other statuses
              if (allOrders[orderKey]) {
                const orderData = allOrders[orderKey];
                if (orderData.data) {
                  // Try to get customer info from picked_up data
                  if (orderData.data.customer) {
                    customerInfo = orderData.data.customer;                 
                  } else if (orderData.data.customer_info) {
                    customerInfo = orderData.data.customer_info;               
                  }
                }
              }
            } catch (error) {
              console.error('ProductVerificationScreen: Error fetching customer info from other statuses:', error);
            }
          }          

          // Set order data even if some fields are missing
          setOrderData({
            items: items,
            can_upload_defects: data.can_upload_defects !== undefined ? data.can_upload_defects : true,
            customer_info: customerInfo,
            payment_method: paymentMethodFromData,
            order_totals: orderTotalsData,
          });
          setPaymentMethod(paymentMethodFromData);
          setOrderTotals(orderTotalsData);
          setLoading(false);
          return;
        }

        // If order status is before reached_customer, navigate to appropriate screen
        if (orderStatus === 'picked_up') {
          setLoading(false);
          navigation.navigate('UserDetails', { orderId });
          return;
        }

        if (orderStatus === 'reached_store') {
          setLoading(false);
          navigation.navigate('OrderDetails', { orderId });
          return;
        }

        if (orderStatus === 'accepted') {
          setLoading(false);
          navigation.navigate('StoreDetails', { orderId });
          return;
        }
      }

      // If order not found in local storage, show empty state
      setLoading(false);
    } catch (error: any) {
      console.error('Error loading order details:', error);
      setLoading(false);
    }
  }, [orderId, navigation]);

  useEffect(() => {
    fetchOrderDetails();
    // Don't request permission on mount - only when user clicks record button
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrderDetails();
    setRefreshing(false);
  };

  const handleCall = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const handleBack = () => {
    navigation.navigate('Dashboard');
  };

  const handleSupportPress = () => {
    Linking.openURL(`tel:${COMPANY.phone}`);
  };

  const handleHelpPress = () => {
    navigation.navigate('HelpCenter' as never);
  };

  const handleStartCamera = async () => {
    // Request camera permission when user clicks record button
    const cameraPermission = Platform.select({
      android: PERMISSIONS.ANDROID.CAMERA,
      ios: PERMISSIONS.IOS.CAMERA,
    });

    try {
      // Check current permission status
      let status = await check(cameraPermission!);

      // If not granted, request permission
      if (status !== RESULTS.GRANTED) {
        status = await request(cameraPermission!);
      }

      // If still not granted, show alert and return
      if (status !== RESULTS.GRANTED) {
        Alert.alert(
          'Camera Permission Required',
          'Please grant camera permission to record product verification video.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Permission granted, update state
      setHasPermission(true);

      // Check if camera device is available
      if (!device) {
        showToast('Camera not available', 'error');
        return;
      }

      // Open camera
      setShowCamera(true);
    } catch (error) {
      console.error('Permission error:', error);
      Alert.alert(
        'Permission Error',
        'Failed to request camera permission. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleStopCamera = () => {
    setShowCamera(false);
    setIsRecording(false);
  };

  const startRecording = async () => {
    if (!cameraRef.current || !device) {
      showToast('Camera not ready', 'error');
      return;
    }

    try {
      setIsRecording(true);
      await cameraRef.current.startRecording({
        flash: 'off',
        onRecordingFinished: (video: VideoFile) => {
          setRecordedVideo(`file://${video.path}`);
          setIsRecording(false);
          // Close camera modal and return to product verification screen
          setShowCamera(false);
          showToast('Video recorded successfully', 'success');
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
  };

  const stopRecording = async () => {
    try {
      await cameraRef.current?.stopRecording();
      setIsRecording(false);
      // Camera will close automatically when onRecordingFinished callback is triggered
      // This will navigate back to product verification screen
    } catch (error) {
      console.error('Error stopping recording:', error);
      setIsRecording(false);
      // Close camera modal on error to return to product verification screen
      setShowCamera(false);
    }
  };

  const handleRetakeVideo = () => {
    setRecordedVideo(null);
    setDefectNotes('');
    setShowCamera(true);
  };

  // Suggested notes for quick selection
  const noteSuggestions = [
    'All products verified and in good condition',
    'Products are sealed and intact',
    'No damage found, ready for delivery',
    'Minor packaging issue noted',
    'Products match order details',
    'All items checked and verified',
  ];

  const handleSuggestionPress = (suggestion: string) => {
    if (defectNotes.trim() === '') {
      setDefectNotes(suggestion);
    } else {
      setDefectNotes(prev => prev + '. ' + suggestion);
    }
  };

  const handleUploadVideo = async () => {
    if (!recordedVideo) {
      showToast('Please record a video first', 'error');
      return;
    }

    if (!token) {
      showToast('Authentication error. Please login again.', 'error');
      return;
    }

    if (!orderId) {
      showToast('Order ID not found', 'error');
      return;
    }

    setUploading(true);
    try {
      // Validate video path
      if (!recordedVideo || typeof recordedVideo !== 'string') {
        throw new Error('Invalid video file path');
      }
      // Use the recorded video path directly (FormData will handle the file:// prefix)
      const response = await api.deliveryAPI.productVerification(token, orderId, recordedVideo, defectNotes.trim() || '');

      // Update order status in local storage with status "product_verified"
      if (response.status === 1 || response.status === true) {
        try {
          // Store complete response data: prefer response.data, fallback to response.message, then response
          const responseData = response.data || response.message || response;

          // Create order status data with complete API response
          const productVerificationData = {
            // Store complete API response data
            ...(typeof responseData === 'object' ? responseData : {}),
            // Ensure we have the key fields
            uploaded_video: responseData?.uploaded_video || responseData?.uploaded_video || null,
            video_size: responseData?.video_size || responseData?.video_size || null,
            message: response.message || responseData?.message || 'Video uploaded successfully',
            // Additional metadata
            video_uploaded: true,
            upload_timestamp: new Date().toISOString(),
            defect_notes: defectNotes.trim() || null,
          };

          // Save to local storage with order_status 'product_verified'
          await OrderStorageService.saveProductVerificationResponse(orderId, productVerificationData);
          // Verify data was stored
          const allStorageData = await StorageUtilityService.getAllStorageData();         

        } catch (error) {
          console.error('Error updating product verification in storage:', error);
        }
      }

      showToast('Video uploaded successfully', 'success');
      // Navigate to CompleteOrderScreen after successful upload
      setTimeout(() => {
        navigation.navigate('CompleteOrder', { orderId });
      }, 1000);
    } catch (error: any) {
      console.error('Error uploading video:', error);
      const errorMessage = error?.message || 'Failed to upload video. Please try again.';
      showToast(errorMessage, 'error');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
        <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />
        <CommonHeader
          title="Product Verification"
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

  if (!orderData) {
    return (
      <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
        <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />
        <CommonHeader
          title="Product Verification"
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

  const customerInfo = orderData.customer_info || {};
  const items = orderData.items || [];
  const canUploadDefects = orderData.can_upload_defects || false;

  return (
    <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />
      <CommonHeader
        title="Product Verification"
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
        {/* Success Message */}
        <View style={[styles.successCard, { backgroundColor: theme.colors.surface }]}>
          <Ionicons name="checkmark-circle" size={moderateScale(64)} color={COLORS.green} />
          <Text style={[styles.successTitle, { color: theme.colors.onSurface }]}>
            Reached Customer Location
          </Text>
          <Text style={[styles.successMessage, { color: theme.colors.onSurfaceVariant }]}>
            Please verify the products before delivery completion.
          </Text>
        </View>

        {/* Customer Info Card */}
        {customerInfo && Object.keys(customerInfo).length > 0 && (
          <View style={[styles.customerCard, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.cardHeader}>
              <Ionicons name="person" size={moderateScale(20)} color={COLORS.primary} />
              <Text style={[styles.cardTitle, { color: theme.colors.onSurface }]}>
                Customer Information
              </Text>
            </View>

            <View style={styles.customerContent}>
              <View style={styles.customerHeader}>
                {customerInfo.profile_photo ? (
                  <Image source={{ uri: customerInfo.profile_photo }} style={styles.customerPhoto} />
                ) : (
                  <View style={styles.customerPhotoPlaceholder}>
                    <Ionicons name="person" size={moderateScale(24)} color={COLORS.white} />
                  </View>
                )}
                <View style={styles.customerInfo}>
                  <Text style={[styles.customerName, { color: theme.colors.onSurface }]}>
                    {customerInfo.name || 'N/A'}
                  </Text>
                  {customerInfo.mobile && (
                    <TouchableOpacity
                      style={styles.phoneContainer}
                      onPress={() => handleCall(customerInfo.mobile)}
                    >
                      <Ionicons name="call" size={moderateScale(14)} color={COLORS.green} />
                      <Text style={[styles.phoneText, { color: COLORS.green }]}>
                        {customerInfo.mobile}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              {customerInfo.address && (
                <View style={styles.addressContainer}>
                  <Ionicons name="location" size={moderateScale(16)} color={COLORS.gray600} />
                  <Text style={[styles.addressText, { color: theme.colors.onSurfaceVariant }]}>
                    {customerInfo.address}
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Items Card */}
        {items.length > 0 && (
          <View style={[styles.itemsCard, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.cardHeader}>
              <Ionicons name="cube" size={moderateScale(20)} color={COLORS.primary} />
              <Text style={[styles.cardTitle, { color: theme.colors.onSurface }]}>
                Order Items ({items.length})
              </Text>
            </View>

            <View style={styles.itemsList}>
              {items.map((item: any, index: number) => (
                <View
                  key={item.id || index}
                  style={[
                    styles.itemRow,
                    index === items.length - 1 && styles.itemRowLast
                  ]}
                >
                  {item.image && (
                    <Image source={{ uri: item.image }} style={styles.itemImage} />
                  )}
                  <View style={styles.itemDetails}>
                    <Text style={[styles.itemName, { color: theme.colors.onSurface }]} numberOfLines={2}>
                      {item.product_name || 'Product'}
                    </Text>
                    <View style={styles.itemFooter}>
                      <View style={styles.itemFooterLeft}>
                        {item.variant_name && (
                          <Text style={[styles.itemVariant, { color: theme.colors.onSurfaceVariant }]}>
                            {item.variant_name}
                          </Text>
                        )}
                        <Text style={[styles.itemQuantity, { color: theme.colors.onSurfaceVariant }]}>
                          Qty: {item.quantity || 1}
                        </Text>
                      </View>
                      {paymentMethod === 'COD' && (
                        <Text style={[styles.itemPrice, { color: COLORS.green }]}>
                          ₹{item.sub_total?.toFixed(2) || item.price?.toFixed(2) || '0.00'}
                        </Text>
                      )}
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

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

        {/* Product Verification Video Section */}
        <View style={[styles.videoCard, { backgroundColor: theme.colors.surface }]}>
          <View style={styles.cardHeader}>
            <Ionicons name="videocam" size={moderateScale(20)} color={COLORS.primary} />
            <Text style={[styles.cardTitle, { color: theme.colors.onSurface }]}>
              Product Verification Video
            </Text>
          </View>

          <Text style={[styles.videoDescription, { color: theme.colors.onSurfaceVariant }]}>
            Record a video of the products to verify they are in good condition before delivery. Video upload is mandatory to complete product verification.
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
            <>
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

              {/* Notes Section */}
              <View style={styles.notesSection}>
                <Text style={[styles.notesLabel, { color: theme.colors.onSurface }]}>
                  Defect Notes (Optional)
                </Text>
                <Text style={[styles.notesSubLabel, { color: theme.colors.onSurfaceVariant }]}>
                  Add any notes about product condition or defects
                </Text>

                {/* Suggestions */}
                <View style={styles.suggestionsContainer}>
                  <Text style={[styles.suggestionsLabel, { color: theme.colors.onSurfaceVariant }]}>
                    Quick Suggestions:
                  </Text>
                  <View style={styles.suggestionsRow}>
                    {noteSuggestions.slice(0, 3).map((suggestion, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[styles.suggestionChip, { backgroundColor: theme.colors.surface, borderColor: COLORS.gray300 }]}
                        onPress={() => handleSuggestionPress(suggestion)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.suggestionText, { color: theme.colors.onSurface }]} numberOfLines={2}>
                          {suggestion}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <View style={styles.suggestionsRow}>
                    {noteSuggestions.slice(3).map((suggestion, index) => (
                      <TouchableOpacity
                        key={index + 3}
                        style={[styles.suggestionChip, { backgroundColor: theme.colors.surface, borderColor: COLORS.gray300 }]}
                        onPress={() => handleSuggestionPress(suggestion)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.suggestionText, { color: theme.colors.onSurface }]} numberOfLines={2}>
                          {suggestion}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Notes Input */}
                <TextInput
                  style={[
                    styles.notesInput,
                    {
                      backgroundColor: theme.colors.surface,
                      color: theme.colors.onSurface,
                      borderColor: COLORS.gray300,
                    }
                  ]}
                  placeholder="Type your notes here or select from suggestions above..."
                  placeholderTextColor={COLORS.gray500}
                  value={defectNotes}
                  onChangeText={setDefectNotes}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>
            </>
          )}
        </View>

        {/* Defect Upload Info */}
        {canUploadDefects && (
          <View style={[styles.infoCard, { backgroundColor: COLORS.blue + '20' }]}>
            <Ionicons name="information-circle" size={moderateScale(20)} color={COLORS.blue} />
            <Text style={[styles.infoText, { color: theme.colors.onSurface }]}>
              You can upload defect images if there are any issues with the order.
            </Text>
          </View>
        )}

        {/* Upload Video Button */}
        <TouchableOpacity
          style={[
            styles.completeButton,
            {
              backgroundColor: recordedVideo ? COLORS.green : COLORS.gray400,
              opacity: recordedVideo ? 1 : 0.6,
            }
          ]}
          onPress={handleUploadVideo}
          activeOpacity={0.8}
          disabled={!recordedVideo || uploading}
        >
          {uploading ? (
            <>
              <Ionicons name="cloud-upload-outline" size={moderateScale(20)} color={COLORS.white} />
              <Text style={styles.completeButtonText}>Uploading...</Text>
            </>
          ) : (
            <>
              <Ionicons name="cloud-upload-outline" size={moderateScale(20)} color={COLORS.white} />
              <Text style={styles.completeButtonText}>Upload Video</Text>
            </>
          )}
        </TouchableOpacity>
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
});

ProductVerificationScreen.displayName = 'ProductVerificationScreen';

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
  scrollView: {
    flex: 1,
  },
  successCard: {
    marginHorizontal: moderateScale(SPACING.md),
    marginTop: verticalScale(SPACING.sm),
    padding: moderateScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  successTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: TYPOGRAPHY.h5.fontWeight,
    marginTop: verticalScale(SPACING.md),
    textAlign: 'center',
  },
  successMessage: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    marginTop: verticalScale(SPACING.sm),
    textAlign: 'center',
  },
  customerCard: {
    marginHorizontal: moderateScale(SPACING.md),
    marginTop: verticalScale(SPACING.sm),
    padding: moderateScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.md),
    gap: scale(SPACING.sm),
  },
  cardTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
  },
  customerContent: {
    gap: verticalScale(SPACING.md),
  },
  customerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.md),
  },
  customerPhoto: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(30),
  },
  customerPhotoPlaceholder: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(30),
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
    marginBottom: verticalScale(SPACING.xs),
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.xs),
  },
  phoneText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: scale(SPACING.sm),
    paddingTop: verticalScale(SPACING.sm),
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  addressText: {
    flex: 1,
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    lineHeight: moderateScale(20),
  },
  itemsCard: {
    marginHorizontal: moderateScale(SPACING.md),
    marginTop: verticalScale(SPACING.sm),
    padding: moderateScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.sm,
  },
  itemsList: {
    gap: verticalScale(SPACING.md),
  },
  itemRow: {
    flexDirection: 'row',
    gap: scale(SPACING.md),
    paddingBottom: verticalScale(SPACING.md),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  itemRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  itemImage: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: BORDER_RADIUS.sm,
  },
  itemDetails: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemName: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    marginBottom: verticalScale(SPACING.xs),
  },
  itemVariant: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: verticalScale(SPACING.xs),
  },
  itemFooterLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
    flexWrap: 'wrap',
  },
  itemQuantity: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
  },
  itemPrice: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  videoCard: {
    marginHorizontal: moderateScale(SPACING.md),
    marginTop: verticalScale(SPACING.sm),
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
  notesSection: {
    marginTop: verticalScale(SPACING.md),
  },
  notesLabel: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
    marginBottom: verticalScale(SPACING.xs),
  },
  notesSubLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    marginBottom: verticalScale(SPACING.md),
  },
  suggestionsContainer: {
    marginBottom: verticalScale(SPACING.sm),
  },
  suggestionsLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    marginBottom: verticalScale(SPACING.sm),
  },
  suggestionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(SPACING.sm),
    marginBottom: verticalScale(SPACING.sm),
  },
  suggestionChip: {
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.xs),
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    flex: 1,
    minWidth: '30%',
    maxWidth: '48%',
  },
  suggestionText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    textAlign: 'center',
  },
  notesInput: {
    minHeight: verticalScale(100),
    padding: moderateScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    marginTop: verticalScale(SPACING.sm),
    ...SHADOWS.sm,
  },
  infoCard: {
    marginHorizontal: moderateScale(SPACING.md),
    marginTop: verticalScale(SPACING.md),
    padding: moderateScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: scale(SPACING.sm),
  },
  infoText: {
    flex: 1,
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    lineHeight: moderateScale(18),
  },
  completeButton: {
    marginHorizontal: moderateScale(SPACING.md),
    marginTop: verticalScale(SPACING.lg),
    paddingVertical: verticalScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(SPACING.sm),
    ...SHADOWS.md,
  },
  completeButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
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
  codTotalCard: {
    marginHorizontal: moderateScale(SPACING.md),
    marginTop: verticalScale(SPACING.sm),
    padding: moderateScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.green + '40',
    ...SHADOWS.sm,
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

export default ProductVerificationScreen;

