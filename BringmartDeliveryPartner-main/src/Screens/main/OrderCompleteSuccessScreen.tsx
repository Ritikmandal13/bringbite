import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { RouteProp, useRoute } from '@react-navigation/native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useAppSelector } from '../../store/hooks';
import api from '../../Api/api';
import StorageUtilityService from '../../Services/StorageUtilityService';

type RootStackParamList = {
  OrderCompleteSuccess: {
    orderId: number;
    orderResponse: {
      status: number;
      message: string;
      data?: {
        earnings?: {
          bonus_amount?: number;
          total_earned?: number;
          cash_collected?: number;
          final_total?: number;
          bonus_details?: {
            bonus_type_name?: string;
            bonus_percentage?: number;
          };
        };
        order_amount?: number;
        order_id?: number;
        payment_method?: string;
        wallet?: {
          bonus_credited?: number;
          new_balance?: number;
          previous_balance?: number;
          total_cash_in_hand?: number;
        };
      };
    };
  };
  Dashboard: undefined;
};

type OrderCompleteSuccessRouteProp = RouteProp<RootStackParamList, 'OrderCompleteSuccess'>;

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const OrderCompleteSuccessScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const route = useRoute<OrderCompleteSuccessRouteProp>();
  const { token } = useAppSelector((state) => state.auth) as { token: string | null };
  const { top } = useSafeAreaInsets();

  const { orderId, orderResponse } = route.params || {};

  // Extract data from order response
  const orderData = orderResponse?.data || {};
  const earnings = orderData.earnings || {};
  const wallet = orderData.wallet || {};

  const bonusAmount = earnings.bonus_amount || 0;
  const totalEarnings = earnings.total_earned || earnings.bonus_amount || 0;
  const orderAmount = orderData.order_amount || 0;
  const paymentMethod = orderData.payment_method || '';
  const cashCollected = earnings.cash_collected || 0;
  const bonusTypeName = earnings.bonus_details?.bonus_type_name || 'Bonus';
  const bonusPercentage = earnings.bonus_details?.bonus_percentage || 0;
  const bonusCredited = wallet.bonus_credited || 0;
  const newBalance = wallet.new_balance || 0;
  const totalCashInHand = wallet.total_cash_in_hand || 0;
  const successMessage = orderResponse?.message || 'Order completed successfully!';

  const [distanceData, setDistanceData] = useState<{
    order_id: number;
    orders_id: string;
    total_distance_covered: number;
    delivery_duration_minutes: number;
    delivery_duration_hours: number;
    assigned_at: string;
    completed_at: string;
  } | null>(null);
  const [loadingDistance, setLoadingDistance] = useState(true);

  // Fetch distance traveled data
  useEffect(() => {
    const fetchDistanceData = async () => {
      if (!orderId || !token) {
        setLoadingDistance(false);
        return;
      }

      try {
        setLoadingDistance(true);
        // Get current timestamp for delivery_completed_at
        const deliveryCompletedAt = new Date().toISOString();
        // Pass 0 as default distance if distance tracking is not available
        // The backend requires this field, so we use 0 as a default value
        const totalDistanceCovered = 0;

        const response = await api.deliveryAPI.updateDistanceTraveled(
          token,
          orderId,
          totalDistanceCovered,
          deliveryCompletedAt
        );

        if (response.status === 1 && response.data) {
          setDistanceData(response.data);
        } else {
          console.warn('Distance data not available:', response);
        }
      } catch (error) {
        console.error('Error fetching distance traveled:', error);
        // Don't show error to user, just hide loading
      } finally {
        setLoadingDistance(false);
      }
    };

    fetchDistanceData();
  }, [orderId, token]);

  const handleGoToDashboard = async () => {
    try {
      // Clear order storage data when going to next order
      await StorageUtilityService.clearOrderStorageData();
    } catch (error) {
      console.error('Error clearing order storage data:', error);
      // Continue navigation even if clearing fails
    }
    navigation.navigate('Dashboard');
  };
  

  // Calculate trip time from distance data
  const tripTime = distanceData?.delivery_duration_minutes || 0;
  const tripDistance = distanceData?.total_distance_covered || 0;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.green} />

      {/* Green Background (40% from top) */}
      <View style={[styles.greenBackground, { height: SCREEN_HEIGHT * 0.3 + top }]}>
       
      </View>

      <View style={styles.content}>
        {/* Success Card */}
        <View style={[styles.successCard, { backgroundColor: COLORS.white }]}>
          {/* Checkmark Icon - Previous Design */}
          <View style={styles.checkmarkContainer}>
            <View style={[styles.checkmarkCircle, { backgroundColor: `${COLORS.green}15` }]}>
              <Ionicons name="checkmark-circle" size={moderateScale(70)} color={COLORS.green} />
            </View>
          </View>

          {/* Success Message */}
          <Text style={styles.successMessage}>
            Great job! Delivery complete 👍
          </Text>

          {/* Trip Earnings Heading */}
          <Text style={styles.tripEarningsHeading}>Trip earnings</Text>

          {/* Earnings Amount */}
          <Text style={styles.earningsAmount}>
            ₹{totalEarnings.toFixed(2)}
          </Text>
        </View>

        {/* Details Card */}
        <View style={[styles.detailsCard, { backgroundColor: COLORS.white }]}>
          <Text style={styles.detailsTitle}>Details</Text>

          <View style={styles.detailRow}>
            <View style={styles.detailRowLeft}>
              <View style={styles.detailIconCircle}>
                <Ionicons name="cash-outline" size={moderateScale(14)} color={COLORS.gray600} />
              </View>
              <Text style={styles.detailLabel}>Trip pay</Text>
            </View>
            <Text style={styles.detailValue}>₹{totalEarnings.toFixed(2)}</Text>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailRowLeft}>
              <View style={styles.detailIconCircle}>
                <Ionicons name="wallet-outline" size={moderateScale(14)} color={COLORS.gray600} />
              </View>
              <Text style={styles.detailLabel}>Trip earnings</Text>
            </View>
            <Text style={styles.detailValue}>₹{totalEarnings.toFixed(2)}</Text>
          </View>

          {tripDistance > 0 && (
            <View style={styles.detailRow}>
              <View style={styles.detailRowLeft}>
                <View style={styles.detailIconCircle}>
                  <Ionicons name="map-outline" size={moderateScale(14)} color={COLORS.gray600} />
                </View>
                <Text style={styles.detailLabel}>Trip distance</Text>
              </View>
              <Text style={styles.detailValue}>{tripDistance.toFixed(1)} km</Text>
            </View>
          )}

          {tripTime > 0 && (
            <View style={styles.detailRow}>
              <View style={styles.detailRowLeft}>
                <View style={styles.detailIconCircle}>
                  <Ionicons name="time-outline" size={moderateScale(14)} color={COLORS.gray600} />
                </View>
                <Text style={styles.detailLabel}>Trip time</Text>
              </View>
              <Text style={styles.detailValue}>{tripTime} mins</Text>
            </View>
          )}
        </View>


        {/* Get Next Order Button */}
        <TouchableOpacity
          style={styles.nextOrderButton}
          onPress={handleGoToDashboard}
          activeOpacity={0.8}
        >
          <Text style={styles.nextOrderButtonText}>Get next order</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
});

OrderCompleteSuccessScreen.displayName = 'OrderCompleteSuccessScreen';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  greenBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.green,
    zIndex: 0,
  },
  header: {
    paddingHorizontal: moderateScale(SPACING.md),
    paddingBottom: verticalScale(SPACING.sm),
  },
  closeButton: {
    width: moderateScale(32),
    height: moderateScale(32),
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: moderateScale(SPACING.md),
    paddingTop: verticalScale(SPACING.xl),
    paddingBottom: verticalScale(SPACING.xl),
    zIndex: 1,
  },
  // Success Card Styles
  successCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: moderateScale(SPACING.md),
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.sm),
    ...SHADOWS.md,
  },
  checkmarkContainer: {
    marginBottom: verticalScale(SPACING.lg),
  },
  checkmarkCircle: {
    width: moderateScale(100),
    height: moderateScale(100),
    borderRadius: moderateScale(50),
    justifyContent: 'center',
    alignItems: 'center',
  },
  successMessage: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.gray800,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.md),
  },
  tripEarningsHeading: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray600,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.xs),
  },
  earningsAmount: {
    fontSize: moderateScale(TYPOGRAPHY.h2.fontSize),
    fontWeight: FONTS.weight.bold,
    color: COLORS.gray800,
    textAlign: 'center',
  },
  // Details Card Styles
  detailsCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: moderateScale(SPACING.md),
    marginBottom: verticalScale(SPACING.md),
    ...SHADOWS.md,
  },
  detailsTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.bold,
    color: COLORS.gray800,
    marginBottom: verticalScale(SPACING.md),
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.md),
  },
  detailRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
  },
  detailIconCircle: {
    width: moderateScale(24),
    height: moderateScale(24),
    borderRadius: moderateScale(12),
    backgroundColor: COLORS.gray100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray700,
  },
  detailValue: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.gray800,
  },
  // Button Styles
  nextOrderButton: {
    backgroundColor: COLORS.green,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: verticalScale(SPACING.md),
    paddingHorizontal: moderateScale(SPACING.lg),
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.md,
  },
  nextOrderButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: FONTS.weight.bold,
    color: COLORS.white,
  },
});

export default OrderCompleteSuccessScreen;

