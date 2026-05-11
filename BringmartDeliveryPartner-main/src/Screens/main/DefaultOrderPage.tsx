import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { useNavigationWithLoading } from '../../Hooks';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { useToast, CommonHeader } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { useAppSelector } from '../../store/hooks';
import api from '../../Api/api';

type RootStackParamList = {
  DefaultOrderPage: {
    orderId: number;
  };
  StoreDetails: {
    orderId: number;
  };
};

type DefaultOrderPageRouteProp = RouteProp<RootStackParamList, 'DefaultOrderPage'>;

const DefaultOrderPage: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const route = useRoute<DefaultOrderPageRouteProp>();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { token } = useAppSelector((state) => state.auth) as { token: string | null };

  const orderId = route.params?.orderId;
  const [orderSummary, setOrderSummary] = useState<any>(null);
  const [orderData, setOrderData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const isFetchingRef = useRef(false);

  const fetchOrderSummary = useCallback(async (isRefresh = false) => {
    if (!orderId || !token) {
      setLoading(false);
      return;
    }

    // Prevent multiple simultaneous calls
    if (isFetchingRef.current && !isRefresh) {
      return;
    }

    isFetchingRef.current = true;

    try {
      if (!isRefresh) {
        setLoading(true);
      }
      
      // Fetch order summary
      const summaryResponse = await api.deliveryAPI.getOrdersSummary(token, orderId);

      if (summaryResponse.status === 1 && summaryResponse.data && summaryResponse.data.length > 0) {
        const summaryData = summaryResponse.data[0];
        setOrderSummary(summaryData);
        
        // If order is not completed, also fetch order details
        if (!summaryData.is_completed) {
          try {
            const detailsResponse = await api.deliveryAPI.getOrderDetails(token, orderId);
            if (detailsResponse.status === 1 && detailsResponse.data) {
              setOrderData(detailsResponse.data);
            }
          } catch (error) {
            console.error('Error fetching order details:', error);
          }
        }
      } else {
        showToast('Failed to load order summary', 'error');
      }
    } catch (error: any) {
      console.error('Error fetching order summary:', error);
      showToast(error?.message || 'Failed to load order summary', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
      isFetchingRef.current = false;
    }
  }, [orderId, token, showToast]);

  useEffect(() => {
    // Only fetch on mount or when orderId/token changes
    if (orderId && token) {
      fetchOrderSummary();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, token]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchOrderSummary(true);
  }, [fetchOrderSummary]);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleStartOrder = () => {
    if (orderId) {
      navigation.navigate('StoreDetails', { orderId });
    }
  };

  const handleGetNextOrder = () => {
    navigation.navigate('Dashboard');
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />
      
      <CommonHeader
        title="Order Details"
        onBackPress={handleBack}
        showBackButton={true}
      />

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.onSurfaceVariant }]}>
            Loading order details...
          </Text>
        </View>
      ) : orderSummary ? (
        orderSummary.is_completed ? (
          // Completed Order - Show Success Screen
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={[{ paddingBottom: bottom + verticalScale(20) }]}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
            }
          >
            <View style={styles.content}>
              {/* Success Card */}
              <View style={styles.successCard}>
                <View style={styles.checkmarkContainer}>
                  <View style={[styles.checkmarkCircle, { backgroundColor: COLORS.green + '20' }]}>
                    <View style={[styles.checkmarkInner, { backgroundColor: COLORS.green }]}>
                      <Ionicons name="checkmark" size={moderateScale(50)} color={COLORS.white} />
                    </View>
                  </View>
                </View>
                
                <Text style={styles.successMessage}>
                  {orderSummary.status_message || 'Great job! Delivery complete'} 👍
                </Text>
                
                <Text style={styles.tripEarningsLabel}>Trip earnings</Text>
                <Text style={styles.tripEarningsAmount}>
                  ₹{orderSummary.trip_earnings?.toFixed(2) || orderSummary.details?.trip_earnings?.toFixed(2) || '0.00'}
                </Text>
              </View>

              {/* Details Card */}
              <View style={[styles.detailsCard, { backgroundColor: theme.colors.surface }]}>
                <Text style={[styles.detailsTitle, { color: theme.colors.onSurface }]}>Details</Text>
                
                <View style={styles.detailRow}>
                  <View style={styles.detailRowLeft}>
                    <View style={[styles.detailIconCircle, { backgroundColor: theme.colors.background }]}>
                      <Ionicons name="cash-outline" size={moderateScale(16)} color={COLORS.gray600} />
                    </View>
                    <Text style={[styles.detailLabel, { color: theme.colors.onSurface }]}>Trip pay</Text>
                  </View>
                  <Text style={[styles.detailValue, { color: theme.colors.onSurface }]}>
                    ₹{orderSummary.trip_pay?.toFixed(2) || orderSummary.details?.trip_pay?.toFixed(2) || '0.00'}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.detailRowLeft}>
                    <View style={[styles.detailIconCircle, { backgroundColor: theme.colors.background }]}>
                      <Ionicons name="wallet-outline" size={moderateScale(16)} color={COLORS.gray600} />
                    </View>
                    <Text style={[styles.detailLabel, { color: theme.colors.onSurface }]}>Trip earnings</Text>
                  </View>
                  <Text style={[styles.detailValue, { color: theme.colors.onSurface }]}>
                    ₹{orderSummary.trip_earnings?.toFixed(2) || orderSummary.details?.trip_earnings?.toFixed(2) || '0.00'}
                  </Text>
                </View>
              </View>

              {/* Get Next Order Button */}
              <TouchableOpacity
                style={styles.nextOrderButton}
                onPress={handleGetNextOrder}
                activeOpacity={0.8}
              >
                <Text style={styles.nextOrderButtonText}>Get next order</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        ) : (
          // Incomplete Order - Show Order Details
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={[{ paddingBottom: bottom + verticalScale(20) }]}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
            }
          >
            <View style={styles.content}>
              {/* Status Message Card */}
              <View style={[styles.statusCard, { backgroundColor: theme.colors.surface }]}>
                <View style={styles.statusCardHeader}>
                  <Ionicons 
                    name={orderSummary.is_rejected ? "close-circle" : "information-circle"} 
                    size={moderateScale(32)} 
                    color={orderSummary.is_rejected ? COLORS.red500 : COLORS.primary} 
                  />
                  <Text style={[styles.statusCardTitle, { color: theme.colors.onSurface }]}>
                    {orderSummary.status_name || 'Order Status'}
                  </Text>
                </View>
                
                <Text style={[styles.statusMessage, { color: theme.colors.onSurfaceVariant }]}>
                  {orderSummary.status_message || 'Order is not yet completed. Please complete the delivery to see earnings.'}
                </Text>
              </View>

              {/* Order Summary Card */}
              <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
                <View style={styles.cardHeader}>
                  <Ionicons name="receipt" size={moderateScale(24)} color={COLORS.primary} />
                  <Text style={[styles.cardTitle, { color: theme.colors.onSurface }]}>
                    Order Summary
                  </Text>
                </View>
                
                <View style={styles.infoRow}>
                  <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Order ID:</Text>
                  <Text style={[styles.infoValue, { color: theme.colors.onSurface }]}>
                    #{orderSummary.orders_id || orderSummary.order_id || orderId}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Status:</Text>
                  <View style={[styles.statusBadge, { backgroundColor: COLORS.primary + '20' }]}>
                    <Text style={[styles.statusText, { color: COLORS.primary }]}>
                      {orderSummary.status_name || 'In Progress'}
                    </Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Trip Earnings:</Text>
                  <Text style={[styles.amountText, { color: COLORS.gray600 }]}>
                    ₹{orderSummary.trip_earnings?.toFixed(2) || orderSummary.details?.trip_earnings?.toFixed(2) || '0.00'}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Trip Pay:</Text>
                  <Text style={[styles.amountText, { color: COLORS.gray600 }]}>
                    ₹{orderSummary.trip_pay?.toFixed(2) || orderSummary.details?.trip_pay?.toFixed(2) || '0.00'}
                  </Text>
                </View>
              </View>

            

            {/* Action Button - Only show if order is not completed */}
            {!orderSummary.is_completed && (
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: COLORS.primary }]}
                onPress={handleStartOrder}
                activeOpacity={0.8}
              >
                <Ionicons name="arrow-forward" size={moderateScale(20)} color={COLORS.white} />
                <Text style={styles.actionButtonText}>Start Order</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
        )
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name="document-text-outline" size={moderateScale(64)} color={COLORS.gray400} />
          <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
            Order details not found
          </Text>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: COLORS.primary }]}
            onPress={handleBack}
            activeOpacity={0.8}
          >
            <Text style={styles.actionButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
});

DefaultOrderPage.displayName = 'DefaultOrderPage';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: moderateScale(SPACING.md),
    paddingTop: verticalScale(SPACING.sm),    
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: verticalScale(SPACING.md),
  },
  loadingText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    color: COLORS.gray600,
  },
  card: {
    borderRadius: BORDER_RADIUS.md,
    padding: moderateScale(SPACING.md),
    ...SHADOWS.sm,    
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
    marginBottom: verticalScale(SPACING.md),
    paddingBottom: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  cardTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.sm),
    paddingVertical: verticalScale(SPACING.xs),
  },
  infoLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    flex: 1,
  },
  infoValue: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    flex: 2,
    textAlign: 'right',
  },
  statusBadge: {
    paddingHorizontal: moderateScale(SPACING.sm),
    paddingVertical: verticalScale(SPACING.xs),
    borderRadius: BORDER_RADIUS.full,
  },
  statusText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  amountText: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.bold,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(SPACING.sm),
    paddingHorizontal: moderateScale(SPACING.xl),
    borderRadius: BORDER_RADIUS.md,
    gap: scale(SPACING.sm),
    marginTop: verticalScale(SPACING.md),
    ...SHADOWS.md,
  },
  actionButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.white,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: moderateScale(SPACING.lg),
    gap: verticalScale(SPACING.md),
  },
  emptyText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    color: COLORS.gray600,
    textAlign: 'center',
  },
  // Success Card Styles
  successCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: moderateScale(SPACING.lg),
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.md),
    ...SHADOWS.sm,
  },
  checkmarkContainer: {
    marginBottom: verticalScale(SPACING.lg),
  },
  checkmarkCircle: {
    width: moderateScale(120),
    height: moderateScale(120),
    borderRadius: moderateScale(60),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: moderateScale(4),
    borderColor: COLORS.green,
  },
  checkmarkInner: {
    width: moderateScale(100),
    height: moderateScale(100),
    borderRadius: moderateScale(50),
    justifyContent: 'center',
    alignItems: 'center',
  },
  successMessage: {
    fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.gray800,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.lg),
  },
  tripEarningsLabel: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    color: COLORS.gray600,
    marginBottom: verticalScale(SPACING.xs),
  },
  tripEarningsAmount: {
    fontSize: moderateScale(TYPOGRAPHY.h3.fontSize),
    fontWeight: FONTS.weight.bold,
    color: COLORS.gray900,
  },
  // Details Card Styles
  detailsCard: {
    borderRadius: BORDER_RADIUS.lg,
    padding: moderateScale(SPACING.md),
    ...SHADOWS.sm,
    marginBottom: verticalScale(SPACING.md),
  },
  detailsTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
    marginBottom: verticalScale(SPACING.md),
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  detailRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
    flex: 1,
  },
  detailIconCircle: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    flex: 1,
  },
  detailValue: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  // Next Order Button
  nextOrderButton: {
    backgroundColor: COLORS.green,
    paddingVertical: verticalScale(SPACING.md),
    paddingHorizontal: moderateScale(SPACING.xl),
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(SPACING.md),
    ...SHADOWS.md,
  },
  nextOrderButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.white,
  },
  // Status Card Styles
  statusCard: {
    borderRadius: BORDER_RADIUS.lg,
    padding: moderateScale(SPACING.md),
    ...SHADOWS.sm,
    marginBottom: verticalScale(SPACING.md),
  },
  statusCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
    marginBottom: verticalScale(SPACING.sm),
  },
  statusCardTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  statusMessage: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    lineHeight: moderateScale(22),
  },
});

export default DefaultOrderPage;

