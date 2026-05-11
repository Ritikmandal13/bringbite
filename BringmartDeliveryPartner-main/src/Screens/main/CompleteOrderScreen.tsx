import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  Linking,
} from 'react-native';
import SwipeButton from 'rn-swipe-button';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS, COMPANY } from '../../Constants/constants';
import { useToast, CommonHeader } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { useAppSelector } from '../../store/hooks';
import api from '../../Api/api';
import OrderStorageService from '../../Services/OrderStorageService';
import ReachedStoreService from '../../Services/ReachedStoreService';
import StorageUtilityService from '../../Services/StorageUtilityService';

type RootStackParamList = {
  CompleteOrder: {
    orderId: number;
  };
  OrderCompleteSuccess: {
    orderId: number;
    bonusAmount: number;
    totalEarnings: number;
  };
  Dashboard: undefined;
};

type CompleteOrderRouteProp = RouteProp<RootStackParamList, 'CompleteOrder'>;

const { width: screenWidth } = Dimensions.get('window');

const CompleteOrderScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const route = useRoute<CompleteOrderRouteProp>();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { token } = useAppSelector((state) => state.auth) as { token: string | null };

  const orderId = route.params?.orderId;

  const buttonWidth = screenWidth - wp('10%');
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderTotal, setOrderTotal] = useState<number>(0);
  const [requiresOTP, setRequiresOTP] = useState<boolean>(false);
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']); // Array of 6 strings for 6 boxes
  const [showOtpInput, setShowOtpInput] = useState<boolean>(false);
  const [swipeButtonKey, setSwipeButtonKey] = useState<number>(0); // Key to reset SwipeButton
  const otpInputRefs = useRef<(TextInput | null)[]>([]);
  const otpContainerRef = useRef<View>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  
  // COD Payment states
  const [isCODOrder, setIsCODOrder] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [orderTotals, setOrderTotals] = useState<any>(null);
  const [qrImageUrl, setQrImageUrl] = useState<string | null>(null);
  const [qrId, setQrId] = useState<string | null>(null);
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [showQrCode, setShowQrCode] = useState<boolean>(false);
  const [isGeneratingQr, setIsGeneratingQr] = useState<boolean>(false);
  const [isCashCollected, setIsCashCollected] = useState<boolean>(false);
  const [qrPaymentCompleted, setQrPaymentCompleted] = useState<boolean>(false);
  const [isPollingQrPayment, setIsPollingQrPayment] = useState<boolean>(false);
  const qrPollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const qrPollingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startQrPaymentPollingRef = useRef<((qrId: string) => void) | null>(null);
  const pollingStartTimeRef = useRef<number | null>(null);

  // Load order data from local storage and calculate total
  useEffect(() => {
    const loadOrderData = async () => {
      if (!orderId) return;

      try {
        // First try to get data from OrderStorageService
        const orderStorageData = await OrderStorageService.getAcceptedOrder(orderId);
        
        let items: any[] = [];
        let paymentMethodFromData: string | null = null;
        let orderTotalsData: any = null;
        
        if (orderStorageData && orderStorageData.data) {
          const orderData = orderStorageData.data;
          
          // Try to get items from OrderStorageService data
          if (orderData.items && Array.isArray(orderData.items) && orderData.items.length > 0) {
            items = orderData.items;
            // Check payment_method from items array (first item's payment_method)
            if (items[0] && items[0].payment_method) {
              paymentMethodFromData = items[0].payment_method;
            }
          }
          
          // Get payment_method from orderData directly
          if (!paymentMethodFromData && orderData.payment_method) {
            paymentMethodFromData = orderData.payment_method;
          }
          
          // Get order_totals
          if (orderData.order_totals) {
            orderTotalsData = orderData.order_totals;
          }
        }
        
        // If items not found in OrderStorageService, try ReachedStoreService
        if (items.length === 0) {
          const reachedStoreData = await ReachedStoreService.getReachedStoreOrder(orderId);
          if (reachedStoreData && reachedStoreData.data) {
            if (reachedStoreData.data.items) {
              items = reachedStoreData.data.items;
              // Check payment_method from items array
              if (items[0] && items[0].payment_method) {
                paymentMethodFromData = items[0].payment_method;
              }
            }
            // Get payment_method from reached store data (using type assertion for optional property)
            const data = reachedStoreData.data as any;
            if (!paymentMethodFromData && data.payment_method) {
              paymentMethodFromData = data.payment_method;
            }
            // Get order_totals
            if (data.order_totals) {
              orderTotalsData = data.order_totals;
            }
          }
        }
        
        // Set payment method and check if COD
        if (paymentMethodFromData) {
          setPaymentMethod(paymentMethodFromData);
          setIsCODOrder(paymentMethodFromData === 'COD' || paymentMethodFromData === 'cod');
        }
        
        // Set order totals
        if (orderTotalsData) {
          setOrderTotals(orderTotalsData);  
        }
        
        // Calculate total order price (sum of sub_total)
        if (items.length > 0) {
          const total = items.reduce((sum: number, item: any) => {
            return sum + (item.sub_total || item.price || 0);
          }, 0);

          setOrderTotal(total);
          // If total > 10000, require OTP
          if (total > 10000) {
            setRequiresOTP(true);
          }
        } else if (orderTotalsData && orderTotalsData.total) {
          // Use order_totals.total if items not available
          setOrderTotal(orderTotalsData.total);
          if (orderTotalsData.total > 10000) {
            setRequiresOTP(true);
          }
        }
      } catch (error) {
        console.error('Error loading order data:', error);
      }
    };

    loadOrderData();
  }, [orderId]);
  
  // Cleanup QR polling on unmount
  useEffect(() => {
    return () => {
      if (qrPollingIntervalRef.current) {
        clearInterval(qrPollingIntervalRef.current);
      }
    };
  }, []);

  // Generate QR Code for COD orders
  const handleGenerateQrCode = useCallback(async () => {
    if (!orderId || !token || isGeneratingQr) return;

    setIsGeneratingQr(true);
    try {
      const response = await api.deliveryAPI.generateQrCode(token, orderId);
      
     
      if (response.status === 1 || response.status === true) {
        // Extract QR code image URL and ID from response
        const qrImageUrlValue = response.data?.qr_image_url || response.message?.qr_image_url || response.qr_image_url;
        const qrIdValue = response.data?.qr_id || response.message?.qr_id || response.qr_id;
        const paymentIdValue = response.data?.payment_id || response.data?.id || response.message?.payment_id || response.message?.id || null;
            
        
        if (qrImageUrlValue && qrIdValue) {
          setQrImageUrl(qrImageUrlValue);
          setQrId(qrIdValue);
          
          // Extract payment_id from response - check multiple possible locations
          // If payment_id is not available, use qr_id as fallback (some APIs use qr_id as payment_id)
          const extractedPaymentId = paymentIdValue || response.data?.payment_details?.id || response.data?.id || qrIdValue;
          
          if (qrIdValue) {
            // Set payment_id if available (for reference, but we'll use qr_id for verification)
            if (extractedPaymentId) {
              setPaymentId(extractedPaymentId);
            }
            setShowQrCode(true);
            showToast('QR code generated successfully', 'success');
            
            
            if (startQrPaymentPollingRef.current) {
              startQrPaymentPollingRef.current(qrIdValue);
            } else {
              console.error('startQrPaymentPolling function not available');
            }
          } else {
            console.error('QR ID missing from QR generation response');
            showToast('Failed to generate QR code: QR ID not found', 'error');
          }
        } else {
          console.error('QR data missing:', { qrImageUrlValue, qrIdValue });
          showToast('Failed to generate QR code', 'error');
        }
      } else {
        const message = typeof response.message === 'string' ? response.message : 'Failed to generate QR code';
        showToast(message, 'error');
      }
    } catch (error: any) {
      console.error('Error generating QR code:', error);
      showToast(error?.message || 'Failed to generate QR code', 'error');
    } finally {
      setIsGeneratingQr(false);
    }
  }, [orderId, token, isGeneratingQr, showToast]);

  // Handle order completion with QR payment
  const handleCompleteOrderWithQrPayment = useCallback(async () => {
    if (!orderId || !token || !qrId) {
      console.error('Missing data for completing order with QR payment');
      return;
    }
    
    setIsProcessing(true);
    
    try {
      // Convert OTP array to string
      const otpString = otp.join('');
      const otpValue: string | null = requiresOTP && otpString.trim() ? otpString.trim() : null;
      
      // Call completeQrPayment API
      const response = await api.deliveryAPI.completeQrPayment(
        token, 
        orderId, 
        'qr', 
        'Order delivered successfully',
        otpValue || ''
      );
      
   
      
      if (response.status === 1 || response.status === true) {
        // Update order status in local storage
        try {
          const responseData = response.data || response;
          await OrderStorageService.saveCompleteOrderResponse(orderId, responseData);
          
          // Clear all order-related storage data after successful completion
          try {
            await StorageUtilityService.clearOrderStorageData();
          } catch (error) {
            console.error('Error clearing order storage data:', error);
          }
        } catch (error) {
          console.error('Error saving complete order response:', error);
        }
        
        // Navigate to success screen
        navigation.navigate('OrderCompleteSuccess', {
          orderId,
          orderResponse: response,
        });
      } else {
        const message = typeof response.message === 'string' ? response.message : 'Failed to complete order';
        showToast(message, 'error');
        setIsProcessing(false);
      }
    } catch (error: any) {
      console.error('Error completing order with QR payment:', error);
      showToast(error?.message || 'Failed to complete order', 'error');
      setIsProcessing(false);
    }
  }, [orderId, token, qrId, otp, requiresOTP, navigation, showToast]);

  // Stop QR payment polling
  const stopQrPaymentPolling = useCallback(() => {
    if (qrPollingIntervalRef.current) {
      clearInterval(qrPollingIntervalRef.current);
      qrPollingIntervalRef.current = null;
    }
    if (qrPollingTimeoutRef.current) {
      clearTimeout(qrPollingTimeoutRef.current);
      qrPollingTimeoutRef.current = null;
    }
    pollingStartTimeRef.current = null;
    setIsPollingQrPayment(false);
  }, []);

  // Start polling for QR payment status
  const startQrPaymentPolling = useCallback((qrId: string) => {  
    
    // Clear existing polling and timeout
    if (qrPollingIntervalRef.current) {
      clearInterval(qrPollingIntervalRef.current);
      qrPollingIntervalRef.current = null;
    }
    if (qrPollingTimeoutRef.current) {
      clearTimeout(qrPollingTimeoutRef.current);
      qrPollingTimeoutRef.current = null;
    }
    
    setIsPollingQrPayment(true);
    pollingStartTimeRef.current = Date.now();
    
    // Store qrId in ref to ensure it's accessible in the interval
    const currentQrId = qrId;
    const currentOrderId = orderId;
    const currentToken = token;
    
    if (!currentOrderId || !currentToken || !currentQrId) {
      console.error('Missing required data for polling:', { currentOrderId, currentToken, currentQrId });
      setIsPollingQrPayment(false);
      return;
    }
    
    // Set timeout to stop polling after 5 minutes (300000 ms)
    qrPollingTimeoutRef.current = setTimeout(() => { 
      stopQrPaymentPolling();
      showToast('Payment polling timeout. Please try again or collect cash.', 'error');
    }, 300000); // 5 minutes = 300000 milliseconds
    
    // Poll every 2-3 seconds
    qrPollingIntervalRef.current = setInterval(async () => {
      // Check if 5 minutes have passed
      if (pollingStartTimeRef.current && Date.now() - pollingStartTimeRef.current >= 300000) {     
        stopQrPaymentPolling();
        showToast('Payment polling timeout. Please try again or collect cash.', 'error');
        return;
      }     
 
      
      try {
        const response = await api.deliveryAPI.verifyQrPayment(currentToken, currentOrderId, currentQrId);
             
        if (response.status === 1 || response.status === true) {
          // Check payment status - payment_status === 'captured' and is_success === true
          const paymentStatus = response.data?.payment_status;
          const isSuccess = response.data?.is_success;
          const isPaymentCompleted = paymentStatus === 'captured' && isSuccess === true;
          
          // Update payment_id if it's returned in the verification response (when payment is actually made)
          const returnedPaymentId = response.data?.payment_id;
          if (returnedPaymentId) {         
            setPaymentId(returnedPaymentId);
          }
                
          
          if (isPaymentCompleted) {
            // Stop polling
            stopQrPaymentPolling();
            setQrPaymentCompleted(true);
            showToast('Payment received successfully!', 'success');
        
            
            // Automatically complete the order with QR payment
            handleCompleteOrderWithQrPayment();
          }
        } 
      } catch (error: any) {
       throw error;       
        // Continue polling on error
      }
    }, 2500); // Poll every 2.5 seconds    
   
  }, [orderId, token, showToast, stopQrPaymentPolling, handleCompleteOrderWithQrPayment]);
  
  // Update ref when function changes
  useEffect(() => {
    startQrPaymentPollingRef.current = startQrPaymentPolling;
  }, [startQrPaymentPolling]);

  const handleCompleteOrder = useCallback(async () => {
    if (!orderId || isProcessing || !token) return;

    // For COD orders, validate payment method
    if (isCODOrder) {
      // If QR code was generated, check if payment is completed
      if (showQrCode && qrId && !qrPaymentCompleted && !isCashCollected) {
        showToast('Please wait for QR payment to complete or collect cash', 'error');
        // Reset SwipeButton
        setSwipeButtonKey(prev => prev + 1);
        return;
      }
      
      // If QR code was shown but payment not completed and cash not collected
      if (showQrCode && !qrPaymentCompleted && !isCashCollected) {
        showToast('Please wait for payment to complete or collect cash', 'error');
        // Reset SwipeButton
        setSwipeButtonKey(prev => prev + 1);
        return;
      }
      
      // If neither QR payment completed nor cash collected
      if (!qrPaymentCompleted && !isCashCollected) {
        showToast('Please collect payment via QR code or cash before completing order', 'error');
        // Reset SwipeButton
        setSwipeButtonKey(prev => prev + 1);
        return;
      }
    }

    // Convert OTP array to string
    const otpString = otp.join('');

    // If OTP is required but not entered, show input
    if (requiresOTP && !otpString.trim()) {
      setShowOtpInput(true);
      showToast('Please enter OTP to complete order', 'error');
      // Reset SwipeButton
      setSwipeButtonKey(prev => prev + 1);
      // Focus first OTP input and scroll to it
      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
        handleOtpFocus(0);
      }, 400);
      return;
    }

    // Validate OTP format (should be 6 digits)
    if (requiresOTP && otpString.trim().length !== 6) {
      showToast('Please enter a valid 6-digit OTP', 'error');
      // Reset SwipeButton
      setSwipeButtonKey(prev => prev + 1);
      return;
    }

    setIsProcessing(true);
    
    // Stop QR polling if active
    stopQrPaymentPolling();

    try {
      // For COD orders, use completeQrPayment API if QR was used, otherwise use completeOrder
      if (isCODOrder && qrPaymentCompleted && qrId) {
        // Complete order with QR payment
        const otpValue: string | null = requiresOTP && otpString.trim() ? otpString.trim() : null;
        const response = await api.deliveryAPI.completeQrPayment(
          token, 
          orderId, 
          'qr', 
          'Order delivered successfully',
          otpValue || ''
        );

        if (response.status === 1 || response.status === true) {
          // Update order status in local storage
          try {
            const responseData = response.data || response;
            await OrderStorageService.saveCompleteOrderResponse(orderId, responseData);
            
            // Clear all order-related storage data after successful completion
            try {
              await StorageUtilityService.clearOrderStorageData();
            } catch (error) {
              console.error('Error clearing order storage data:', error);
            }
          } catch (error) {
            console.error('Error saving complete order response:', error);
          }

          // Navigate to success screen
          navigation.navigate('OrderCompleteSuccess', {
            orderId,
            orderResponse: response,
          });
        } else {
          const message = typeof response.message === 'string' ? response.message : 'Failed to complete order';
          showToast(message, 'error');
          // Reset SwipeButton on failure
          setSwipeButtonKey(prev => prev + 1);
        }
      } else {
        // Regular order completion (non-COD or cash payment)
        const otpValue: string | null = requiresOTP && otpString.trim() ? otpString.trim() : null;
        const response = await api.deliveryAPI.completeOrder(token, orderId, otpValue as any);

        if (response.status === 1 || response.status === true) {
          // Update order status in local storage
          try {
            const responseData = response.data || response;
            await OrderStorageService.saveCompleteOrderResponse(orderId, responseData);
            
            // Clear all order-related storage data after successful completion
            try {
              await StorageUtilityService.clearOrderStorageData();
            } catch (error) {
              console.error('Error clearing order storage data:', error);
            }
          } catch (error) {
            console.error('Error saving complete order response:', error);
          }

          // Navigate to success screen
          navigation.navigate('OrderCompleteSuccess', {
            orderId,
            orderResponse: response,
          });
        } else {
          const message = typeof response.message === 'string' ? response.message : 'Failed to complete order';
          showToast(message, 'error');
          // Reset SwipeButton on failure
          setSwipeButtonKey(prev => prev + 1);
        }
      }
    } catch (error: any) {
      console.error('Error completing order:', error);
      showToast(error?.message || 'Failed to complete order', 'error');
      // Reset SwipeButton on error
      setSwipeButtonKey(prev => prev + 1);
    } finally {
      setIsProcessing(false);
    }
  }, [orderId, token, isProcessing, navigation, showToast, requiresOTP, otp, isCODOrder, showQrCode, qrPaymentCompleted, qrId, isCashCollected, stopQrPaymentPolling]);

  // Handle OTP input change
  const handleOtpChange = useCallback((value: string, index: number) => {
    // Only allow digits
    const numericValue = value.replace(/\D/g, '');
    
    if (numericValue.length > 1) {
      // Handle paste: fill multiple boxes
      const newOtp = [...otp];
      const digits = numericValue.slice(0, 6).split('');
      digits.forEach((digit, i) => {
        if (index + i < 6) {
          newOtp[index + i] = digit;
        }
      });
      setOtp(newOtp);
      
      // Focus the next empty box or last box
      const nextIndex = Math.min(index + digits.length, 5);
      setTimeout(() => {
        otpInputRefs.current[nextIndex]?.focus();
      }, 50);
    } else {
      // Single digit input
      const newOtp = [...otp];
      newOtp[index] = numericValue;
      setOtp(newOtp);
      
      // Auto-focus next box if digit entered
      if (numericValue && index < 5) {
        setTimeout(() => {
          otpInputRefs.current[index + 1]?.focus();
        }, 50);
      }
    }
  }, [otp]);

  // Handle OTP backspace
  const handleOtpKeyPress = useCallback((key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      // If current box is empty and backspace pressed, focus previous box
      setTimeout(() => {
        otpInputRefs.current[index - 1]?.focus();
      }, 50);
    }
  }, [otp]);

  // Store OTP container Y position relative to ScrollView content
  const [otpContainerY, setOtpContainerY] = useState<number>(0);
  const contentViewRef = useRef<View>(null);

  // Scroll to OTP container when input is focused
  const handleOtpFocus = useCallback((index: number) => {
    // Wait for keyboard to open, then scroll to OTP container
    setTimeout(() => {
      if (scrollViewRef.current && otpContainerY > 0) {
        // Scroll to show OTP fields above keyboard
        scrollViewRef.current.scrollTo({
          y: Math.max(0, otpContainerY - verticalScale(150)),
          animated: true,
        });
      } else if (scrollViewRef.current) {
        // Fallback: scroll to end if position not available
        scrollViewRef.current.scrollToEnd({ animated: true });
      }
    }, 300); // Delay to wait for keyboard animation
  }, [otpContainerY]);

  // Handle OTP container onLayout to get position relative to content view
  const handleOtpContainerOnLayout = useCallback((event: any) => {
    const { y } = event.nativeEvent.layout;
    // Store Y position relative to the content view
    setOtpContainerY(y);
  }, []);

  // Reset OTP when showOtpInput changes
  useEffect(() => {
    if (!showOtpInput) {
      setOtp(['', '', '', '', '', '']);
    }
  }, [showOtpInput]);

  // Swipe button handler - using rn-swipe-button library

  const handleBack = () => {
    // Stop QR polling if active
    stopQrPaymentPolling();
    navigation.goBack();
  };

  const handleSupportPress = () => {
    Linking.openURL(`tel:${COMPANY.phone}`);
  };

  const handleHelpPress = () => {
    navigation.navigate('HelpCenter' as never);
  };

  return (
    <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />
      <CommonHeader
        title="Complete Order"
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

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={top}
      >
      <ScrollView
          ref={scrollViewRef}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
      >
        <View ref={contentViewRef} style={styles.content}>
          <View style={styles.iconContainer}>
            <View style={[styles.iconCircle, { backgroundColor: `${COLORS.green}20` }]}>
              <Ionicons name="checkmark-circle" size={moderateScale(80)} color={COLORS.green} />
            </View>
          </View>

          <Text style={[styles.title, { color: theme.colors.onSurface }]}>
            Ready to Complete Order?
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
            Slide the button to the right to complete the order delivery
          </Text>

          {/* COD Payment Section - Show if COD order */}
          {isCODOrder && orderTotals && orderTotals.total && (
            <View style={[styles.paymentContainer, { backgroundColor: theme.colors.surface }]}>
              <View style={styles.paymentHeader}>
                <Ionicons name="cash" size={moderateScale(24)} color={COLORS.green} />
                <Text style={[styles.paymentTitle, { color: theme.colors.onSurface }]}>
                  Collect ₹{orderTotals.total.toFixed(2)} via UPI
                </Text>
              </View>
              <Text style={[styles.paymentSubtitle, { color: theme.colors.onSurfaceVariant }]}>
                Payment goes directly to Bringmart
              </Text>

              {/* QR Code Section */}
              {!showQrCode ? (
                <TouchableOpacity
                  style={[styles.generateQrButton, { backgroundColor: COLORS.primary }]}
                  onPress={handleGenerateQrCode}
                  disabled={isGeneratingQr}
                  activeOpacity={0.8}
                >
                  {isGeneratingQr ? (
                    <>
                      <ActivityIndicator size="small" color={COLORS.white} />
                      <Text style={styles.generateQrButtonText}>Generating QR...</Text>
                    </>
                  ) : (
                    <>
                      <Ionicons name="qr-code" size={moderateScale(20)} color={COLORS.white} />
                      <Text style={styles.generateQrButtonText}>Click to see QR</Text>
                    </>
                  )}
                </TouchableOpacity>
              ) : (
                <View style={styles.qrCodeContainer}>
                  {qrImageUrl ? (
                    <View style={styles.qrCodeWrapper}>
                      <View style={styles.qrCodeImageContainer}>
                        <Image
                          source={{ uri: qrImageUrl }}
                          style={styles.qrCodeImage}
                          resizeMode="cover"
                        />
                      </View>
                      {isPollingQrPayment && (
                        <View style={styles.qrPollingIndicator}>
                          <ActivityIndicator size="small" color={COLORS.primary} />
                          <Text style={[styles.qrPollingText, { color: theme.colors.onSurfaceVariant }]}>
                            Waiting for payment...
                          </Text>
                        </View>
                      )}
                      {qrPaymentCompleted && (
                        <View style={styles.qrSuccessIndicator}>
                          <Ionicons name="checkmark-circle" size={moderateScale(24)} color={COLORS.green} />
                          <Text style={[styles.qrSuccessText, { color: COLORS.green }]}>
                            Payment Received
                          </Text>
                        </View>
                      )}
                    </View>
                  ) : (
                    <View style={styles.qrPlaceholder}>
                      <ActivityIndicator size="large" color={COLORS.primary} />
                      <Text style={[styles.qrPlaceholderText, { color: theme.colors.onSurfaceVariant }]}>
                        Loading QR code...
                      </Text>
                    </View>
                  )}
                  <Text style={[styles.qrInstruction, { color: theme.colors.onSurfaceVariant }]}>
                    Ask customer to scan
                  </Text>
                  <View style={styles.qrSecurityInfo}>
                    <Ionicons name="shield-checkmark" size={moderateScale(16)} color={COLORS.primary} />
                    <Text style={[styles.qrSecurityText, { color: theme.colors.onSurfaceVariant }]}>
                      100% secure payment to Bringmart
                    </Text>
                  </View>
                </View>
              )}

              {/* Divider */}
              <View style={styles.paymentDivider}>
                <View style={[styles.dividerLine, { backgroundColor: theme.colors.outline }]} />
                <Text style={[styles.dividerText, { color: theme.colors.onSurfaceVariant }]}>OR</Text>
                <View style={[styles.dividerLine, { backgroundColor: theme.colors.outline }]} />
              </View>

              {/* Cash Collection Checkbox */}
              <TouchableOpacity
                style={styles.cashCheckboxContainer}
                onPress={() => {
                  setIsCashCollected(!isCashCollected);
                  // If cash is selected, stop QR polling
                  if (!isCashCollected) {
                    stopQrPaymentPolling();
                  }
                }}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.checkbox,
                  {
                    backgroundColor: isCashCollected ? COLORS.green : 'transparent',
                    borderColor: isCashCollected ? COLORS.green : theme.colors.outline,
                  }
                ]}>
                  {isCashCollected && (
                    <Ionicons name="checkmark" size={moderateScale(16)} color={COLORS.white} />
                  )}
                </View>
                <Text style={[styles.cashCheckboxLabel, { color: theme.colors.onSurface }]}>
                  Collect cash: ₹{orderTotals.total.toFixed(2)}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* OTP Input Section - Show if order total > 10000 */}
          {requiresOTP && (
            <View style={[styles.otpContainer, { backgroundColor: theme.colors.surface }]}>
              <View style={styles.otpHeader}>
                <Ionicons name="shield-checkmark" size={moderateScale(24)} color={COLORS.primary} />
                <Text style={[styles.otpTitle, { color: theme.colors.onSurface }]}>
                  OTP Verification Required
                </Text>
              </View>
              <Text style={[styles.otpSubtitle, { color: theme.colors.onSurfaceVariant }]}>
                Order value (₹{orderTotal.toFixed(2)}) exceeds ₹10,000. Please enter OTP to complete delivery.
              </Text>

              {showOtpInput && (
                <View 
                  ref={otpContainerRef}
                  style={styles.otpInputContainer}
                  onLayout={handleOtpContainerOnLayout}
                >
                  <View style={styles.otpBoxesContainer}>
                    {otp.map((digit, index) => (
                  <TextInput
                        key={index}
                        ref={(ref) => {
                          otpInputRefs.current[index] = ref;
                        }}
                    style={[
                          styles.otpBox,
                      {
                        backgroundColor: theme.colors.background,
                        color: theme.colors.onSurface,
                            borderColor: digit ? COLORS.green : COLORS.gray300,
                            borderWidth: digit ? 2 : 1,
                          }
                        ]}
                        value={digit}
                        onChangeText={(text) => handleOtpChange(text, index)}
                        onKeyPress={({ nativeEvent }) => handleOtpKeyPress(nativeEvent.key, index)}
                    keyboardType="number-pad"
                        maxLength={1}
                        selectTextOnFocus
                        onFocus={() => handleOtpFocus(index)}
                  />
                    ))}
                  </View>
                  {otp.every(digit => digit !== '') && (
                    <View style={styles.otpValidIndicator}>
                      <Ionicons name="checkmark-circle" size={moderateScale(20)} color={COLORS.green} />
                      <Text style={[styles.otpValidText, { color: COLORS.green }]}>OTP Entered</Text>
                    </View>
                  )}
                </View>
              )}

              {!showOtpInput && (
                <TouchableOpacity
                  style={[styles.enterOtpButton, { backgroundColor: COLORS.primary }]}
                  onPress={() => {
                    setShowOtpInput(true);
                    // Focus first OTP input and scroll after a delay
                    setTimeout(() => {
                      otpInputRefs.current[0]?.focus();
                      handleOtpFocus(0);
                    }, 400);
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="keypad" size={moderateScale(18)} color={COLORS.white} />
                  <Text style={styles.enterOtpButtonText}>Enter OTP</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          <View style={styles.sliderContainer}>
            <SwipeButton
              key={swipeButtonKey}
              disabled={isProcessing}
              swipeSuccessThreshold={100}
              height={moderateScale(60)}
              width={buttonWidth}
              title="Slide to Complete"
              titleStyles={{
                fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
                fontWeight: FONTS.weight.semibold,
                color: COLORS.white,
              }}
              thumbIconBackgroundColor={COLORS.white}
              thumbIconBorderColor={COLORS.primary}
              thumbIconComponent={() => (
                isProcessing ? (
                  <ActivityIndicator size="small" color={COLORS.primary} />
                ) : (
                  <Ionicons name="arrow-forward" size={moderateScale(20)} color={COLORS.gray700} />
                )
              )}
              railBackgroundColor={COLORS.green}
              railBorderColor={COLORS.gray300}
              railFillBackgroundColor={COLORS.green}
              railFillBorderColor={COLORS.green}
              onSwipeSuccess={handleCompleteOrder}
              shouldResetAfterSuccess={false}
            />
          </View>

          <Text style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
            Swipe right → to confirm delivery completion
          </Text>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
});

CompleteOrderScreen.displayName = 'CompleteOrderScreen';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray50,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp('5%'),
    paddingVertical: verticalScale(SPACING.lg),
  },
  otpContainer: {
    width: '100%',
    padding: moderateScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    marginBottom: verticalScale(SPACING.lg),
    ...SHADOWS.sm,
  },
  otpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
    marginBottom: verticalScale(SPACING.sm),
  },
  otpTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
  },
  otpSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    marginBottom: verticalScale(SPACING.md),
    lineHeight: moderateScale(18),
  },
  otpInputContainer: {
    width: '100%',
    marginTop: verticalScale(SPACING.md),
    paddingHorizontal: moderateScale(SPACING.xs), // Add padding to keep boxes within card
  },
  otpBoxesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: scale(SPACING.xs), // Reduced gap to fit within card
    marginBottom: verticalScale(SPACING.sm),
    width: '100%',
  },
  otpBox: {
    flex: 1, // Use flex to distribute space evenly
    maxWidth: moderateScale(48), // Maximum width to prevent overflow
    height: moderateScale(56), // Slightly reduced height
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.bold,
    textAlign: 'center',
    ...SHADOWS.sm,
  },
  otpValidIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(SPACING.xs),
    marginTop: verticalScale(SPACING.sm),
  },
  otpValidText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  enterOtpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(SPACING.sm),
    paddingHorizontal: moderateScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    gap: scale(SPACING.sm),
  },
  enterOtpButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.white,
  },
  iconContainer: {
    marginBottom: verticalScale(SPACING.xl),
  },
  iconCircle: {
    width: moderateScale(160),
    height: moderateScale(160),
    borderRadius: moderateScale(80),
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: moderateScale(TYPOGRAPHY.h4.fontSize),
    fontWeight: TYPOGRAPHY.h4.fontWeight,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  subtitle: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    textAlign: 'center',
    marginBottom: verticalScale(SPACING['2xl']),
    paddingHorizontal: wp('5%'),
    lineHeight: moderateScale(22),
  },
  sliderContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.lg),
  },
  sliderTrack: {
    width: '100%',
    height: moderateScale(60),
    borderRadius: BORDER_RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    ...SHADOWS.md,
  },
  sliderContent: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    zIndex: 1,
  },
  sliderText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.white,
  },
  checkIconContainer: {
    position: 'absolute',
    right: wp('8%'),
  },
  sliderThumb: {
    position: 'absolute',
    left: 0,
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
    ...SHADOWS.lg,
  },
  thumbInner: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(SPACING.md),
    gap: scale(SPACING.sm),
  },
  processingText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
  },
  hint: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    textAlign: 'center',
    fontStyle: 'italic',
  },
  paymentContainer: {
    width: '100%',
    padding: moderateScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    marginBottom: verticalScale(SPACING.lg),
    ...SHADOWS.sm,
  },
  paymentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
    marginBottom: verticalScale(SPACING.xs),
  },
  paymentTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
  },
  paymentSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    marginBottom: verticalScale(SPACING.md),
  },
  generateQrButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(SPACING.md),
    paddingHorizontal: moderateScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    gap: scale(SPACING.sm),
    marginBottom: verticalScale(SPACING.sm),
  },
  generateQrButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.white,
  },
  qrCodeContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.md),
  },
  qrCodeWrapper: {
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  qrCodeImageContainer: {
    width: moderateScale(300),
    height: moderateScale(300),
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.white,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrCodeImage: {
    width: moderateScale(400),
    height: moderateScale(400),
  },
  qrPollingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.xs),
    marginTop: verticalScale(SPACING.sm),
  },
  qrPollingText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
  },
  qrSuccessIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.xs),
    marginTop: verticalScale(SPACING.sm),
  },
  qrSuccessText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  qrPlaceholder: {
    width: moderateScale(320),
    height: moderateScale(320),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.gray100,
    borderRadius: BORDER_RADIUS.md,
  },
  qrPlaceholderText: {
    marginTop: verticalScale(SPACING.sm),
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
  },
  qrInstruction: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    marginTop: verticalScale(SPACING.xs),
    textAlign: 'center',
  },
  qrSecurityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(SPACING.xs),
    marginTop: verticalScale(SPACING.sm),
  },
  qrSecurityText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
  },
  paymentDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: verticalScale(SPACING.md),
    gap: scale(SPACING.sm),
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
  },
  cashCheckboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
    paddingVertical: verticalScale(SPACING.sm),
  },
  checkbox: {
    width: moderateScale(24),
    height: moderateScale(24),
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cashCheckboxLabel: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: FONTS.weight.medium,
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

export default CompleteOrderScreen;

