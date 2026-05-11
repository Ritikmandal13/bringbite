import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { useToast, CommonHeader, ContentLoader } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { useAppSelector } from '../../store/hooks';
import api from '../../Api/api';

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
  ReturnRequests: undefined;
  ReturnRequestDetails: {
    returnRequestId: number;
  };
  Profile: undefined;
  Settings: undefined;
};

type ReturnRequestsNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ReturnRequests'>;

const ReturnRequestsScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { token } = useAppSelector((state) => state.auth);

  const [refreshing, setRefreshing] = useState(false);
  const [returnRequests, setReturnRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<number | null>(null); // 1=Pending, 2=Approved, 3=Rejected
  const [hasInitialDataLoaded, setHasInitialDataLoaded] = useState(false);

  // Fetch return requests (no polling - only on demand)
  const fetchReturnRequests = useCallback(async () => {
    if (!token) {
      return;
    }

    // Prevent multiple simultaneous calls
    if (loading) {
      return;
    }

    setLoading(true);
    try {
      // API accepts null, undefined, or number for status parameter
      const response = await api.deliveryAPI.getReturnRequests(token, selectedFilter as any);

      if (response.status === 1 && response.data) {
        setReturnRequests(response.data);
      } else {
        showToast(response.message || 'Failed to load return requests', 'error');
        setReturnRequests([]);
      }
    } catch (error: any) {
      console.error('Error fetching return requests:', error);
      setReturnRequests([]);
    } finally {
      setLoading(false);
    }
  }, [token, selectedFilter, showToast]); // Removed 'loading' from dependencies to prevent infinite loops

  // Fetch data when component mounts (only once)
  useEffect(() => {
    if (!token || hasInitialDataLoaded) return;

    setHasInitialDataLoaded(true);
    fetchReturnRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]); // Only depend on token, not fetchReturnRequests to prevent repeated calls

  // Refetch when filter changes (only when filter actually changes)
  useEffect(() => {
    if (!hasInitialDataLoaded) return; // Wait for initial load

    fetchReturnRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFilter]); // Only depend on selectedFilter, not fetchReturnRequests

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchReturnRequests();
    setRefreshing(false);
  }, [fetchReturnRequests]);

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleReturnRequestPress = useCallback((returnRequestId: number) => {
    navigation.navigate('ReturnRequestDetails', { returnRequestId });
  }, [navigation]);

  const handleFilterChange = useCallback((filter: number | null) => {
    setSelectedFilter(filter);
  }, []);

  const getStatusColor = (status: number) => {
    switch (status) {
      case 1:
        return COLORS.orange;
      case 2:
        return COLORS.green;
      case 3:
        return COLORS.red500;
      default:
        return COLORS.gray600;
    }
  };

  const getStatusText = (status: number) => {
    switch (status) {
      case 1:
        return 'Pending';
      case 2:
        return 'Approved';
      case 3:
        return 'Rejected';
      default:
        return 'Unknown';
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  const filteredRequests = returnRequests;

  return (
    <View style={[styles.container, { paddingTop: top, paddingBottom: bottom, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={COLORS.primary} />

      {/* Common Header */}
      <CommonHeader
        title="Return Requests"
        onBackPress={handleBackPress}
        showBackButton={true}
      />

      {/* Filter Tabs */}
      <View style={[styles.filterContainer, { backgroundColor: theme.colors.surface }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScrollContent}>
          <TouchableOpacity
            style={[
              styles.filterTab,
              selectedFilter === null && styles.filterTabActive,
              { backgroundColor: selectedFilter === null ? COLORS.primary : COLORS.white, borderWidth: 1, borderColor: COLORS.gray200 }
            ]}
            onPress={() => handleFilterChange(null)}
          >
            <Text style={[
              styles.filterTabText,
              { color: selectedFilter === null ? COLORS.white : theme.colors.onSurfaceVariant }
            ]}>
              All
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterTab,
              selectedFilter === 2 && styles.filterTabActive,
              { backgroundColor: selectedFilter === 2 ? COLORS.primary : COLORS.white, borderWidth: 1, borderColor: COLORS.gray200 }
            ]}
            onPress={() => handleFilterChange(2)}
          >
            <Text style={[
              styles.filterTabText,
              { color: selectedFilter === 2 ? COLORS.white : theme.colors.onSurfaceVariant }
            ]}>
              Approved
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterTab,
              selectedFilter === 1 && styles.filterTabActive,
              { backgroundColor: selectedFilter === 1 ? COLORS.primary : COLORS.white, borderWidth: 1, borderColor: COLORS.gray200 }
            ]}
            onPress={() => handleFilterChange(1)}
          >
            <Text style={[
              styles.filterTabText,
              { color: selectedFilter === 1 ? COLORS.white : theme.colors.onSurfaceVariant }
            ]}>
              Pending
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterTab,
              selectedFilter === 3 && styles.filterTabActive,
              { backgroundColor: selectedFilter === 3 ? COLORS.primary : COLORS.white, borderWidth: 1, borderColor: COLORS.gray200 }
            ]}
            onPress={() => handleFilterChange(3)}
          >
            <Text style={[
              styles.filterTabText,
              { color: selectedFilter === 3 ? COLORS.white : theme.colors.onSurfaceVariant }
            ]}>
              Cancelled
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[{ paddingBottom: bottom + verticalScale(20) }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {loading && !hasInitialDataLoaded ? (
          <ContentLoader type="order" count={3} />
        ) : filteredRequests.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="return-down-back-outline" size={moderateScale(64)} color={COLORS.gray400} />
            <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
              No return requests found
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.colors.onSurfaceVariant }]}>
              {selectedFilter ? `No ${getStatusText(selectedFilter).toLowerCase()} return requests` : 'You have no return requests assigned'}
            </Text>
          </View>
        ) : (
          filteredRequests.map((request) => (
            <TouchableOpacity
              key={request.id}
              style={[styles.requestCard, { backgroundColor: theme.colors.surface }]}
              onPress={() => handleReturnRequestPress(request.id)}
              activeOpacity={0.7}
            >
              <View style={styles.cardHeader}>
                <View style={styles.cardHeaderLeft}>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(request.status).concat('20') }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(request.status) }]}>
                      {request.status_text || getStatusText(request.status)}
                    </Text>
                  </View>
                  <Text style={[styles.requestId, { color: theme.colors.onSurfaceVariant }]}>
                    #{request.order?.order_number || request.order_id}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={moderateScale(20)} color={theme.colors.onSurfaceVariant} />
              </View>

              <View style={styles.cardBody}>
                <View style={styles.infoRow}>
                  <Ionicons name="cube-outline" size={moderateScale(16)} color={theme.colors.onSurfaceVariant} />
                  <Text style={[styles.infoText, { color: theme.colors.onSurface }]} numberOfLines={1}>
                    {request.product?.name || 'Product Name'}
                  </Text>
                </View>
                <View style={[styles.infoRow, { borderTopWidth: 1, borderTopColor: isDark ? COLORS.gray800 : COLORS.gray200, paddingTop: verticalScale(SPACING.xs) }]}>
                  <Ionicons name="location-outline" size={moderateScale(16)} color={theme.colors.onSurfaceVariant} />
                  <Text style={[styles.addressText, { color: theme.colors.onSurface }]} numberOfLines={2}>{request.customer_address?.address || 'Address'}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
});

ReturnRequestsScreen.displayName = 'ReturnRequestsScreen';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightBlue,
  },
  scrollView: {
    flex: 1,
  },
  filterContainer: {
    paddingVertical: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
    ...SHADOWS.sm,
  },
  filterScrollContent: {
    paddingHorizontal: moderateScale(SPACING.md),
    gap: scale(SPACING.xs),
  },
  filterTab: {
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.xs),
    borderRadius: BORDER_RADIUS.full,
    marginRight: scale(SPACING.sm),
  },
  filterTabActive: {
    backgroundColor: COLORS.primary,
  },
  filterTabText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  requestCard: {  
    marginTop: verticalScale(SPACING.xs),   
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    ...SHADOWS.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: moderateScale(SPACING.sm),
    paddingVertical: verticalScale(SPACING.xs),
    borderRadius: BORDER_RADIUS.sm,
  },
  statusText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  requestId: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
  },
  cardBody: {
    gap: verticalScale(SPACING.xs),
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
  },
  infoText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    flex: 1,
  },
  addressText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    flex: 1,  
  },
  reasonContainer: {
    marginTop: verticalScale(SPACING.xs),
    paddingTop: verticalScale(SPACING.xs),
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  reasonLabel: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.medium,
    marginBottom: verticalScale(SPACING.xs / 2),
  },
  reasonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(SPACING['3xl']),
    paddingHorizontal: moderateScale(SPACING.lg),
  },
  emptyText: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
    marginTop: verticalScale(SPACING.md),
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    marginTop: verticalScale(SPACING.xs),
    textAlign: 'center',
    opacity: 0.7,
  },
});

export default ReturnRequestsScreen;

