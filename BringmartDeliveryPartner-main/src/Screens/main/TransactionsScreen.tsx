import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigationWithLoading } from '../../Hooks';
import { COLORS, TYPOGRAPHY, SPACING, FONTS } from '../../Constants/constants';
import { useTheme } from '../../Contexts/ThemeContext';
import { useToast, CommonHeader } from '../../Components';
import { useAppSelector } from '../../store/hooks';
import api from '../../Api/api';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

interface TransactionResponseMeta {
  limit: number;
  offset: number;
  total: number;
}

interface TransactionItem {
  id: number;
  transaction_date: string | null;
  transaction_type: string;
  transaction_category: string | null;
  amount: number;
  balance_before: number;
  balance_after: number;
  reference_type: string | null;
  reference_id: string | null;
  status: string;
  message: string;
  metadata: any[];
}

const PAGE_SIZE = 10;

const TransactionsScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const { top, bottom } = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const { showToast } = useToast();
  const { token } = useAppSelector((state: any) => state.auth);

  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [meta, setMeta] = useState<TransactionResponseMeta | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  
  // Refs to prevent multiple simultaneous API calls
  const isFetchingRef = useRef(false);
  const lastFetchOffsetRef = useRef<number | null>(null);
  const loadMoreTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const getTransactionColor = useCallback((transaction: TransactionItem) => {
    const amountValue = Number(transaction?.amount || 0);
    if (amountValue > 0) {
      return COLORS.green;
    }
    if (amountValue < 0) {
      return COLORS.red500;
    }
    return COLORS.gray500;
  }, []);

  const getTransactionIcon = useCallback((transaction: TransactionItem) => {
    const message = (transaction?.message || '').toLowerCase();
    const type = (transaction?.transaction_type || '').toLowerCase();

    if (message.includes('bonus')) {
      return 'gift-outline';
    }

    if (message.includes('penalty')) {
      return 'warning-outline';
    }

    if (type === 'credit') {
      return 'arrow-down-circle';
    }

    if (type === 'debit') {
      return 'arrow-up-circle';
    }

    if (message.includes('cash') || message.includes('payment')) {
      return 'cash-outline';
    }

    return 'cash-outline';
  }, []);

  const formatTransactionAmount = useCallback((amount: number) => {
    const value = Number(amount);

    if (Number.isNaN(value)) {
      return '₹0';
    }

    const sign = value > 0 ? '+' : value < 0 ? '-' : '';
    return `${sign}₹${Math.abs(value).toLocaleString()}`;
  }, []);

  const formatTransactionDate = useCallback((dateString?: string | null) => {
    if (!dateString) {
      return '';
    }

    const parsedDate = new Date(dateString);
    if (Number.isNaN(parsedDate.getTime())) {
      return '';
    }

    return parsedDate.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }, []);

  const formatTransactionMessage = useCallback((transaction: TransactionItem) => {
    const rawMessage =
      transaction?.message ||
      transaction?.transaction_category ||
      transaction?.transaction_type ||
      'Transaction';

    return rawMessage.replace(/\s*-\s*/g, '\n').trim();
  }, []);

  const fetchTransactions = useCallback(
    async (nextOffset = 0, isRefresh = false) => {
      if (!token) {
        return;
      }

      // Prevent multiple simultaneous calls
      if (isFetchingRef.current && !isRefresh) {     
        return;
      }

      // Check if we're fetching the same offset (for pagination)
      if (!isRefresh && lastFetchOffsetRef.current === nextOffset) {        
        return;
      }

      if (!isRefresh) {
        if (isLoading) {
          return;
        }
        if (nextOffset !== 0 && !hasMore) {
          return;
        }
      }

      isFetchingRef.current = true;
      lastFetchOffsetRef.current = nextOffset;

      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      try {
        const response = await api.deliveryAPI.getTransactions(token, {
          limit: String(PAGE_SIZE),
          offset: nextOffset,
        });

        if (response.status === 1 && response.data) {
          const fetchedTransactions: TransactionItem[] = Array.isArray(response.data.transactions)
            ? response.data.transactions
            : [];
          const metaInfo: TransactionResponseMeta | null = response.data.meta || null;

          setMeta(metaInfo);

          setTransactions((prev) =>
            nextOffset === 0 ? fetchedTransactions : [...prev, ...fetchedTransactions],
          );

          const newOffset = nextOffset + fetchedTransactions.length;
          setOffset(newOffset);

          if (metaInfo && typeof metaInfo.total === 'number') {
            setHasMore(newOffset < metaInfo.total);
          } else {
            setHasMore(fetchedTransactions.length === PAGE_SIZE);
          }
        } else {
          if (nextOffset === 0) {
            setTransactions([]);
            setMeta(null);
          }
          setHasMore(false);
        }
      } catch (error: any) {
        console.error('Error fetching transactions:', error);
        // Don't show error for 429 (rate limit) - it's expected
        if (error?.message && !error.message.includes('429')) {
          showToast('Failed to load transactions', 'error');
        }
        if (nextOffset === 0) {
          setTransactions([]);
          setMeta(null);
        }
        // Reset hasMore on error to prevent infinite retries
        if (nextOffset > 0) {
          setHasMore(false);
        }
      } finally {
        isFetchingRef.current = false;
        if (isRefresh) {
          setIsRefreshing(false);
        } else {
          setIsLoading(false);
        }
      }
    },
    [token, showToast, isLoading, hasMore],
  );

  useEffect(() => {
    // Only fetch on mount, not when fetchTransactions changes
    fetchTransactions(0, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const onRefresh = useCallback(() => {
    // Reset refs on refresh
    lastFetchOffsetRef.current = null;
    isFetchingRef.current = false;
    fetchTransactions(0, true);
  }, [fetchTransactions]);

  const handleLoadMore = useCallback(() => {
    // Prevent rapid calls with debounce
    if (loadMoreTimeoutRef.current) {
      clearTimeout(loadMoreTimeoutRef.current);
    }

    loadMoreTimeoutRef.current = setTimeout(() => {
      if (!isLoading && hasMore && !isFetchingRef.current) {
        fetchTransactions(offset, false);
      }
    }, 300); // 300ms debounce
  }, [fetchTransactions, offset, isLoading, hasMore]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (loadMoreTimeoutRef.current) {
        clearTimeout(loadMoreTimeoutRef.current);
      }
    };
  }, []);

  const keyExtractor = useCallback((item: TransactionItem, index: number) => {
    return item.id ? item.id.toString() : `transaction-${index}`;
  }, []);

  const listFooter = useMemo(() => {
    if (!isLoading || transactions.length === 0) {
      return null;
    }

    return (
      <View style={styles.listFooter}>
        <ActivityIndicator size="small" color={COLORS.primary} />
      </View>
    );
  }, [isLoading, transactions.length]);

  const emptyComponent = useMemo(() => {
    if (isLoading) {
      return (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={[styles.emptyText, { color: isDark ? COLORS.white : COLORS.gray500 }]}>
            Loading transactions...
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyState}>
        <Image
          source={require('../../../assets/images/empty/transaction.webp')}
          style={styles.emptyImage}
        />
        <Text style={[styles.emptyText, { color: isDark ? COLORS.white : COLORS.gray500 }]}>
          No transactions found
        </Text>
      </View>
    );
  }, [isDark, isLoading]);

  const renderTransaction = useCallback(
    ({ item, index }: { item: TransactionItem; index: number }) => {
      const isLastItem = index === transactions.length - 1;
      const iconColor = getTransactionColor(item);

      return (
        <View
          style={[
            styles.transactionItem,
            { borderBottomColor: theme.colors.outlineVariant },
            isLastItem && styles.lastTransactionItem,
          ]}
        >
          <View style={styles.transactionLeft}>
            <View
              style={[
                styles.transactionIcon,
                { backgroundColor: `${iconColor}20` },
              ]}
            >
              <Ionicons name={getTransactionIcon(item)} size={moderateScale(20)} color={iconColor} />
            </View>
            <View style={styles.transactionDetails}>
              <Text style={[styles.transactionMessage, { color: theme.colors.onSurface }]}>
                {formatTransactionMessage(item)}
              </Text>
              <Text style={[styles.transactionDate, { color: theme.colors.onSurfaceVariant }]}>
                {formatTransactionDate(item.transaction_date)}
              </Text>
            </View>
          </View>
          <Text style={[styles.transactionAmount, { color: iconColor }]}>
            {formatTransactionAmount(item.amount)}
          </Text>
        </View>
      );
    },
    [
      getTransactionColor,
      getTransactionIcon,
      theme.colors.onSurface,
      theme.colors.onSurfaceVariant,
      theme.colors.outlineVariant,
      transactions.length,
      formatTransactionAmount,
      formatTransactionDate,
      formatTransactionMessage,
    ],
  );

  return (
    <View
      style={[
        styles.container,
        { paddingTop: top, paddingBottom: bottom, backgroundColor: isDark ? theme.colors.background : COLORS.white },
      ]}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.colors.background} />
      <CommonHeader title="Transactions" onBackPress={handleBackPress} />

      <FlatList
        data={transactions}
        keyExtractor={keyExtractor}
        renderItem={renderTransaction}
        contentContainerStyle={[
          styles.listContent,
          
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
        ListEmptyComponent={emptyComponent}
        ListFooterComponent={listFooter}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
});

TransactionsScreen.displayName = 'TransactionsScreen';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: wp('4%'),
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(SPACING.xs),
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: scale(SPACING.sm),
  },
  lastTransactionItem: {
    borderBottomWidth: 0,
  },
  transactionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.md),
  },
  transactionIcon: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(22),
    justifyContent: 'center',
    alignItems: 'center',
  },
  transactionDetails: {
    flex: 1,
    justifyContent: 'center',
    gap: verticalScale(2),
  },
  transactionMessage: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    lineHeight: moderateScale(TYPOGRAPHY.bodySmall.fontSize) * 1.4,
  },
  transactionDate: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
  },
  transactionAmount: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.bold,
    alignSelf: 'center',
  },
  listFooter: {
    paddingVertical: verticalScale(SPACING.md),
  },
  emptyState: {
    paddingVertical: verticalScale(SPACING.xl),
    alignItems: 'center',
    justifyContent: 'center',
    gap: verticalScale(SPACING.md),
  },
  emptyImage: {
    width: wp('80%'),
    height: hp('20%'),
    resizeMode: 'contain',
  },
  emptyText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    textAlign: 'center',
  },
});

export default TransactionsScreen;


