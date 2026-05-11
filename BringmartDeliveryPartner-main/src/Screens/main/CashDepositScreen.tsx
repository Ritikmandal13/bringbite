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
    ActivityIndicator,
} from 'react-native';
import RazorpayCheckout from 'react-native-razorpay';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { useToast, Footer, ContentLoader } from '../../Components';
import CommonHeader from '../../Components/Header/CommonHeader';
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
    PaymentSuccess: {
        paymentData?: any;
    };
};

type CashDepositNavigationProp = NativeStackNavigationProp<RootStackParamList, 'CashDeposit'>;

interface CashInfo {
    cash_in_hand: number;
    cash_limit: number;
    exceeds_limit: boolean;
    can_work: boolean;
    amount_to_pay: number;
    message: string;
    razorpay_enabled: boolean;
}

const CashDepositScreen: React.FC = React.memo(() => {
    const navigation = useNavigationWithLoading();
    const { top, bottom } = useSafeAreaInsets();
    const { showToast } = useToast();
    const { theme, isDark } = useTheme();
    const { user, token } = useAppSelector((state: any) => state.auth);

    const [refreshing, setRefreshing] = useState(false);
    const [cashInfo, setCashInfo] = useState<CashInfo | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('profile');
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);
    const [settings, setSettings] = useState<any>(null);

    // Fetch settings from API
    const fetchSettings = useCallback(async () => {
        if (!token) {
            return;
        }

        try {
            const response = await api.deliveryAPI.getSettings(token);
            if (response.status === 1) {
                setSettings(response.data);
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
            // Set default settings as fallback
            setSettings({
                app_name: 'Bringmart',
                web_logo: 'https://admin.bringmart.in/storage/front_end/web_logo/1755672864_85990.png',
                color: '#0097B2',
                web_settings: {
                    site_title: 'BringMart',
                    web_logo: 'https://admin.bringmart.in/storage/front_end/web_logo/1755672864_85990.png',
                    color: '#0097B2'
                }
            });
        }
    }, [token]);

    // Fetch cash information from API
    const fetchCashInfo = useCallback(async () => {
        if (!token) {
            setIsLoading(false);
            return;
        }

        try {
            setIsLoading(true);
            const response = await api.deliveryAPI.getCashInformation(token);

            if (response.status === 1 && response.data) {
                setCashInfo(response.data);
            } else {
                showToast('Failed to fetch cash information', 'error');
            }
        } catch (error) {
            console.error('Error fetching cash information:', error);
            showToast('Error loading cash information', 'error');
        } finally {
            setIsLoading(false);
        }
    }, [token, showToast]);

    // Fetch data when component mounts
    useEffect(() => {
        fetchSettings();
        fetchCashInfo();
    }, [fetchSettings, fetchCashInfo]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchSettings();
        await fetchCashInfo();
        setRefreshing(false);
    }, [fetchSettings, fetchCashInfo]);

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

    const handleBMEPayment = useCallback(async () => {
        if (isProcessingPayment) {
            return;
        }

        const amount = cashInfo?.exceeds_limit ? cashInfo.amount_to_pay : cashInfo?.cash_in_hand || 0;
        
        Alert.alert(
            'BME Wallet Payment',
            cashInfo?.exceeds_limit 
                ? `Pay ₹${amount} from your BME wallet?`
                : `Deposit ₹${amount} from your BME wallet?`,
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: cashInfo?.exceeds_limit ? 'Pay Now' : 'Deposit Now',
                    onPress: async () => {
                        try {
                            setIsProcessingPayment(true);
                            
                            // TODO: Implement BME wallet payment logic
                            showToast('BME wallet payment will be implemented soon', 'info');
                            
                        } catch (error) {
                            console.error('BME payment error:', error);
                            showToast('BME payment failed. Please try again.', 'error');
                        } finally {
                            setIsProcessingPayment(false);
                        }
                    },
                },
            ]
        );
    }, [cashInfo, showToast, isProcessingPayment]);

    const handlePayOnline = useCallback(async () => {
        if (!cashInfo?.razorpay_enabled) {
            showToast('Online payment is not available at the moment', 'warning');
            return;
        }

        if (isProcessingPayment) {
            return;
        }

        try {
            setIsProcessingPayment(true);

            // Create cash order first
            const orderResponse = await api.deliveryAPI.createCashOrder(token);

            if (orderResponse.status === 1 && orderResponse.data) {
                // Open Razorpay payment modal directly
                await openRazorpayPayment(orderResponse.data);
            } else {
                showToast('Failed to create payment order. Please try again.', 'error');
            }
        } catch (error) {
            console.error('Error creating cash order:', error);
            showToast('Failed to create payment order. Please try again.', 'error');
        } finally {
            setIsProcessingPayment(false);
        }
    }, [cashInfo, showToast, isProcessingPayment, token]);

    const openRazorpayPayment = useCallback(async (orderData: any) => {
        try {
            const options = {
                description: orderData.description,
                image: settings?.web_logo || settings?.web_settings?.web_logo || 'https://your-logo-url.com/logo.png',
                currency: orderData.currency,
                key: orderData.razorpay_key,
                amount: orderData.amount_in_paise,
                name: settings?.app_name || settings?.web_settings?.site_title || 'Bringmart Delivery Partner',
                order_id: orderData.order_id,
                prefill: {
                    email: user?.email || '',
                    contact: user?.mobile || orderData.delivery_boy_mobile,
                    name: user?.delivery_boy_name || orderData.delivery_boy_name,
                },
                theme: { 
                    color: settings?.color || settings?.web_settings?.color || '#F9610D' 
                },
                method: {
                    netbanking: true,
                    card: true,
                    upi: true,
                    wallet: true,
                }
            };

            const paymentData = await RazorpayCheckout.open(options);
            
            // Verify payment with backend
            await verifyPaymentWithBackend(paymentData);
            
        } catch (error: any) {
            console.error('Razorpay payment error:', error);
            if (error.code === 'PAYMENT_CANCELLED') {
                showToast('Payment was cancelled', 'warning');
            } else {
                showToast('Payment failed. Please try again.', 'error');
            }
        }
    }, [user, showToast, settings]);

    const verifyPaymentWithBackend = useCallback(async (paymentData: any) => {
        try {
            const verificationResponse = await api.deliveryAPI.verifyPayment(token, paymentData);
            
            if (verificationResponse.status === 1) {
                showToast('Payment successful! Your cash has been deposited.', 'success');
                
                // Navigate to payment success screen with response data
                navigation.navigate('PaymentSuccess', {
                    paymentData: verificationResponse.data
                });
                
                // Refresh cash information
                await fetchCashInfo();
            } else {
                showToast('Payment verification failed. Please try again.', 'error');
            }
        } catch (error) {
            console.error('Payment verification error:', error);
            showToast('Payment verification failed. Please try again.', 'error');
        }
    }, [token, showToast, navigation, fetchCashInfo]);

    const getStatusColor = (exceedsLimit: boolean) => {
        return exceedsLimit ? COLORS.red500 : COLORS.green;
    };

    const getStatusText = (exceedsLimit: boolean) => {
        return exceedsLimit ? 'Exceeds Limit' : 'Within Limit';
    };

    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom, backgroundColor: theme.colors.background }]}>
            <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

            {/* Common Header */}
            <CommonHeader
                title="Cash Deposit"              
                onBackPress={() => navigation.goBack()}
                showBackButton={true}
            />

            {/* Cash Limit Banner */}
            {cashInfo && (
                <View style={[styles.cashLimitBanner, { backgroundColor: COLORS.primary }]}>
                    <View style={styles.cashLimitBannerContent}>
                        <Ionicons name="wallet-outline" size={moderateScale(20)} color={COLORS.orange} />
                        <View style={styles.cashLimitBannerTextContainer}>
                            <Text style={[styles.cashLimitBannerTitle, { color: COLORS.white }]}>
                                Cash limit: ₹2000
                            </Text>
                            <Text style={[styles.cashLimitBannerSubtitle, { color: COLORS.white }]}>
                                Available limit: ₹{Math.max(0, 2000 - cashInfo.cash_in_hand)}
                            </Text>
                        </View>
                    </View>
                </View>
            )}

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

                {/* Cash Information Content */}
                {!isLoading && cashInfo && (
                    <>
                        {/* Cash Status Card */}
                        <View style={styles.section}>
                            <View style={[styles.statusCard, { backgroundColor: theme.colors.surface }]}>
                                <View style={[styles.cardHeader, { borderBottomColor: theme.colors.outline }]}>
                                    <Text style={[styles.cardTitle, { color: theme.colors.onSurface }]}>Cash Status</Text>
                                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(cashInfo.exceeds_limit) + '20' }]}>
                                        <Text style={[styles.statusText, { color: getStatusColor(cashInfo.exceeds_limit) }]}>
                                            {getStatusText(cashInfo.exceeds_limit)}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.cashInfoContainer}>
                                    <View style={styles.cashItem}>
                                        <Text style={[styles.cashLabel, { color: theme.colors.onSurfaceVariant }]}>Cash in Hand</Text>
                                        <Text style={[styles.cashValue, { color: theme.colors.onSurface }]}>₹{cashInfo.cash_in_hand}</Text>
                                    </View>

                                    <View style={styles.cashItem}>
                                        <Text style={[styles.cashLabel, { color: theme.colors.onSurfaceVariant }]}>Cash Limit</Text>
                                        <Text style={[styles.cashValue, { color: theme.colors.onSurface }]}>
                                            ₹{Math.max(0, 2000 - cashInfo.cash_in_hand)}
                                        </Text>
                                    </View>

                                    {cashInfo.exceeds_limit && (
                                        <View style={styles.cashItem}>
                                            <Text style={[styles.cashLabel, { color: theme.colors.onSurfaceVariant }]}>Amount to Pay</Text>
                                            <Text style={[styles.cashValue, { color: COLORS.red500 }]}>₹{cashInfo.amount_to_pay}</Text>
                                        </View>
                                    )}
                                </View>
                            </View>
                        </View>

                        {/* Message Card */}
                        <View style={styles.section}>
                            <View style={[styles.messageCard, { backgroundColor: theme.colors.surface }]}>
                                <View style={styles.messageHeader}>
                                    <Ionicons
                                        name={cashInfo.exceeds_limit ? "warning-outline" : "checkmark-circle-outline"}
                                        size={moderateScale(20)}
                                        color={getStatusColor(cashInfo.exceeds_limit)}
                                    />
                                    <Text style={[styles.messageTitle, { color: theme.colors.onSurface }]}>
                                        {cashInfo.exceeds_limit ? 'Action Required' : 'All Good'}
                                    </Text>
                                </View>
                                <Text style={[styles.messageText, { color: theme.colors.onSurfaceVariant }]}>
                                    {cashInfo.message}
                                </Text>
                            </View>
                        </View>

                        {/* Work Status */}
                        <View style={styles.section}>
                            <View style={[styles.workStatusCard, { backgroundColor: theme.colors.surface }]}>
                                <View style={styles.workStatusHeader}>
                                    <Ionicons
                                        name={cashInfo.can_work ? "play-circle-outline" : "pause-circle-outline"}
                                        size={moderateScale(24)}
                                        color={cashInfo.can_work ? COLORS.green : COLORS.red500}
                                    />
                                    <Text style={[styles.workStatusTitle, { color: theme.colors.onSurface }]}>
                                        Work Status
                                    </Text>
                                </View>
                                <Text style={[styles.workStatusText, { color: theme.colors.onSurfaceVariant }]}>
                                    {cashInfo.can_work
                                        ? 'You can continue working and accepting orders'
                                        : 'Please deposit cash to continue working'
                                    }
                                </Text>
                            </View>
                        </View>

                        {/* Payment Options */}
                        {cashInfo.cash_in_hand !== 0 && (
                            <View style={styles.section}>
                                <View style={[styles.paymentCard, { backgroundColor: theme.colors.surface }]}>
                                    <View style={[styles.cardHeader, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.cardTitle, { color: theme.colors.onSurface }]}>Payment Options</Text>
                                    </View>

                                    <View style={styles.paymentOptions}>
                                        {/* BME Payment Option */}
                                        <TouchableOpacity style={styles.paymentOption} onPress={handleBMEPayment}>
                                            <View style={[styles.paymentIcon, { backgroundColor: COLORS.primary + '20' }]}>
                                                <Ionicons name="wallet-outline" size={moderateScale(20)} color={COLORS.primary} />
                                            </View>
                                            <View style={styles.paymentDetails}>
                                                <Text style={[styles.paymentTitle, { color: theme.colors.onSurface }]}>BME Wallet</Text>
                                                <Text style={[styles.paymentSubtitle, { color: theme.colors.onSurfaceVariant }]}>
                                                    {cashInfo.exceeds_limit 
                                                        ? `Pay ₹${cashInfo.amount_to_pay} from BME wallet`
                                                        : `Deposit cash from BME wallet`
                                                    }
                                                </Text>
                                            </View>
                                            <Ionicons name="chevron-forward" size={moderateScale(16)} color={COLORS.gray400} />
                                        </TouchableOpacity>

                                        {/* Razorpay Payment Option */}
                                        {cashInfo.razorpay_enabled && (
                                            <TouchableOpacity style={styles.paymentOption} onPress={handlePayOnline}>
                                                <View style={[styles.paymentIcon, { backgroundColor: COLORS.blue500 + '20' }]}>
                                                    <Ionicons name="card-outline" size={moderateScale(20)} color={COLORS.blue500} />
                                                </View>
                                                <View style={styles.paymentDetails}>
                                                    <Text style={[styles.paymentTitle, { color: theme.colors.onSurface }]}>Pay Online</Text>
                                                    <Text style={[styles.paymentSubtitle, { color: theme.colors.onSurfaceVariant }]}>
                                                        {cashInfo.exceeds_limit 
                                                            ? `Pay ₹${cashInfo.amount_to_pay} using Razorpay`
                                                            : `Deposit cash using Razorpay`
                                                        }
                                                    </Text>
                                                </View>
                                                <Ionicons name="chevron-forward" size={moderateScale(16)} color={COLORS.gray400} />
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </View>
                            </View>
                        )}
                        
                    </>
                )}
            </ScrollView>

            {/* Footer */}
            <Footer
                activeTab={activeTab}
                onTabPress={handleTabPress}
            />
        </View>
    );
});

CashDepositScreen.displayName = 'CashDepositScreen';

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.lightBlue,
    },
    scrollView: {
        flex: 1,
    },
    cashLimitBanner: {
        width: '100%',
        paddingHorizontal: moderateScale(SPACING.lg),
        paddingVertical: verticalScale(SPACING.sm),
      
        borderBottomWidth: 1,
        borderBottomColor: COLORS.yellow + '40',
    },
    cashLimitBannerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: scale(SPACING.sm),
    },
    cashLimitBannerTextContainer: {
        flex: 1,
        gap: verticalScale(SPACING.xs / 2),
    },
    cashLimitBannerTitle: {
        fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
        fontWeight: FONTS.weight.semibold,
        color: COLORS.gray900,
    },
    cashLimitBannerSubtitle: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        fontWeight: FONTS.weight.normal,
        color: COLORS.gray700,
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
    },
    cardTitle: {
        fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
        fontWeight: FONTS.weight.semibold,
        color: COLORS.gray900,
    },
    statusCard: {
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.md,
        paddingHorizontal: moderateScale(SPACING.md),
        paddingVertical: verticalScale(SPACING.sm),
        ...SHADOWS.sm,
    },
    statusBadge: {
        paddingHorizontal: moderateScale(SPACING.sm),
        paddingVertical: verticalScale(SPACING.xs),
        borderRadius: BORDER_RADIUS.sm,
    },
    statusText: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        fontWeight: FONTS.weight.medium,
    },
    cashInfoContainer: {
        gap: verticalScale(SPACING.sm),
    },
    cashItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: verticalScale(SPACING.xs),
    },
    cashLabel: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        color: COLORS.gray600,
    },
    cashValue: {
        fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
        fontWeight: FONTS.weight.semibold,
        color: COLORS.gray900,
    },
    messageCard: {
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.md,
        padding: moderateScale(SPACING.md),
        ...SHADOWS.sm,
    },
    messageHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    messageTitle: {
        fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
        fontWeight: FONTS.weight.semibold,
        marginLeft: scale(SPACING.sm),
    },
    messageText: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        lineHeight: moderateScale(20),
    },
    workStatusCard: {
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.md,
        padding: moderateScale(SPACING.md),
        ...SHADOWS.sm,
    },
    workStatusHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    workStatusTitle: {
        fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
        fontWeight: FONTS.weight.semibold,
        marginLeft: scale(SPACING.sm),
    },
    workStatusText: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        lineHeight: moderateScale(20),
    },
    paymentCard: {
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.md,
        padding: moderateScale(SPACING.md),
        ...SHADOWS.sm,
    },
    paymentOptions: {
        gap: verticalScale(SPACING.sm),
    },
    paymentOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: verticalScale(SPACING.sm),
        paddingHorizontal: moderateScale(SPACING.sm),
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: COLORS.gray50,
    },
    paymentIcon: {
        width: moderateScale(40),
        height: moderateScale(40),
        borderRadius: moderateScale(20),
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: scale(SPACING.sm),
    },
    paymentDetails: {
        flex: 1,
    },
    paymentTitle: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        fontWeight: FONTS.weight.medium,
        color: COLORS.gray900,
    },
    paymentSubtitle: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        color: COLORS.gray600,
    },
    actionButtonsContainer: {
        gap: verticalScale(SPACING.sm),
    },
    actionButton: {
        marginTop: verticalScale(SPACING.sm),
    },
});

export default CashDepositScreen;
