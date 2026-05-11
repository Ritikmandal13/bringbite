import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  RefreshControl,
  Animated,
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
  PaymentSuccess: {
    paymentData?: any;
  };
};

type PaymentSuccessNavigationProp = NativeStackNavigationProp<RootStackParamList, 'PaymentSuccess'>;

interface PaymentSuccessScreenProps {
  route?: {
    params?: {
      paymentData?: any;
    };
  };
}

const PaymentSuccessScreen: React.FC<PaymentSuccessScreenProps> = React.memo(({ route }) => {
  const navigation = useNavigationWithLoading();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { user } = useAppSelector((state: any) => state.auth);

  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [paymentData, setPaymentData] = useState<any>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const confettiAnimation = useRef(new Animated.Value(0)).current;

  // Get payment data from route params
  React.useEffect(() => {
    if (route?.params?.paymentData) {
      setPaymentData(route.params.paymentData);
      // Start confetti animation
      setShowConfetti(true);
      startConfettiAnimation();
    }
  }, [route?.params?.paymentData]);

  // Confetti animation
  const startConfettiAnimation = useCallback(() => {
    confettiAnimation.setValue(0);
    Animated.timing(confettiAnimation, {
      toValue: 1,
      duration: 2000,
      useNativeDriver: true,
    }).start(() => {
      // Hide confetti after animation
      setTimeout(() => {
        setShowConfetti(false);
      }, 1000);
    });
  }, [confettiAnimation]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    // Refresh logic if needed
    setRefreshing(false);
  }, []);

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

  const handleBackToCashDeposit = useCallback(() => {
    navigation.navigate('CashDeposit');
  }, [navigation]);

  const handleGoToDashboard = useCallback(() => {
    navigation.navigate('Dashboard');
  }, [navigation]);

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch (error) {
      return dateString;
    }
  };

  return (
    <View style={[styles.container, { paddingTop: top, paddingBottom: bottom, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

      {/* Header */}
      <Header
        stats={{ totalEarnings: 0, totalOrders: 0, pendingOrders: 0 }}
        user={user}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[{ paddingBottom: bottom + verticalScale(80) }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {/* Success Message */}
        <View style={styles.section}>
          <View style={[styles.successCard, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.successHeader}>
              <View style={[styles.successIcon, { backgroundColor: COLORS.green + '20' }]}>
                <Ionicons name="checkmark-circle" size={moderateScale(40)} color={COLORS.green} />
              </View>
              <Text style={[styles.successTitle, { color: theme.colors.onSurface }]}>
                Payment Successful!
              </Text>
              <Text style={[styles.successMessage, { color: theme.colors.onSurfaceVariant }]}>
                Your cash has been successfully deposited.
              </Text>
            </View>
          </View>
        </View>

        {/* Payment Details */}
        {paymentData && (
          <View style={styles.section}>
            <View style={[styles.detailsCard, { backgroundColor: theme.colors.surface }]}>
              <View style={[styles.cardHeader, { borderBottomColor: theme.colors.outline }]}>
                <Text style={[styles.cardTitle, { color: theme.colors.onSurface }]}>Payment Details</Text>
              </View>
              
              <View style={styles.detailsContainer}>
                <View style={styles.detailItem}>
                  <Text style={[styles.detailLabel, { color: theme.colors.onSurfaceVariant }]}>Payment ID</Text>
                  <Text style={[styles.detailValue, { color: theme.colors.onSurface }]}>{paymentData.payment_id}</Text>
                </View>
                
                <View style={styles.detailItem}>
                  <Text style={[styles.detailLabel, { color: theme.colors.onSurfaceVariant }]}>Order ID</Text>
                  <Text style={[styles.detailValue, { color: theme.colors.onSurface }]}>{paymentData.order_id}</Text>
                </View>
                
                <View style={styles.detailItem}>
                  <Text style={[styles.detailLabel, { color: theme.colors.onSurfaceVariant }]}>Amount Paid</Text>
                  <Text style={[styles.detailValue, { color: COLORS.green, fontWeight: FONTS.weight.semibold }]}>
                    ₹{paymentData.amount_paid}
                  </Text>
                </View>
                
                <View style={styles.detailItem}>
                  <Text style={[styles.detailLabel, { color: theme.colors.onSurfaceVariant }]}>Previous Cash</Text>
                  <Text style={[styles.detailValue, { color: theme.colors.onSurface }]}>₹{paymentData.previous_cash}</Text>
                </View>
                
                <View style={styles.detailItem}>
                  <Text style={[styles.detailLabel, { color: theme.colors.onSurfaceVariant }]}>Current Cash</Text>
                  <Text style={[styles.detailValue, { color: theme.colors.onSurface }]}>₹{paymentData.current_cash}</Text>
                </View>
                
                <View style={styles.detailItem}>
                  <Text style={[styles.detailLabel, { color: theme.colors.onSurfaceVariant }]}>Transaction ID</Text>
                  <Text style={[styles.detailValue, { color: theme.colors.onSurface }]}>{paymentData.transaction_id}</Text>
                </View>
                
                <View style={styles.detailItem}>
                  <Text style={[styles.detailLabel, { color: theme.colors.onSurfaceVariant }]}>Transaction Date</Text>
                  <Text style={[styles.detailValue, { color: theme.colors.onSurface }]}>
                    {formatDate(paymentData.transaction_date)}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Work Status */}
        {paymentData && (
          <View style={styles.section}>
            <View style={[styles.workStatusCard, { backgroundColor: theme.colors.surface }]}>
              <View style={styles.workStatusHeader}>
                <Ionicons
                  name={paymentData.can_work_now ? "play-circle-outline" : "pause-circle-outline"}
                  size={moderateScale(24)}
                  color={paymentData.can_work_now ? COLORS.green : COLORS.red500}
                />
                <Text style={[styles.workStatusTitle, { color: theme.colors.onSurface }]}>
                  Work Status
                </Text>
              </View>
              <Text style={[styles.workStatusText, { color: theme.colors.onSurfaceVariant }]}>
                {paymentData.can_work_now
                  ? 'You can now continue working and accepting orders'
                  : 'Please contact support if you cannot work'
                }
              </Text>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.section}>
          <View style={styles.actionButtonsRow}>
            <TouchableOpacity onPress={handleBackToCashDeposit} style={styles.backButton}>
              <Ionicons
                name="arrow-back"
                size={moderateScale(24)}
                color={COLORS.primary}
              />
            </TouchableOpacity>
            <CustomButton
              title="Go to Dashboard"
              onPress={handleGoToDashboard}
              size="small"
              style={styles.actionButtonHalf}
            />
          </View>
        </View>
      </ScrollView>

      {/* Confetti Animation */}
      {showConfetti && (
        <View style={styles.confettiContainer} pointerEvents="none">
          {[...Array(50)].map((_, index) => (
            <Animated.View
              key={index}
              style={[
                styles.confetti,
                {
                  left: Math.random() * wp('100%'),
                  backgroundColor: [
                    COLORS.primary,
                    COLORS.green,
                    COLORS.orange,
                    COLORS.blue500,
                    COLORS.purple,
                    COLORS.red500,
                  ][Math.floor(Math.random() * 6)],
                  transform: [
                    {
                      translateY: confettiAnimation.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-50, hp('100%') + 50],
                      }),
                    },
                    {
                      rotate: confettiAnimation.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0deg', '720deg'],
                      }),
                    },
                  ],
                },
              ]}
            />
          ))}
        </View>
      )}

      {/* Footer */}
      <Footer
        activeTab={activeTab}
        onTabPress={handleTabPress}
      />
    </View>
  );
});

PaymentSuccessScreen.displayName = 'PaymentSuccessScreen';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightBlue,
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
  },
  cardTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.gray900,
  },
  successCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: moderateScale(SPACING.md),
    ...SHADOWS.sm,
    alignItems: 'center',
  },
  successHeader: {
    alignItems: 'center',
  },
  successIcon: {
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(40),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  successTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
    fontWeight: FONTS.weight.bold,
    color: COLORS.green,
    marginBottom: verticalScale(SPACING.xs),
  },
  successMessage: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    textAlign: 'center',
    lineHeight: moderateScale(20),
  },
  detailsCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: moderateScale(SPACING.md),
    ...SHADOWS.sm,
  },
  detailsContainer: {
    gap: verticalScale(SPACING.sm),
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(SPACING.xs),
  },
  detailLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray600,
    flex: 1,
  },
  detailValue: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray900,
    flex: 1,
    textAlign: 'right',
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
    marginBottom: verticalScale(SPACING.sm),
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
  actionButtonsRow: {
    flexDirection: 'row',
    gap: scale(SPACING.sm),
    justifyContent: 'space-between',
  },
  actionButtonHalf: {
    flex: 1,
    marginTop: verticalScale(SPACING.sm),
  },
  backButton: {
    padding: moderateScale(SPACING.sm),
    alignItems: 'center',
    justifyContent: 'center',
  },
  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  confetti: {
    position: 'absolute',
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
  },
});

export default PaymentSuccessScreen;
