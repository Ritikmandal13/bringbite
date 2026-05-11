import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  RefreshControl,
  FlatList,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { CommonHeader, MainLayout } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { useAppSelector } from '../../store/hooks';
import { deliveryAPI } from '../../Api/api';
import { useToast } from '../../Contexts/ToastContext';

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
  MyTickets: undefined;
  TicketDetails: {
    ticketId: number;
  };
  ContactSupport: undefined;
  Profile: undefined;
  Settings: undefined;
};

type MyTicketsNavigationProp = NativeStackNavigationProp<RootStackParamList, 'MyTickets'>;

interface SupportTicket {
  id: number;
  delivery_boy_id: number;
  category_id: number;
  subject: string;
  description: string;
  phone_number: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high';
  admin_response: string | null;
  responded_by: number | null;
  responded_at: string | null;
  created_at: string;
  updated_at: string;
  category: {
    id: number;
    name: string;
    icon: string | null;
    parent_id: number;
    order: number;
    status: boolean;
    applicable_to: string;
    created_at: string;
    updated_at: string;
  };
}

const MyTicketsScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { token } = useAppSelector((state) => state.auth) as { token: string | null };

  const [refreshing, setRefreshing] = useState(false);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);
  const limit = 12;

  // Responsive design - detect tablet vs mobile
  const { width: screenWidth } = Dimensions.get('window');
  const isTablet = useMemo(() => screenWidth >= 768, [screenWidth]);
  
  // Responsive values
  const responsiveValues = useMemo(() => ({
    paddingHorizontal: isTablet ? wp('3%') : wp('2%'),
    maxContentWidth: isTablet ? 1200 : '100%',
    ticketCardPadding: isTablet ? wp('3%') : wp('3%'),
    filterButtonPadding: isTablet ? wp('4%') : wp('3%'),
    fabSize: isTablet ? moderateScale(64) : moderateScale(56),
    fabRight: isTablet ? wp('5%') : wp('4%'),
    fabBottom: isTablet ? hp('6%') : hp('4%'),
  }), [isTablet]);

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return COLORS.blue500;
      case 'in_progress':
        return COLORS.secondary;
      case 'resolved':
        return COLORS.green;
      case 'closed':
        return COLORS.gray500;
      default:
        return theme.colors.onSurfaceVariant;
    }
  };

  // Get status label
  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'open':
        return 'Open';
      case 'in_progress':
        return 'In Progress';
      case 'resolved':
        return 'Resolved';
      case 'closed':
        return 'Closed';
      default:
        return status;
    }
  };

  // Get priority color
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return COLORS.red500;
      case 'medium':
        return COLORS.secondary;
      case 'low':
        return COLORS.green;
      default:
        return theme.colors.onSurfaceVariant;
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      return 'Today';
    } else if (diffDays === 2) {
      return 'Yesterday';
    } else if (diffDays <= 7) {
      return `${diffDays - 1} days ago`;
    } else {
      return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }
  };

  // Fetch tickets
  const fetchTickets = useCallback(async (reset = false) => {
    if (!token) {
      return;
    }

    if (loading) {
      return;
    }

    const currentOffset = reset ? 0 : offset;
    setLoading(true);

    try {
      const response = await deliveryAPI.getSupportTickets(token, {
        limit,
        offset: currentOffset,
        status: selectedStatus || undefined,
      });

      if (response.status === 1 && response.data) {
        if (reset) {
          setTickets(response.data);
          setOffset(limit);
        } else {
          setTickets((prev) => [...prev, ...response.data]);
          setOffset((prev) => prev + limit);
        }
        setTotal(response.total || 0);
        setHasMore(response.data.length === limit);
      } else {
        if (reset) {
          setTickets([]);
        }
        showToast(response.message || 'Failed to load tickets', 'error');
      }
    } catch (error: any) {
      console.error('Error fetching tickets:', error);
      if (reset) {
        setTickets([]);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, selectedStatus, offset, limit, loading, showToast]);

  // Initial load
  useEffect(() => {
    if (!token) return;
    fetchTickets(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Refetch when filter changes
  useEffect(() => {
    if (!token) return;
    setOffset(0);
    fetchTickets(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStatus]);

  // Handle refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setOffset(0);
    fetchTickets(true);
  }, [fetchTickets]);

  // Handle load more
  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchTickets(false);
    }
  }, [loading, hasMore, fetchTickets]);

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleCreateTicket = () => {
    navigation.navigate('ContactSupport' as never);
  };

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
      case 'profile':
        navigation.navigate('Profile');
        break;
      default:
        break;
    }
  }, [navigation]);

  const statusFilters = [
    { label: 'All', value: null },
    { label: 'Open', value: 'open' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Resolved', value: 'resolved' },
    { label: 'Closed', value: 'closed' },
  ];

  const handleTicketPress = useCallback((ticketId: number) => {
    navigation.navigate('TicketDetails', { ticketId });
  }, [navigation]);

  const renderTicket = ({ item }: { item: SupportTicket }) => (
    <TouchableOpacity
      style={[
        styles.ticketCard,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.outline,
          padding: responsiveValues.ticketCardPadding,
        },
      ]}
      activeOpacity={0.7}
      onPress={() => handleTicketPress(item.id)}
    >
      <View style={styles.ticketHeader}>
        <View style={styles.ticketHeaderLeft}>
          <Text style={[styles.ticketSubject, { color: theme.colors.onSurface }]} numberOfLines={1}>
            {item.subject}
          </Text>
          <Text style={[styles.ticketCategory, { color: theme.colors.onSurfaceVariant }]}>
            {item.category.name}
          </Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) + '20', borderColor: getStatusColor(item.status) },
          ]}
        >
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {getStatusLabel(item.status)}
          </Text>
        </View>
      </View>

      <Text style={[styles.ticketDescription, { color: theme.colors.onSurfaceVariant }]} numberOfLines={2}>
        {item.description}
      </Text>

      <View style={styles.ticketFooter}>
        <View style={styles.ticketFooterLeft}>
          <View
            style={[
              styles.priorityBadge,
              { backgroundColor: getPriorityColor(item.priority) + '20', borderColor: getPriorityColor(item.priority) },
            ]}
          >
            <Text style={[styles.priorityText, { color: getPriorityColor(item.priority) }]}>
              {item.priority.charAt(0).toUpperCase() + item.priority.slice(1)}
            </Text>
          </View>
          <Text style={[styles.ticketDate, { color: theme.colors.onSurfaceVariant }]}>
            {formatDate(item.created_at)}
          </Text>
        </View>
        {item.admin_response && (
          <View style={styles.responseIndicator}>
            <Ionicons name="checkmark-circle" size={moderateScale(16)} color={COLORS.green} />
            <Text style={[styles.responseText, { color: COLORS.green }]}>Responded</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="document-text-outline" size={moderateScale(64)} color={theme.colors.onSurfaceVariant} />
      <Text style={[styles.emptyTitle, { color: theme.colors.onSurface }]}>No Tickets Found</Text>
      <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
        {selectedStatus
          ? `No ${getStatusLabel(selectedStatus)} tickets found.`
          : "You haven't created any support tickets yet."}
      </Text>
      <TouchableOpacity
        style={[styles.createButton, { backgroundColor: theme.colors.primary }]}
        onPress={handleCreateTicket}
      >
        <Ionicons name="add-circle-outline" size={moderateScale(20)} color={COLORS.white} />
        <Text style={styles.createButtonText}>Create New Ticket</Text>
      </TouchableOpacity>
    </View>
  );

  const renderFooter = () => {
    if (!loading || tickets.length === 0) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={theme.colors.primary} />
      </View>
    );
  };

  return (
    <MainLayout
      activeTab="profile"
      onTabPress={handleTabPress}
      hideHeader={true}
      hideFooter={true}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.colors.background} />
        <CommonHeader title="My Tickets" showBackButton={true} onBackPress={handleBackPress} />

        {/* Content Wrapper for responsive max width */}
        <View style={[styles.contentWrapper, { maxWidth: responsiveValues.maxContentWidth, alignSelf: 'center', width: '100%' }]}>
          {/* Filter Section */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterContainer}
            contentContainerStyle={[styles.filterContent, { paddingHorizontal: responsiveValues.paddingHorizontal }]}
          >
            {statusFilters.map((filter) => (
              <TouchableOpacity
                key={filter.value || 'all'}
                style={[
                  styles.filterButton,
                  selectedStatus === filter.value && styles.filterButtonActive,
                  {
                    backgroundColor:
                      selectedStatus === filter.value ? theme.colors.primary : theme.colors.surface,
                    borderColor: selectedStatus === filter.value ? theme.colors.primary : theme.colors.outline,
                    paddingHorizontal: responsiveValues.filterButtonPadding,
                  },
                ]}
                onPress={() => setSelectedStatus(filter.value)}
              >
                <Text
                  style={[
                    styles.filterText,
                    {
                      color: selectedStatus === filter.value ? COLORS.white : theme.colors.onSurface,
                      fontSize: isTablet ? moderateScale(TYPOGRAPHY.body.fontSize) : moderateScale(TYPOGRAPHY.bodySmall.fontSize),
                    },
                  ]}
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Tickets List */}
          {loading && tickets.length === 0 ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={[styles.loadingText, { color: theme.colors.onSurfaceVariant }]}>Loading tickets...</Text>
            </View>
          ) : (
            <FlatList
              data={tickets}
              renderItem={renderTicket}
              keyExtractor={(item) => String(item.id)}
              contentContainerStyle={[
                styles.listContent,
                tickets.length === 0 && styles.listContentEmpty,
                { 
                  paddingHorizontal: responsiveValues.paddingHorizontal,
                  paddingBottom: bottom + verticalScale(SPACING.md) 
                },
              ]}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
              onEndReached={loadMore}
              onEndReachedThreshold={0.5}
              ListEmptyComponent={renderEmptyState}
              ListFooterComponent={renderFooter}
              showsVerticalScrollIndicator={false}
              numColumns={1}
            />
          )}
        </View>

        {/* Floating Action Button */}
        <TouchableOpacity
          style={[
            styles.fab,
            {
              backgroundColor: theme.colors.primary,
              width: responsiveValues.fabSize,
              height: responsiveValues.fabSize,
              borderRadius: responsiveValues.fabSize / 2,
              right: responsiveValues.fabRight,
              bottom: responsiveValues.fabBottom,
            },
          ]}
          onPress={handleCreateTicket}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={isTablet ? moderateScale(28) : moderateScale(24)} color={COLORS.white} />
        </TouchableOpacity>
      </View>
    </MainLayout>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentWrapper: {
    flex: 1,
  },
  filterContainer: {
    maxHeight: verticalScale(60),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  filterContent: {
    paddingVertical: verticalScale(SPACING.sm),
    gap: scale(SPACING.xs),
  },
  filterButton: {
    paddingVertical: verticalScale(SPACING.xs),
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    marginRight: scale(SPACING.xs),
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: verticalScale(36),
  },
  filterButtonActive: {
    // Active state handled by backgroundColor
  },
  filterText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontFamily: FONTS.family.medium,
    textAlign: 'center',
    textAlignVertical: 'center',
  },
  listContent: {
    paddingTop: verticalScale(SPACING.sm),
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  ticketCard: {
    borderRadius: BORDER_RADIUS.md,
    marginBottom: verticalScale(SPACING.sm),
    borderWidth: 1,
    width: '100%',
    ...SHADOWS.sm,
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: verticalScale(SPACING.xs),
  },
  ticketHeaderLeft: {
    flex: 1,
    marginRight: scale(SPACING.xs),
  },
  ticketSubject: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontFamily: FONTS.family.bold,
    marginBottom: verticalScale(SPACING.xs / 2),
  },
  ticketCategory: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontFamily: FONTS.family.regular,
  },
  statusBadge: {
    paddingHorizontal: scale(SPACING.xs),
    paddingVertical: verticalScale(SPACING.xs / 2),
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
  },
  statusText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontFamily: FONTS.family.medium,
  },
  ticketDescription: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontFamily: FONTS.family.regular,
    marginBottom: verticalScale(SPACING.sm),
    lineHeight: moderateScale(18),
  },
  ticketFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ticketFooterLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.xs),
  },
  priorityBadge: {
    paddingHorizontal: scale(SPACING.xs),
    paddingVertical: verticalScale(SPACING.xs / 2),
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
  },
  priorityText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontFamily: FONTS.family.medium,
  },
  ticketDate: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontFamily: FONTS.family.regular,
  },
  responseIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.xs / 2),
  },
  responseText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontFamily: FONTS.family.medium,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(SPACING['xl'] * 2),
  },
  emptyTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontFamily: FONTS.family.bold,
    marginTop: verticalScale(SPACING.md),
    marginBottom: verticalScale(SPACING.xs),
  },
  emptyText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontFamily: FONTS.family.regular,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.lg),
    paddingHorizontal: wp('10%'),
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp('6%'),
    paddingVertical: verticalScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
    gap: scale(SPACING.xs),
  },
  createButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontFamily: FONTS.family.bold,
    color: COLORS.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontFamily: FONTS.family.regular,
    marginTop: verticalScale(SPACING.sm),
  },
  footerLoader: {
    paddingVertical: verticalScale(SPACING.md),
  },
  fab: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.lg,
  },
});

MyTicketsScreen.displayName = 'MyTicketsScreen';

export default MyTicketsScreen;
