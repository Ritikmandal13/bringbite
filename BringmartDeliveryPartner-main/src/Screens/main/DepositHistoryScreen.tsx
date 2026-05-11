import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  RefreshControl,
  FlatList,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { useToast, Footer, ContentLoader } from '../../Components';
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
  Profile: undefined;
  Settings: undefined;
  EditPersonalInfo: undefined;
  Gigs: undefined;
  WithdrawRequest: undefined;
  WithdrawHistory: undefined;
  CashDeposit: undefined;
  DepositHistory: undefined;
};

type DepositHistoryNavigationProp = NativeStackNavigationProp<RootStackParamList, 'DepositHistory'>;

interface DepositHistoryItem {
  id: number;
  amount: number;
  status: 'success' | 'pending' | 'failed';
  message: string;
  date: string;
  created_at: string;
}

const DepositHistoryScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { user, token } = useAppSelector((state: any) => state.auth);

  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');
  const [depositHistory, setDepositHistory] = useState<DepositHistoryItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMoreData, setHasMoreData] = useState(true);
  const isRequestInProgress = useRef(false);

  // Fetch deposit history from API
  const fetchDepositHistory = useCallback(async (limit: number = 20, offset: number = 0, isRefresh: boolean = false) => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    // Prevent multiple simultaneous calls
    if (isRequestInProgress.current) {
      return;
    }

    isRequestInProgress.current = true;

    try {
      if (offset === 0) {
        setIsLoading(true);
      }

      const response = await api.deliveryAPI.getDepositHistory(token, limit, offset);

      if (response.status === 1 && response.data) {
        const transactions = response.data.transactions || [];

        if (isRefresh || offset === 0) {
          setDepositHistory(transactions);
        } else {
          setDepositHistory(prev => [...prev, ...transactions]);
        }

        setHasMoreData(response.data.has_more || false);
      } else {
        showToast('Failed to fetch deposit history', 'error');
      }
    } catch (error) {
      console.error('Error fetching deposit history:', error);
      showToast('Failed to fetch deposit history', 'error');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
      isRequestInProgress.current = false;
    }
  }, [token, showToast]);

  // Fetch data when component mounts
  useEffect(() => {
    if (token) {
      fetchDepositHistory(20, 0);
    }
  }, [token]); // Only depend on token, not fetchDepositHistory

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setCurrentPage(1);
    await fetchDepositHistory(20, 0, true);
  }, [fetchDepositHistory]);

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

  const handleBackPress = useCallback(() => {
    navigation.goBack();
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
      });
    } catch (error) {
      return dateString;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return COLORS.green;
      case 'pending':
        return COLORS.orange;
      case 'failed':
        return COLORS.red500;
      default:
        return COLORS.gray500;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return 'checkmark-circle';
      case 'pending':
        return 'time';
      case 'failed':
        return 'close-circle';
      default:
        return 'help-circle';
    }
  };


  const renderDepositItem = ({ item }: { item: DepositHistoryItem }) => (
    <View style={[styles.depositItem, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.depositHeader}>
        <View style={styles.depositLeft}>
          <View style={[styles.statusIcon, { backgroundColor: getStatusColor(item.status) + '20' }]}>
            <Ionicons
              name={getStatusIcon(item.status) as any}
              size={moderateScale(20)}
              color={getStatusColor(item.status)}
            />
          </View>
          <View style={styles.depositDetails}>
            <Text style={[styles.depositAmount, { color: theme.colors.onSurface }]}>
              ₹{item.amount}
            </Text>
            <Text style={[styles.depositDate, { color: theme.colors.onSurfaceVariant }]}>
              {item.date}
            </Text>
          </View>
        </View>
        <View style={styles.depositRight}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status.toUpperCase()}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={[styles.emptyIcon, { backgroundColor: COLORS.gray200 }]}>
        <Ionicons name="wallet-outline" size={moderateScale(48)} color={COLORS.gray500} />
      </View>
      <Text style={[styles.emptyTitle, { color: theme.colors.onSurface }]}>
        No Deposit History
      </Text>
      <Text style={[styles.emptyMessage, { color: theme.colors.onSurfaceVariant }]}>
        You haven't made any cash deposits yet. Start by depositing cash to continue working.
      </Text>
      <TouchableOpacity
        style={[styles.depositButton, { backgroundColor: COLORS.primary }]}
        onPress={() => navigation.navigate('CashDeposit')}
      >
        <Ionicons name="add" size={moderateScale(20)} color={COLORS.white} />
        <Text style={styles.depositButtonText}>Deposit Cash</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: top, paddingBottom: bottom, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

      {/* Custom Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
        <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
          <Ionicons name="arrow-back" size={moderateScale(20)} color={theme.colors.onSurface} />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: theme.colors.onSurface }]}>
          Deposit History
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      {/* Loading State */}
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ContentLoader type="profile" count={3} />
        </View>
      )}

      {/* Deposit History List */}
      {!isLoading && (
        <FlatList
          data={depositHistory}
          renderItem={renderDepositItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={[
            styles.listContainer,
            { paddingBottom: bottom + verticalScale(80) }
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
          }
          ListEmptyComponent={renderEmptyState}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}

      {/* Footer */}
      <Footer
        activeTab={activeTab}
        onTabPress={handleTabPress}
      />
    </View>
  );
});

DepositHistoryScreen.displayName = 'DepositHistoryScreen';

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
  loadingContainer: {
    flex: 1,
    paddingHorizontal: wp('4%'),
    paddingTop: verticalScale(SPACING.md),
  },
  listContainer: {
    paddingHorizontal: wp('4%'),
    paddingTop: verticalScale(SPACING.sm),
  },
  separator: {
    height: verticalScale(SPACING.sm),
  },
  depositItem: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: moderateScale(SPACING.md),
    ...SHADOWS.sm,
  },
  depositHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  depositLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statusIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(SPACING.sm),
  },
  depositDetails: {
    flex: 1,
  },
  depositAmount: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.bold,
    color: COLORS.gray900,
    marginBottom: verticalScale(SPACING.xs),
  },
  depositDate: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray500,
  },
  depositRight: {
    alignItems: 'flex-end',
  },
  statusText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp('8%'),
    paddingVertical: verticalScale(SPACING.xl),
  },
  emptyIcon: {
    width: moderateScale(100),
    height: moderateScale(100),
    borderRadius: moderateScale(50),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.md),
  },
  emptyTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
    fontWeight: FONTS.weight.bold,
    color: COLORS.gray900,
    marginBottom: verticalScale(SPACING.sm),
    textAlign: 'center',
  },
  emptyMessage: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray600,
    textAlign: 'center',
    lineHeight: moderateScale(20),
    marginBottom: verticalScale(SPACING.lg),
  },
  depositButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(SPACING.lg),
    paddingVertical: verticalScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.sm,
  },
  depositButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.white,
    marginLeft: scale(SPACING.sm),
  },
});

export default DepositHistoryScreen;
