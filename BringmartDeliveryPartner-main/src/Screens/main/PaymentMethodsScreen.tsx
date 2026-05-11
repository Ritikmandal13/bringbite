import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  RefreshControl,
  Alert,
  Image,
  Linking,
  Animated,
  Modal,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { useToast, Header, Footer, ContentLoader } from '../../Components';
import CustomButton from '../../Components/Buttons/CustomButton';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { useAppSelector } from '../../store/hooks';
import api from '../../Api/api';
import RazorpayService from '../../Services/RazorpayService';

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
  WithdrawRequest: undefined;
  WithdrawHistory: undefined;
  CashDeposit: undefined;
  PaymentMethods: {
    orderData?: any;
  };
};

type PaymentMethodsNavigationProp = NativeStackNavigationProp<RootStackParamList, 'PaymentMethods'>;

interface PaymentMethodsScreenProps {
  route?: {
    params?: {
      orderData?: any;
    };
  };
}

interface PaymentMethod {
  id: string;
  name: string;
  icon: string;
  description: string;
  isEnabled: boolean;
  type: 'upi' | 'card' | 'netbanking' | 'wallet' | 'emi' | 'bme';
}

interface UPIOption {
  id: string;
  name: string;
  icon: string;
  package: string;
  isEnabled: boolean;
  logo?: string;
  upiId?: string;
}

const PaymentMethodsScreen: React.FC<PaymentMethodsScreenProps> = React.memo(({ route }) => {
  const navigation = useNavigationWithLoading();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { user, token } = useAppSelector((state: any) => state.auth);

  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string | null>(null);
  const [orderData, setOrderData] = useState<any>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [showUPIOptions, setShowUPIOptions] = useState(false);
  const [selectedUPIApp, setSelectedUPIApp] = useState<string | null>(null);
  const [upiOptions, setUpiOptions] = useState<UPIOption[]>([]);
  const [modalAnimation] = useState(new Animated.Value(0));

  // Get order data from route params
  React.useEffect(() => {
    if (route?.params?.orderData) {
      setOrderData(route.params.orderData);
    }
  }, [route?.params?.orderData]);

  // Initialize payment methods
  useEffect(() => {
    initializePaymentMethods();
  }, []);

  const initializePaymentMethods = useCallback(() => {
    const methods: PaymentMethod[] = [
      {
        id: 'bme',
        name: 'BME Wallet',
        icon: 'wallet-outline',
        description: 'Pay using your BME wallet balance',
        isEnabled: true,
        type: 'bme'
      },
      {
        id: 'upi',
        name: 'UPI',
        icon: 'phone-portrait-outline',
        description: 'Pay using UPI apps like GPay, PhonePe, Paytm',
        isEnabled: true,
        type: 'upi'
      },
      {
        id: 'card',
        name: 'Credit/Debit Card',
        icon: 'card-outline',
        description: 'Pay using your credit or debit card',
        isEnabled: true,
        type: 'card'
      },
      {
        id: 'netbanking',
        name: 'Net Banking',
        icon: 'business-outline',
        description: 'Pay using your bank account',
        isEnabled: true,
        type: 'netbanking'
      },
      {
        id: 'wallet',
        name: 'Digital Wallets',
        icon: 'wallet-outline',
        description: 'Pay using digital wallets',
        isEnabled: true,
        type: 'wallet'
      },
      {
        id: 'emi',
        name: 'EMI',
        icon: 'calendar-outline',
        description: 'Pay in easy monthly installments',
        isEnabled: false,
        type: 'emi'
      }
    ];
    
    setPaymentMethods(methods);
    initializeUPIOptions();
    setIsLoading(false);
  }, []);

  const initializeUPIOptions = useCallback(async () => {
    try {
      // Fetch UPI apps from Razorpay or use predefined list
      const upiApps: UPIOption[] = [
        {
          id: 'phonepe',
          name: 'PhonePe',
          icon: 'phone-portrait-outline',
          package: 'com.phonepe.app',
          isEnabled: true,
          logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/PhonePe_Logo.svg/1200px-PhonePe_Logo.svg.png',
          upiId: 'phonepe@paytm'
        },
        {
          id: 'gpay',
          name: 'Google Pay',
          icon: 'logo-google',
          package: 'com.google.android.apps.nbu.paisa.user',
          isEnabled: true,
          logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Google_%22G%22_Logo.svg/512px-Google_%22G%22_Logo.svg.png',
          upiId: 'googlepay@okaxis'
        },
        {
          id: 'paytm',
          name: 'Paytm',
          icon: 'wallet-outline',
          package: 'net.one97.paytm',
          isEnabled: true,
          logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Paytm_logo.png/1200px-Paytm_logo.png',
          upiId: 'paytm@paytm'
        },
        {
          id: 'bhim',
          name: 'BHIM',
          icon: 'phone-portrait-outline',
          package: 'in.org.npci.upiapp',
          isEnabled: true,
          logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/BHIM_logo.svg/1200px-BHIM_logo.svg.png',
          upiId: 'bhim@upi'
        },
        {
          id: 'amazonpay',
          name: 'Amazon Pay',
          icon: 'storefront-outline',
          package: 'in.amazon.mShop.android.shopping',
          isEnabled: true,
          logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Amazon_logo.svg/1200px-Amazon_logo.svg.png',
          upiId: 'amazonpay@amazon'
        },
        {
          id: 'mobikwik',
          name: 'MobiKwik',
          icon: 'wallet-outline',
          package: 'com.mobikwik_new',
          isEnabled: true,
          logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/MobiKwik_logo.svg/1200px-MobiKwik_logo.svg.png',
          upiId: 'mobikwik@mobikwik'
        }
      ];
      
      setUpiOptions(upiApps);
    } catch (error) {
      showToast('Error initializing UPI options', 'error');
      setUpiOptions([]);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    initializePaymentMethods();
    setRefreshing(false);
  }, [initializePaymentMethods]);

  const handleTabPress = useCallback((tab: string) => {
    switch (tab) {
      case 'home':
        navigation.navigate('Dashboard');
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

  const handlePaymentMethodSelect = useCallback((methodId: string) => {
    setSelectedPaymentMethod(methodId);
    
    // If UPI is selected, show UPI options
    if (methodId === 'upi') {
      setShowUPIOptions(true);
      // Animate modal in from bottom
      Animated.timing(modalAnimation, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      setShowUPIOptions(false);
      setSelectedUPIApp(null);
    }
  }, [modalAnimation]);

  const handleUPIAppSelect = useCallback(async (upiAppId: string) => {
    setSelectedUPIApp(upiAppId);
    
    // Open the selected UPI app
    const selectedApp = upiOptions.find(app => app.id === upiAppId);
    if (selectedApp) {
      try {
        // Try to open the app using package name
        const appUrl = `intent://upi/pay?pa=${selectedApp.upiId}&pn=Bringmart&tr=${orderData?.order_id}&am=${orderData?.amount}&cu=INR&tn=Cash Deposit#Intent;scheme=upi;package=${selectedApp.package};end`;
        
        const canOpen = await Linking.canOpenURL(appUrl);
        if (canOpen) {
          await Linking.openURL(appUrl);
        } else {
          // Fallback: try to open the app directly
          const appPackage = `market://details?id=${selectedApp.package}`;
          const canOpenMarket = await Linking.canOpenURL(appPackage);
          if (canOpenMarket) {
            await Linking.openURL(appPackage);
          } else {
            showToast(`${selectedApp.name} app not found. Please install it first.`, 'warning');
          }
        }
      } catch (error) {
        showToast('Error opening UPI app', 'error');
        showToast(`Failed to open ${selectedApp.name}`, 'error');
      }
    }
  }, [upiOptions, orderData, showToast]);

  const handleUPIOptionsClose = useCallback(() => {
    // Animate modal out to bottom
    Animated.timing(modalAnimation, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowUPIOptions(false);
      setSelectedUPIApp(null);
    });
  }, [modalAnimation]);

  const handlePayNow = useCallback(async () => {
    if (!selectedPaymentMethod) {
      showToast('Please select a payment method', 'warning');
      return;
    }

    // If UPI is selected but no UPI app is chosen
    if (selectedPaymentMethod === 'upi' && !selectedUPIApp) {
      showToast('Please select a UPI app', 'warning');
      return;
    }

    if (!orderData) {
      showToast('Order data not found', 'error');
      return;
    }

    if (isProcessingPayment) {
      return;
    }

    try {
      setIsProcessingPayment(true);
      
      // Handle BME wallet payment
      if (selectedPaymentMethod === 'bme') {
        // TODO: Implement BME wallet payment logic
        showToast('BME wallet payment will be implemented soon', 'info');
        return;
      }
      
      const razorpayService = RazorpayService.getInstance();
      
      if (!razorpayService.isAvailable()) {
        razorpayService.initialize(orderData.razorpay_key);
      }

      const config = razorpayService.getConfig();
      
      // Get the selected UPI app package if UPI is selected
      const selectedUPIAppData = upiOptions.find(app => app.id === selectedUPIApp);
      const paymentMethod = selectedPaymentMethod === 'upi' && selectedUPIAppData 
        ? selectedUPIAppData.package 
        : selectedPaymentMethod;
      
      const paymentResponse = await razorpayService.openPayment({
        description: orderData.description,
        currency: orderData.currency,
        key: orderData.razorpay_key,
        amount: orderData.amount_in_paise,
        name: 'Bringmart Delivery Partner',
        prefill: {
          email: user?.email || '',
          contact: user?.mobile || orderData.delivery_boy_mobile,
          name: user?.delivery_boy_name || orderData.delivery_boy_name,
        },
        theme: config.theme,
        order_id: orderData.order_id,
        method: paymentMethod,
      });

      // Verify payment
      const isValid = razorpayService.verifyPayment(
        paymentResponse,
        orderData.order_id,
        paymentResponse.razorpay_signature
      );

      if (isValid) {
        showToast('Payment successful! Your cash has been deposited.', 'success');
        // Navigate back to cash deposit screen
        navigation.navigate('CashDeposit');
      } else {
        showToast('Payment verification failed. Please try again.', 'error');
      }
    } catch (error) {
      showToast('Payment error', 'error');
      showToast('Payment failed. Please try again.', 'error');
    } finally {
      setIsProcessingPayment(false);
    }
  }, [selectedPaymentMethod, selectedUPIApp, orderData, showToast, user, navigation, upiOptions]);

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const getPaymentMethodIcon = (method: PaymentMethod) => {
    const iconMap: { [key: string]: string } = {
      'upi': 'phone-portrait-outline',
      'card': 'card-outline',
      'netbanking': 'business-outline',
      'wallet': 'wallet-outline',
      'emi': 'calendar-outline'
    };
    return iconMap[method.id] || 'card-outline';
  };

  const getPaymentMethodColor = (method: PaymentMethod) => {
    const colorMap: { [key: string]: string } = {
      'bme': COLORS.primary,
      'upi': COLORS.blue500,
      'card': COLORS.purple,
      'netbanking': COLORS.orange,
      'wallet': COLORS.green,
      'emi': COLORS.gray500
    };
    return colorMap[method.id] || COLORS.primary;
  };

  const getUPIAppIcon = (upiApp: UPIOption) => {
    const iconMap: { [key: string]: string } = {
      'phonepe': 'phone-portrait-outline',
      'gpay': 'logo-google',
      'paytm': 'wallet-outline',
      'bhim': 'phone-portrait-outline',
      'amazonpay': 'storefront-outline',
      'mobikwik': 'wallet-outline'
    };
    return iconMap[upiApp.id] || 'phone-portrait-outline';
  };

  const getUPIAppColor = (upiApp: UPIOption) => {
    const colorMap: { [key: string]: string } = {
      'phonepe': COLORS.purple,
      'gpay': COLORS.blue500,
      'paytm': COLORS.blue,
      'bhim': COLORS.orange,
      'amazonpay': COLORS.orange,
      'mobikwik': COLORS.green
    };
    return colorMap[upiApp.id] || COLORS.primary;
  };

  return (
    <View style={[styles.container, { paddingTop: top, paddingBottom: bottom, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

      {/* Custom Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
        <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
          <Ionicons name="arrow-back" size={moderateScale(20)} color={theme.colors.onSurface} />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: theme.colors.onSurface }]}>
          Choose Payment Method
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[{ paddingBottom: bottom + verticalScale(80) }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {/* Loading State */}
        {isLoading && (
          <ContentLoader type="profile" count={1} />
        )}

        {/* Order Summary */}
        {orderData && (
          <View style={styles.section}>
            <View style={[styles.orderSummaryCard, { backgroundColor: theme.colors.surface }]}>
              <View style={[styles.cardHeader, { borderBottomColor: theme.colors.outline }]}>
                <Text style={[styles.cardTitle, { color: theme.colors.onSurface }]}>Order Summary</Text>
              </View>
              
              <View style={styles.orderDetails}>
                <View style={styles.orderItem}>
                  <Text style={[styles.orderLabel, { color: theme.colors.onSurfaceVariant }]}>Amount</Text>
                  <Text style={[styles.orderValue, { color: theme.colors.onSurface }]}>₹{orderData.amount}</Text>
                </View>
                <View style={styles.orderItem}>
                  <Text style={[styles.orderLabel, { color: theme.colors.onSurfaceVariant }]}>Order ID</Text>
                  <Text style={[styles.orderValue, { color: theme.colors.onSurface }]}>{orderData.order_id}</Text>
                </View>
                <View style={styles.orderItem}>
                  <Text style={[styles.orderLabel, { color: theme.colors.onSurfaceVariant }]}>Description</Text>
                  <Text style={[styles.orderValue, { color: theme.colors.onSurface }]}>{orderData.description}</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Payment Methods */}
        {!isLoading && (
          <View style={styles.section}>
            <View style={[styles.paymentMethodsCard, { backgroundColor: theme.colors.surface }]}>
              <View style={[styles.cardHeader, { borderBottomColor: theme.colors.outline }]}>
                <Text style={[styles.cardTitle, { color: theme.colors.onSurface }]}>Select Payment Method</Text>
              </View>
              
              <View style={styles.paymentMethodsList}>
                {paymentMethods.map((method) => (
                  <TouchableOpacity
                    key={method.id}
                    style={[
                      styles.paymentMethodItem,
                      {
                        backgroundColor: selectedPaymentMethod === method.id 
                          ? theme.colors.primaryContainer 
                          : theme.colors.surface,
                        borderColor: selectedPaymentMethod === method.id 
                          ? theme.colors.primary 
                          : theme.colors.outline,
                        opacity: method.isEnabled ? 1 : 0.5,
                      }
                    ]}
                    onPress={() => method.isEnabled && handlePaymentMethodSelect(method.id)}
                    disabled={!method.isEnabled}
                  >
                    <View style={styles.paymentMethodLeft}>
                      <View style={[
                        styles.paymentMethodIcon,
                        { backgroundColor: getPaymentMethodColor(method) + '20' }
                      ]}>
                        <Ionicons 
                          name={getPaymentMethodIcon(method) as any} 
                          size={moderateScale(20)} 
                          color={getPaymentMethodColor(method)} 
                        />
                      </View>
                      <View style={styles.paymentMethodDetails}>
                        <Text style={[styles.paymentMethodName, { color: theme.colors.onSurface }]}>
                          {method.name}
                          {method.id === 'upi' && selectedUPIApp && (
                            <Text style={[styles.selectedUPIApp, { color: theme.colors.primary }]}>
                              {' '}({upiOptions.find(app => app.id === selectedUPIApp)?.name})
                            </Text>
                          )}
                        </Text>
                        <Text style={[styles.paymentMethodDescription, { color: theme.colors.onSurfaceVariant }]}>
                          {method.description}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.paymentMethodRight}>
                      {selectedPaymentMethod === method.id ? (
                        <Ionicons name="checkmark-circle" size={moderateScale(20)} color={theme.colors.primary} />
                      ) : (
                        <View style={[styles.radioButton, { borderColor: theme.colors.outline }]} />
                      )}
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Action Button */}
        {!isLoading && (
          <View style={styles.section}>
            <CustomButton
              title={isProcessingPayment ? "Processing Payment..." : "Pay Now"}
              onPress={handlePayNow}
              fullWidth
              size="medium"
              style={styles.payButton}
              disabled={!selectedPaymentMethod || isProcessingPayment}
            />
          </View>
        )}
      </ScrollView>

      {/* UPI Options Modal */}
      <Modal
        visible={showUPIOptions}
        transparent={true}
        animationType="none"
        onRequestClose={handleUPIOptionsClose}
      >
        <View style={styles.modalOverlay}>
          <Animated.View 
            style={[
              styles.upiModal, 
              { 
                backgroundColor: theme.colors.surface,
                transform: [{
                  translateY: modalAnimation.interpolate({
                    inputRange: [0, 1],
                    outputRange: [hp('100%'), 0],
                  })
                }]
              }
            ]}
          >
            <View style={[styles.modalHeader, { borderBottomColor: theme.colors.outline }]}>
              <Text style={[styles.modalTitle, { color: theme.colors.onSurface }]}>
                Choose UPI App
              </Text>
              <TouchableOpacity onPress={handleUPIOptionsClose} style={styles.closeButton}>
                <Ionicons name="close" size={moderateScale(20)} color={theme.colors.onSurface} />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.upiOptionsList} showsVerticalScrollIndicator={false}>
              {upiOptions.map((upiApp) => (
                <TouchableOpacity
                  key={upiApp.id}
                  style={[
                    styles.upiOptionItem,
                    {
                      backgroundColor: selectedUPIApp === upiApp.id 
                        ? theme.colors.primaryContainer 
                        : theme.colors.surface,
                      borderColor: selectedUPIApp === upiApp.id 
                        ? theme.colors.primary 
                        : theme.colors.outline,
                      opacity: upiApp.isEnabled ? 1 : 0.5,
                    }
                  ]}
                  onPress={() => upiApp.isEnabled && handleUPIAppSelect(upiApp.id)}
                  disabled={!upiApp.isEnabled}
                >
                  <View style={styles.upiOptionLeft}>
                    <View style={[
                      styles.upiOptionIcon,
                      { backgroundColor: getUPIAppColor(upiApp) + '20' }
                    ]}>
                      <View style={styles.logoContainer}>
                        <Image 
                          source={{ uri: upiApp.logo }} 
                          style={styles.upiAppLogo}
                          resizeMode="contain"
                          onError={() => showToast('Failed to load logo', 'error')}
                        />
                        {/* Fallback icon if logo fails to load */}
                        <View style={styles.fallbackIcon}>
                          <Ionicons 
                            name={getUPIAppIcon(upiApp) as any} 
                            size={moderateScale(16)} 
                            color={getUPIAppColor(upiApp)} 
                          />
                        </View>
                      </View>
                    </View>
                    <View style={styles.upiOptionDetails}>
                      <Text style={[styles.upiOptionName, { color: theme.colors.onSurface }]}>
                        {upiApp.name}
                      </Text>
                      <Text style={[styles.upiOptionSubtitle, { color: theme.colors.onSurfaceVariant }]}>
                        Tap to open {upiApp.name}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.upiOptionRight}>
                    <Ionicons 
                      name="chevron-forward" 
                      size={moderateScale(16)} 
                      color={theme.colors.onSurfaceVariant} 
                    />
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            <View style={styles.modalActions}>
              <CustomButton
                title="Close"
                onPress={handleUPIOptionsClose}
                size="medium"
                variant="outline"
                fullWidth
              />
            </View>
          </Animated.View>
        </View>
      </Modal>

      {/* Footer */}
      <Footer
        activeTab={activeTab}
        onTabPress={handleTabPress}
      />
    </View>
  );
});

PaymentMethodsScreen.displayName = 'PaymentMethodsScreen';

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
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
    flex: 1,
    textAlign: 'left',
  },
  headerSpacer: {
    width: moderateScale(40),
  },
  scrollView: {
    flex: 1,
  },
  section: {
    paddingHorizontal: wp('4%'),
    paddingVertical: verticalScale(SPACING.xs),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
    marginBottom: verticalScale(SPACING.sm),
  },
  cardTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.gray900,
  },
  orderSummaryCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    ...SHADOWS.sm,
  },
  orderDetails: {
    gap: verticalScale(SPACING.sm),
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(SPACING.xs),
  },
  orderLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray600,
  },
  orderValue: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray900,
  },
  paymentMethodsCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    ...SHADOWS.sm,
  },
  paymentMethodsList: {
    gap: verticalScale(SPACING.sm),
  },
  paymentMethodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(SPACING.sm),
    paddingHorizontal: moderateScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
  },
  paymentMethodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentMethodIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(SPACING.sm),
  },
  paymentMethodDetails: {
    flex: 1,
  },
  paymentMethodName: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray900,
    marginBottom: verticalScale(SPACING.xs),
  },
  paymentMethodDescription: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray600,
  },
  selectedUPIApp: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.medium,
  },
  paymentMethodRight: {
    padding: scale(SPACING.xs),
  },
  radioButton: {
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(10),
    borderWidth: 2,
  },
  payButton: {
    marginTop: verticalScale(SPACING.sm),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  upiModal: {
    width: '100%',
    maxHeight: hp('80%'),
    borderTopLeftRadius: BORDER_RADIUS.lg,
    borderTopRightRadius: BORDER_RADIUS.lg,
    ...SHADOWS.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  closeButton: {
    padding: scale(SPACING.xs),
  },
  upiOptionsList: {
    maxHeight: hp('40%'),
    paddingHorizontal: moderateScale(SPACING.md),
  },
  upiOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(SPACING.sm),
    paddingHorizontal: moderateScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    marginVertical: verticalScale(SPACING.xs),
  },
  upiOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  upiOptionIcon: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(SPACING.sm),
  },
  logoContainer: {
    position: 'relative',
    width: moderateScale(30),
    height: moderateScale(30),
  },
  upiAppLogo: {
    width: moderateScale(30),
    height: moderateScale(30),
    position: 'absolute',
    top: 0,
    left: 0,
  },
  fallbackIcon: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: moderateScale(30),
    height: moderateScale(30),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: moderateScale(15),
  },
  upiOptionDetails: {
    flex: 1,
  },
  upiOptionName: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    marginBottom: verticalScale(SPACING.xs),
  },
  upiOptionSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
  },
  upiOptionRight: {
    padding: scale(SPACING.xs),
  },
  modalActions: {
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
});

export default PaymentMethodsScreen;
