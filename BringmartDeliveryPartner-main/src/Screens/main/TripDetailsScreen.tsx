import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { useToast, ContentLoader, CommonHeader } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { useAppSelector } from '../../store/hooks';
import api from '../../Api/api';

type RootStackParamList = {
  TripDetails: {
    tripId: string;
    orderId: number;
    orderReference?: string;
    serviceDate?: string;
    displayTime?: string;
    totalEarning?: number;
    orderPay?: number;
    surgePay?: number;
    otherEarning?: number;
    cashCollected?: number;
    tripType?: string;
    badge?: string | null;
  };
  TripHistory: undefined;
};

type TripDetailsRouteProp = RouteProp<RootStackParamList, 'TripDetails'>;
type TripDetailsNavigationProp = NativeStackNavigationProp<RootStackParamList, 'TripDetails'>;

interface TripDetailsData {
  tag?: string | null;
  earnings?: {
    total: number;
    order_pay: number;
    surge_pay: number;
    other_earning: number;
  };
  orders?: Array<{
    order_id: number;
    reference: string;
    service_time: string;
    order_pay: number;
    surge_pay: number;
    other_earning: number;
    total_earning: number;
    trip_id: number;
    trip_reference: string;
    trip_type: string;
    status: string;
    service_date: string;
    items?: Array<{
      id: number;
      product_name: string;
      variant_name: string;
      quantity: number;
      price: number;
      sub_total: number;
      seller?: {
        id: number;
        name: string;
        store_name: string;
      };
    }>;
    customer?: {
      id: number;
      name: string;
      mobile: string;
      email: string;
    };
  }>;
  pickup?: {
    seller: string;
    assigned_at: string;
    reached_at: string | null;
    picked_at: string;
    distance_travelled_km: number;
    address?: string;
    latitude?: number;
    longitude?: number;
  };
  drop?: {
    customer: string;
    picked_at: string;
    delivered_at: string;
    distance_travelled_km: number;
    address?: string;
    latitude?: number;
    longitude?: number;
    delivery_boy?: {
      id: number;
      name: string;
    };
  };
  trip?: {
    id: number;
    trip_reference: string;
    trip_type: string;
    status: string;
    service_date: string;
    started_at: string;
    picked_at: string;
    delivered_at: string;
    distance_pickup_km: number | null;
    distance_drop_km: number | null;
    total_distance_km: number | null;
    cash_collected: number;
  };
  // Fallback fields for backward compatibility
  order_id?: number;
  order_reference?: string;
  total_earning?: number;
  order_pay?: number;
  surge_pay?: number;
  other_earning?: number;
  cash_collected?: number;
  badge?: string;
}

const TripDetailsScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const route = useRoute<TripDetailsRouteProp>();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { token } = useAppSelector((state) => state.auth);

  const { tripId, orderId, orderReference, totalEarning, orderPay, surgePay, cashCollected, badge } = route.params;

  const [refreshing, setRefreshing] = useState(false);
  const [tripDetails, setTripDetails] = useState<TripDetailsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showOrderDetails, setShowOrderDetails] = useState(true);
  const hasInitialDataLoaded = useRef(false);

  const formatCurrency = useCallback((amount: number) => {
    return `₹${amount.toFixed(2)}`;
  }, []);

  const formatTime = useCallback((timeString?: string) => {
    if (!timeString) return 'N/A';
    try {
      const date = new Date(timeString);
      const hours = date.getHours();
      const minutes = date.getMinutes();
      const ampm = hours >= 12 ? 'pm' : 'am';
      const displayHours = hours % 12 || 12;
      return `${displayHours}:${String(minutes).padStart(2, '0')} ${ampm}`;
    } catch {
      return timeString;
    }
  }, []);

  // Fetch trip details
  const fetchTripDetails = useCallback(async () => {
    if (!token || !orderId) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      let tripData = null;

      // Try to fetch trip details using tripId if available
      if (tripId) {       
        try {
          const tripResponse = await api.deliveryAPI.getTripDetails(token, tripId);

          if (tripResponse.status === 1 && tripResponse.data) {
            tripData = tripResponse.data;
            // Set tripData directly from API response
            setTripDetails(tripData);
            setIsLoading(false);
            return;
          }
        } catch (tripError) {       
          setIsLoading(false);
          showToast('Failed to fetch trip details', 'error');
        }
      }

      // Fallback to getActiveOrderDetails
      if (!tripData) {
        const response = await api.deliveryAPI.getActiveOrderDetails(token, orderId);
        if (response.status === 1 && response.data) {
          const orderData = response.data;
          tripData = {
            order_id: orderId,
            order_reference: orderReference || orderData.order?.orders_id || 'N/A',
            total_earning: totalEarning || orderData.total_earning || 0,
            order_pay: orderPay || orderData.order_pay || 0,
            surge_pay: surgePay || orderData.surge_pay || 0,
            other_earning: orderData.other_earning || 0,
            cash_collected: cashCollected || orderData.cash_collected || 0,
            badge: badge || orderData.badge || undefined,
            pickup: {
              restaurant_name: orderData.seller_info?.store_name || orderData.seller_info?.name || 'Restaurant',
              order_assigned_time: orderData.created_at || undefined,
              reached_restaurant_time: orderData.reached_store_at || undefined,
              pickup_distance: orderData.distance_to_seller || 0,
              restaurant_address: orderData.seller_info?.address || undefined,
            },
            drop: {
              customer_name: orderData.order?.user?.name || 'Customer',
              order_picked_time: orderData.picked_at || undefined,
              order_delivered_time: orderData.delivered_at || orderData.completed_at || undefined,
              drop_distance: orderData.distance_to_user || 0,
              customer_address: orderData.order?.address || undefined,
            },
          };
        }
      }

      // If still no data, use route params
      if (!tripData) {
        tripData = {
          order_id: orderId,
          order_reference: orderReference || String(orderId),
          total_earning: totalEarning || 0,
          order_pay: orderPay || 0,
          surge_pay: surgePay || 0,
          other_earning: 0,
          cash_collected: cashCollected || 0,
          badge: badge || undefined,
        };
      }

      setTripDetails(tripData);
    } catch (error) {
      showToast('Error fetching trip details', 'error');
      // Use route params data as fallback
      setTripDetails({
        order_id: orderId,
        order_reference: orderReference || String(orderId),
        total_earning: totalEarning || 0,
        order_pay: orderPay || 0,
        surge_pay: surgePay || 0,
        other_earning: 0,
        cash_collected: cashCollected || 0,
        badge: badge || undefined,
      });
    } finally {
      setIsLoading(false);
    }
  }, [token, orderId, tripId, orderReference, totalEarning, orderPay, surgePay, cashCollected, badge]);

  useEffect(() => {
    if (token && !hasInitialDataLoaded.current) {
      hasInitialDataLoaded.current = true;
      fetchTripDetails();
    }
  }, [token, fetchTripDetails]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchTripDetails();
    setRefreshing(false);
  }, [fetchTripDetails]);

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  return (
    <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

      {/* Common Header */}
      <CommonHeader
        title="Trip Details"
        onBackPress={handleBackPress}
        showBackButton={true}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[{ paddingBottom: bottom + verticalScale(20) }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {/* Loading State */}
        {isLoading && !tripDetails && (
          <View style={styles.loadingContainer}>
            <ContentLoader type="list" count={3} />
          </View>
        )}

        {/* Trip Details Content */}
        {!isLoading && tripDetails && (
          <>
            {/* Tag/Badge */}
            {tripDetails.tag && (
              <View style={styles.badgeContainer}>
                <View style={[styles.badge, { backgroundColor: COLORS.blue500 }]}>
                  <Text style={styles.badgeText}>{tripDetails.tag.toUpperCase()}</Text>
                </View>
              </View>
            )}

            {/* Total Earnings Card */}
            <View style={styles.section}>
              <View style={[styles.earningsCard, { backgroundColor: '#35ab66' }]}>
                <Text style={styles.earningsLabel}>Total earnings</Text>
                <Text style={styles.earningsAmount}>
                  {formatCurrency(tripDetails.earnings?.total || tripDetails.total_earning || 0)}
                </Text>
              </View>

              {/* Earnings Breakdown */}
              <View style={[styles.earningsBreakdown, { backgroundColor: theme.colors.surface }]}>
                <View style={[
                  styles.earningsRow,
                  ((tripDetails.earnings?.surge_pay || tripDetails.surge_pay || 0) > 0) && 
                  { borderBottomWidth: 1, borderBottomColor: COLORS.gray100 }
                ]}>
                  <Text style={[styles.earningsBreakdownLabel, { color: theme.colors.onSurfaceVariant }]}>
                    Order pay
                  </Text>
                  <Text style={[styles.earningsBreakdownValue, { color: theme.colors.onSurface }]}>
                    {formatCurrency(tripDetails.earnings?.order_pay || tripDetails.order_pay || 0)}
                  </Text>
                </View>
                
                {((tripDetails.earnings?.surge_pay || tripDetails.surge_pay || 0) > 0) && (
                  <View style={styles.earningsRow}>
                    <Text style={[styles.earningsBreakdownLabel, { color: theme.colors.onSurfaceVariant }]}>
                      Surge pay
                    </Text>
                    <Text style={[styles.earningsBreakdownValue, { color: theme.colors.onSurface }]}>
                      {formatCurrency(tripDetails.earnings?.surge_pay || tripDetails.surge_pay || 0)}
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* Order ID with Toggleable Details */}
            {tripDetails.orders && tripDetails.orders.length > 0 && (
              <View style={styles.section}>
                <TouchableOpacity 
                  style={[styles.orderIdCard, { backgroundColor: theme.colors.surface }]}
                  onPress={() => setShowOrderDetails(!showOrderDetails)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.orderIdText}>
                    Order: {tripDetails.orders[0].reference}
                  </Text>
                  <Ionicons 
                    name={showOrderDetails ? "chevron-up" : "chevron-down"} 
                    size={moderateScale(20)} 
                    color={COLORS.blue500} 
                  />
                </TouchableOpacity>

                {/* Pickup and Drop Combined Card */}
                {showOrderDetails && (tripDetails.pickup || tripDetails.drop) && (
                  <View style={[styles.combinedCard, { backgroundColor: theme.colors.surface }]}>
                    {/* PICKUP Section */}
                    {tripDetails.pickup && (
                      <>
                        <View style={[styles.sectionHeader, { backgroundColor: COLORS.gray100 }]}>
                          <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>PICKUP</Text>
                        </View>
                        
                        {tripDetails.pickup.seller && (
                          <View style={styles.locationNameContainer}>
                            <Text style={[styles.locationName, { color: theme.colors.onSurface }]}>
                              {tripDetails.pickup.seller}
                            </Text>
                          </View>
                        )}

                        <View style={[styles.timeline, { paddingHorizontal: moderateScale(SPACING.md) }]}>
                          {tripDetails.pickup.assigned_at && (
                            <View style={styles.timelineItem}>
                              <Text style={[styles.timelineLabel, { color: theme.colors.onSurfaceVariant }]}>
                                Order assigned
                              </Text>
                              <Text style={[styles.timelineValue, { color: theme.colors.onSurface }]}>
                                {tripDetails.pickup.assigned_at}
                              </Text>
                            </View>
                          )}

                          {tripDetails.pickup.reached_at && (
                            <View style={styles.timelineItem}>
                              <Text style={[styles.timelineLabel, { color: theme.colors.onSurfaceVariant }]}>
                                Reached restaurant
                              </Text>
                              <Text style={[styles.timelineValue, { color: theme.colors.onSurface }]}>
                                {tripDetails.pickup.reached_at}
                              </Text>
                            </View>
                          )}

                          {(tripDetails.pickup.distance_travelled_km !== undefined || 
                            (tripDetails.trip && tripDetails.trip.distance_pickup_km !== null)) && (
                            <View style={[styles.timelineItem, tripDetails.drop ? {} : styles.lastTimelineItem]}>
                              <Text style={[styles.timelineLabel, { color: theme.colors.onSurfaceVariant }]}>
                                Distance travelled
                              </Text>
                              <Text style={[styles.timelineValue, { color: theme.colors.onSurface }]}>
                                {tripDetails.pickup.distance_travelled_km !== undefined 
                                  ? tripDetails.pickup.distance_travelled_km.toFixed(1)
                                  : (tripDetails.trip?.distance_pickup_km || 0).toFixed(1)} km
                              </Text>
                            </View>
                          )}
                        </View>
                      </>
                    )}

                    {/* Divider between PICKUP and DROP */}
                    {tripDetails.pickup && tripDetails.drop && (
                      <View style={styles.divider} />
                    )}

                    {/* DROP Section */}
                    {tripDetails.drop && (
                      <>
                        <View style={[styles.sectionHeader, { backgroundColor: COLORS.gray100 }]}>
                          <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>DROP</Text>
                        </View>
                        
                        {tripDetails.drop.customer && (
                          <View style={styles.locationNameContainer}>
                            <Text style={[styles.locationName, { color: theme.colors.onSurface }]}>
                              {tripDetails.drop.customer}
                            </Text>
                          </View>
                        )}

                        <View style={[styles.timeline, { paddingHorizontal: moderateScale(SPACING.md) }]}>
                          {tripDetails.drop.picked_at && (
                            <View style={styles.timelineItem}>
                              <Text style={[styles.timelineLabel, { color: theme.colors.onSurfaceVariant }]}>
                                Order picked
                              </Text>
                              <Text style={[styles.timelineValue, { color: theme.colors.onSurface }]}>
                                {tripDetails.drop.picked_at}
                              </Text>
                            </View>
                          )}

                          {tripDetails.drop.delivered_at && (
                            <View style={styles.timelineItem}>
                              <Text style={[styles.timelineLabel, { color: theme.colors.onSurfaceVariant }]}>
                                Order delivered
                              </Text>
                              <Text style={[styles.timelineValue, { color: theme.colors.onSurface }]}>
                                {tripDetails.drop.delivered_at}
                              </Text>
                            </View>
                          )}

                          {(tripDetails.drop.distance_travelled_km !== undefined || 
                            (tripDetails.trip && tripDetails.trip.distance_drop_km !== null)) && (
                            <View style={[styles.timelineItem, styles.lastTimelineItem]}>
                              <Text style={[styles.timelineLabel, { color: theme.colors.onSurfaceVariant }]}>
                                Distance travelled
                              </Text>
                              <Text style={[styles.timelineValue, { color: theme.colors.onSurface }]}>
                                {tripDetails.drop.distance_travelled_km !== undefined 
                                  ? tripDetails.drop.distance_travelled_km.toFixed(1)
                                  : (tripDetails.trip?.distance_drop_km || 0).toFixed(1)} km
                              </Text>
                            </View>
                          )}
                        </View>
                      </>
                    )}
                  </View>
                )}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
});

TripDetailsScreen.displayName = 'TripDetailsScreen';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray50,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    paddingHorizontal: wp('4%'),
    marginTop: verticalScale(SPACING.sm),
  },
  badgeContainer: {
    paddingHorizontal: wp('4%'),
    paddingTop: verticalScale(SPACING.md),
  },
  badge: {
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.xs),
    borderRadius: BORDER_RADIUS.sm,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.bold,
    color: COLORS.white,
  },
  earningsCard: {
    borderRadius: BORDER_RADIUS.lg,
    padding: moderateScale(SPACING.lg),
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  earningsLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.white,
    marginBottom: verticalScale(SPACING.xs),
  },
  earningsAmount: {
    fontSize: moderateScale(32),
    fontWeight: FONTS.weight.bold,
    color: COLORS.white,
  },
  earningsBreakdown: {
    borderRadius: BORDER_RADIUS.lg,
    padding: moderateScale(SPACING.md),
  },
  earningsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(SPACING.xs),
  },
  earningsBreakdownLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray600,
  },
  earningsBreakdownValue: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray900,
  },
  orderIdCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: moderateScale(SPACING.md),
    borderTopLeftRadius: BORDER_RADIUS.lg,
    borderTopRightRadius: BORDER_RADIUS.lg,
  },
  orderIdText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.blue500,
  },
  combinedCard: {
    borderBottomLeftRadius: BORDER_RADIUS.md,
    borderBottomRightRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    paddingBottom: moderateScale(SPACING.md),
  },
  sectionHeader: {
    paddingVertical: verticalScale(SPACING.sm),
    paddingHorizontal: moderateScale(SPACING.md),
  },
  cashCard: {
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    marginTop: verticalScale(SPACING.sm),
    ...SHADOWS.sm,
  },
  cashCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.md),
  },
  cashCardText: {
    flex: 1,
  },
  cashLabel: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    marginBottom: verticalScale(SPACING.xs / 2),
  },
  cashAmount: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.bold,
  },
  orderInfoCard: {
    borderRadius: BORDER_RADIUS.lg,
    padding: moderateScale(SPACING.md),
    ...SHADOWS.sm,
  },
  orderInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
    marginBottom: verticalScale(SPACING.md),
    paddingBottom: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  orderInfoTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  orderInfoContent: {
    marginTop: verticalScale(SPACING.xs),
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  orderInfoLabel: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray600,
  },
  orderInfoValue: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: verticalScale(SPACING.md),
  },
  itemLeft: {
    flex: 1,
    marginRight: scale(SPACING.md),
  },
  itemName: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    marginBottom: verticalScale(SPACING.xs / 2),
  },
  itemVariant: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
  },
  sellerInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.xs / 2),
    marginTop: verticalScale(SPACING.xs / 2),
  },
  sellerInfoText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
  },
  itemPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(SPACING.xs / 2),
    flexWrap: 'wrap',
  },
  itemPriceLabel: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
  },
  itemPrice: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    marginLeft: scale(SPACING.xs / 2),
  },
  customerInfoContainer: {
    marginTop: verticalScale(SPACING.xs),
    marginBottom: verticalScale(SPACING.md),
    paddingHorizontal: scale(SPACING.sm),
  },
  customerInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.xs),
    marginBottom: verticalScale(SPACING.xs / 2),
  },
  customerInfoText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.gray200,
    marginVertical: verticalScale(SPACING.md),
  },
  timelineCard: {
    borderRadius: BORDER_RADIUS.lg,
    padding: moderateScale(SPACING.md),
  },
  sectionTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.bold,
    textTransform: 'uppercase',
    textAlign: 'left',
  },
  locationNameContainer: {
    paddingHorizontal: moderateScale(SPACING.md),
    paddingTop: verticalScale(SPACING.sm),    
  },
  locationName: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.bold,
    textAlign: 'left',
  },
  addressText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.md),
    lineHeight: moderateScale(18),
  },
  locationAddressContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: scale(SPACING.sm),
    marginTop: verticalScale(SPACING.sm),
    marginBottom: verticalScale(SPACING.xs),
    paddingHorizontal: scale(SPACING.sm),
  },
  locationAddressText: {
    flex: 1,
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    lineHeight: moderateScale(20),
  },
  locationCoordinatesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.xs),
    marginBottom: verticalScale(SPACING.md),
    paddingHorizontal: scale(SPACING.sm),
  },
  locationCoordinatesText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontFamily: 'monospace',
  },
  timeline: {
    marginTop: verticalScale(SPACING.sm),
  },
  timelineItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  lastTimelineItem: {
    borderBottomWidth: 0,
  },
  timelineLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray600,
  },
  timelineValue: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray900,
  },
  loadingContainer: {
    paddingVertical: verticalScale(SPACING.xl),
  },
});

export default TripDetailsScreen;

