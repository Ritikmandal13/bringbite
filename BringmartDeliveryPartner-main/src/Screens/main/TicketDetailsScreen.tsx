import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { useRoute } from '@react-navigation/native';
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

type TicketDetailsNavigationProp = NativeStackNavigationProp<RootStackParamList, 'TicketDetails'>;

interface TicketDetails {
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

const TicketDetailsScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const route = useRoute();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { token } = useAppSelector((state) => state.auth) as { token: string | null };

  const { ticketId } = route.params as { ticketId: number };

  const [refreshing, setRefreshing] = useState(false);
  const [ticketDetails, setTicketDetails] = useState<TicketDetails | null>(null);
  const [loading, setLoading] = useState(true);

  // Responsive design
  const { width: screenWidth } = Dimensions.get('window');
  const isTablet = useMemo(() => screenWidth >= 768, [screenWidth]);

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
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Format ticket ID as TKT-DB-YYYYMMDD-HHMM
  const formatTicketId = (ticketId: number, createdAt: string) => {
    const date = new Date(createdAt);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `TKT-DB-${year}${month}${day}-${hours}${minutes}-${ticketId.toString().padStart(4, '0')}`;
  };

  // Fetch ticket details
  const fetchTicketDetails = useCallback(async () => {
    if (!token || !ticketId) {
      return;
    }

    setLoading(true);
    try {
      const response = await deliveryAPI.getSupportTicketDetails(token, ticketId);

      if (response.status === 1 && response.data) {
        setTicketDetails(response.data);
      } else {
        showToast(response.message || 'Failed to load ticket details', 'error');
      }
    } catch (error: any) {
      console.error('Error fetching ticket details:', error);
      showToast(error.message || 'Failed to load ticket details', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, ticketId, showToast]);

  // Initial load
  useEffect(() => {
    fetchTicketDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketId]);

  // Handle refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchTicketDetails();
  }, [fetchTicketDetails]);

  const handleBackPress = () => {
    navigation.goBack();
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

  if (loading && !ticketDetails) {
    return (
      <MainLayout
        activeTab="profile"
        onTabPress={handleTabPress}
        hideHeader={true}
        hideFooter={true}
      >
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
          <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.colors.background} />
          <CommonHeader title="Ticket Details" showBackButton={true} onBackPress={handleBackPress} />
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={[styles.loadingText, { color: theme.colors.onSurfaceVariant }]}>Loading ticket details...</Text>
          </View>
        </View>
      </MainLayout>
    );
  }

  if (!ticketDetails) {
    return (
      <MainLayout
        activeTab="profile"
        onTabPress={handleTabPress}
        hideHeader={true}
        hideFooter={true}
      >
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
          <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.colors.background} />
          <CommonHeader title="Ticket Details" showBackButton={true} onBackPress={handleBackPress} />
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={moderateScale(64)} color={theme.colors.onSurfaceVariant} />
            <Text style={[styles.emptyTitle, { color: theme.colors.onSurface }]}>Ticket Not Found</Text>
            <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
              Unable to load ticket details. Please try again.
            </Text>
          </View>
        </View>
      </MainLayout>
    );
  }

  return (
    <MainLayout
      activeTab="profile"
      onTabPress={handleTabPress}
      hideHeader={true}
      hideFooter={true}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.colors.background} />
        <CommonHeader title="Ticket Details" showBackButton={true} onBackPress={handleBackPress} />

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: bottom + verticalScale(SPACING.md) },
          ]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          showsVerticalScrollIndicator={false}
        >
          {/* Ticket Header Card */}
          <View style={[styles.headerCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outline }]}>
            <View style={styles.headerTop}>
              <View style={styles.headerLeft}>
                <Text style={[styles.ticketSubject, { color: theme.colors.onSurface }]} numberOfLines={2}>
                  {ticketDetails.subject}
                </Text>
                <Text style={[styles.ticketCategory, { color: theme.colors.onSurfaceVariant }]}>
                  {ticketDetails.category.name}
                </Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: getStatusColor(ticketDetails.status) + '20',
                    borderColor: getStatusColor(ticketDetails.status),
                  },
                ]}
              >
                <Text style={[styles.statusText, { color: getStatusColor(ticketDetails.status) }]}>
                  {getStatusLabel(ticketDetails.status)}
                </Text>
              </View>
            </View>

            <View style={styles.headerMeta}>
              <View
                style={[
                  styles.priorityBadge,
                  {
                    backgroundColor: getPriorityColor(ticketDetails.priority) + '20',
                    borderColor: getPriorityColor(ticketDetails.priority),
                  },
                ]}
              >
                <Text style={[styles.priorityText, { color: getPriorityColor(ticketDetails.priority) }]}>
                  {ticketDetails.priority.charAt(0).toUpperCase() + ticketDetails.priority.slice(1)} Priority
                </Text>
              </View>
              <Text style={[styles.ticketDate, { color: theme.colors.onSurfaceVariant }]}>
                Created: {formatDate(ticketDetails.created_at)}
              </Text>
            </View>
          </View>

          {/* Description Card */}
          <View style={[styles.detailCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outline }]}>
            <Text style={[styles.cardTitle, { color: theme.colors.onSurface }]}>Description</Text>
            <Text style={[styles.descriptionText, { color: theme.colors.onSurfaceVariant }]}>
              {ticketDetails.description}
            </Text>
          </View>

          {/* Ticket Information Card */}
          <View style={[styles.detailCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outline }]}>
            <Text style={[styles.cardTitle, { color: theme.colors.onSurface }]}>Ticket Information</Text>
            
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Ticket ID:</Text>
              <Text style={[styles.infoValue, { color: theme.colors.onSurface }]}>
                {formatTicketId(ticketDetails.id, ticketDetails.created_at)}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Category:</Text>
              <Text style={[styles.infoValue, { color: theme.colors.onSurface }]}>{ticketDetails.category.name}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Phone Number:</Text>
              <Text style={[styles.infoValue, { color: theme.colors.onSurface }]}>{ticketDetails.phone_number}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Status:</Text>
              <View
                style={[
                  styles.statusBadgeInline,
                  {
                    backgroundColor: getStatusColor(ticketDetails.status) + '20',
                    borderColor: getStatusColor(ticketDetails.status),
                  },
                ]}
              >
                <Text style={[styles.statusTextInline, { color: getStatusColor(ticketDetails.status) }]}>
                  {getStatusLabel(ticketDetails.status)}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Priority:</Text>
              <View
                style={[
                  styles.priorityBadgeInline,
                  {
                    backgroundColor: getPriorityColor(ticketDetails.priority) + '20',
                    borderColor: getPriorityColor(ticketDetails.priority),
                  },
                ]}
              >
                <Text style={[styles.priorityTextInline, { color: getPriorityColor(ticketDetails.priority) }]}>
                  {ticketDetails.priority.charAt(0).toUpperCase() + ticketDetails.priority.slice(1)}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Created At:</Text>
              <Text style={[styles.infoValue, { color: theme.colors.onSurface }]}>
                {formatDate(ticketDetails.created_at)}
              </Text>
            </View>

            {ticketDetails.updated_at && ticketDetails.updated_at !== ticketDetails.created_at && (
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Last Updated:</Text>
                <Text style={[styles.infoValue, { color: theme.colors.onSurface }]}>
                  {formatDate(ticketDetails.updated_at)}
                </Text>
              </View>
            )}
          </View>

          {/* Admin Response Card */}
          {ticketDetails.admin_response ? (
            <View style={[styles.detailCard, { backgroundColor: theme.colors.surface, borderColor: COLORS.green }]}>
              <View style={styles.responseHeader}>
                <Ionicons name="checkmark-circle" size={moderateScale(20)} color={COLORS.green} />
                <Text style={[styles.cardTitle, { color: theme.colors.onSurface, marginLeft: scale(SPACING.xs) }]}>
                  Admin Response
                </Text>
              </View>
              {ticketDetails.responded_at && (
                <Text style={[styles.responseDate, { color: theme.colors.onSurfaceVariant }]}>
                  Responded on: {formatDate(ticketDetails.responded_at)}
                </Text>
              )}
              <Text style={[styles.responseText, { color: theme.colors.onSurface }]}>
                {ticketDetails.admin_response}
              </Text>
            </View>
          ) : (
            <View style={[styles.detailCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outline }]}>
              <View style={styles.responseHeader}>
                <Ionicons name="time-outline" size={moderateScale(20)} color={theme.colors.onSurfaceVariant} />
                <Text style={[styles.cardTitle, { color: theme.colors.onSurface, marginLeft: scale(SPACING.xs) }]}>
                  Admin Response
                </Text>
              </View>
              <Text style={[styles.noResponseText, { color: theme.colors.onSurfaceVariant }]}>
                No response yet. Our support team will respond soon.
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
    </MainLayout>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: wp('2%'),
    paddingTop: verticalScale(SPACING.sm),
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
    paddingHorizontal: wp('10%'),
  },
  headerCard: {
    borderRadius: BORDER_RADIUS.md,
    padding: wp('4%'),
    marginBottom: verticalScale(SPACING.sm),
    borderWidth: 1,
    ...SHADOWS.sm,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: verticalScale(SPACING.sm),
  },
  headerLeft: {
    flex: 1,
    marginRight: scale(SPACING.xs),
  },
  ticketSubject: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontFamily: FONTS.family.bold,
    marginBottom: verticalScale(SPACING.xs / 2),
  },
  ticketCategory: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontFamily: FONTS.family.regular,
  },
  statusBadge: {
    paddingHorizontal: scale(SPACING.sm),
    paddingVertical: verticalScale(SPACING.xs / 2),
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
  },
  statusText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontFamily: FONTS.family.medium,
  },
  headerMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: scale(SPACING.xs),
  },
  priorityBadge: {
    paddingHorizontal: scale(SPACING.sm),
    paddingVertical: verticalScale(SPACING.xs / 2),
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
  },
  priorityText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontFamily: FONTS.family.medium,
  },
  ticketDate: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontFamily: FONTS.family.regular,
  },
  detailCard: {
    borderRadius: BORDER_RADIUS.md,
    padding: wp('4%'),
    marginBottom: verticalScale(SPACING.sm),
    borderWidth: 1,
    ...SHADOWS.sm,
  },
  cardTitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontFamily: FONTS.family.bold,
    marginBottom: verticalScale(SPACING.sm),
  },
  descriptionText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontFamily: FONTS.family.regular,
    lineHeight: moderateScale(22),
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(SPACING.xs),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  infoLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontFamily: FONTS.family.medium,
    flex: 1,
  },
  infoValue: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontFamily: FONTS.family.regular,
    flex: 1,
    textAlign: 'right',
  },
  statusBadgeInline: {
    paddingHorizontal: scale(SPACING.xs),
    paddingVertical: verticalScale(SPACING.xs / 2),
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
  },
  statusTextInline: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontFamily: FONTS.family.medium,
  },
  priorityBadgeInline: {
    paddingHorizontal: scale(SPACING.xs),
    paddingVertical: verticalScale(SPACING.xs / 2),
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
  },
  priorityTextInline: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontFamily: FONTS.family.medium,
  },
  responseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.xs),
  },
  responseDate: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontFamily: FONTS.family.regular,
    marginBottom: verticalScale(SPACING.sm),
  },
  responseText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontFamily: FONTS.family.regular,
    lineHeight: moderateScale(22),
  },
  noResponseText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontFamily: FONTS.family.regular,
    fontStyle: 'italic',
  },
});

TicketDetailsScreen.displayName = 'TicketDetailsScreen';

export default TicketDetailsScreen;
