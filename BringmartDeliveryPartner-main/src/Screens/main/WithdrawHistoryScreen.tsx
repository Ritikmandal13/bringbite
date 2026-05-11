import React, { useState, useCallback, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
    ScrollView,
    RefreshControl,
    Image,
    Modal,
    Animated,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { useToast, CommonHeader, ContentLoader } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { useAppSelector } from '../../store/hooks';
import api from '../../Api/api';
import { Clock, CheckCircle, XCircle, AlertCircle } from 'react-native-feather';

type RootStackParamList = {
    Profile: undefined;
    WithdrawHistory: undefined;
};

type WithdrawHistoryNavigationProp = NativeStackNavigationProp<RootStackParamList, 'WithdrawHistory'>;

interface WithdrawHistoryItem {
    id: number;
    type: string;
    name: string;
    balance: number;
    amount: number;
    message: string;
    status: number;
    remark: string | null;
    receipt_image: string | null;
    receipt_image_url: string | null;
    device_type: string;
    created_at: string;
}

const WithdrawHistoryScreen: React.FC = React.memo(() => {
    const navigation = useNavigationWithLoading();
    const { showToast } = useToast();
    const { theme, isDark } = useTheme();
    const { user, token } = useAppSelector((state: any) => state.auth);

    const [refreshing, setRefreshing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [withdrawHistory, setWithdrawHistory] = useState<WithdrawHistoryItem[]>([]);
    const [allWithdrawHistory, setAllWithdrawHistory] = useState<WithdrawHistoryItem[]>([]);
    const [selectedFilter, setSelectedFilter] = useState('all');
    const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());
    const [showReceiptModal, setShowReceiptModal] = useState(false);
    const [selectedReceiptUrl, setSelectedReceiptUrl] = useState<string | null>(null);
    const [modalAnimation] = useState(new Animated.Value(0));

    // Filter options
    const filterOptions = [
        { id: 'all', label: 'All' },
        { id: 'today', label: 'Today' },
        { id: 'yesterday', label: 'Yesterday' },
        { id: 'this_week', label: 'This Week' },
        { id: 'this_month', label: 'This Month' },
        { id: 'last_month', label: 'Last Month' },
        { id: 'this_year', label: 'This Year' },
        { id: 'last_year', label: 'Last Year' },
    ];

    // Fetch withdraw history
    const fetchWithdrawHistory = useCallback(async () => {
        if (!token) {
            setIsLoading(false);
            return;
        }

        try {
            setIsLoading(true);
            const response = await api.deliveryAPI.getTotalBalance(token);            

            if (response.status === 1 || response.success) {
                // Extract withdrawal history from response
                const history = response.data?.withdraw_requests || [];
                setAllWithdrawHistory(history);
                setWithdrawHistory(history); // Initially show all
            } else {
                showToast('Failed to fetch withdraw history', 'error');
            }
        } catch (error) {
            console.error('Error fetching withdraw history:', error);
            showToast('Error loading withdraw history', 'error');
        } finally {
            setIsLoading(false);
        }
    }, [token, showToast]);

    useEffect(() => {
        fetchWithdrawHistory();
    }, [fetchWithdrawHistory]);

    const handleBack = useCallback(() => {
        navigation.goBack();
    }, [navigation]);

    const toggleExpandItem = useCallback((itemId: number) => {
        setExpandedItems(prev => {
            const newSet = new Set(prev);
            if (newSet.has(itemId)) {
                newSet.delete(itemId);
            } else {
                newSet.add(itemId);
            }
            return newSet;
        });
    }, []);

    const handleOpenReceipt = useCallback((receiptUrl: string) => {
        setSelectedReceiptUrl(receiptUrl);
        setShowReceiptModal(true);
        Animated.timing(modalAnimation, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
        }).start();
    }, [modalAnimation]);

    const handleCloseReceipt = useCallback(() => {
        Animated.timing(modalAnimation, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
        }).start(() => {
            setShowReceiptModal(false);
            setSelectedReceiptUrl(null);
        });
    }, [modalAnimation]);

    // Filter history by date range
    const filterHistory = useCallback((filterId: string) => {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        let filtered = allWithdrawHistory;

        switch (filterId) {
            case 'all':
                filtered = allWithdrawHistory;
                break;
            case 'today':
                filtered = allWithdrawHistory.filter(item => {
                    const itemDate = new Date(item.created_at);
                    return itemDate >= today;
                });
                break;
            case 'yesterday':
                const yesterday = new Date(today);
                yesterday.setDate(yesterday.getDate() - 1);
                filtered = allWithdrawHistory.filter(item => {
                    const itemDate = new Date(item.created_at);
                    return itemDate >= yesterday && itemDate < today;
                });
                break;
            case 'this_week':
                const weekStart = new Date(today);
                weekStart.setDate(weekStart.getDate() - weekStart.getDay());
                filtered = allWithdrawHistory.filter(item => {
                    const itemDate = new Date(item.created_at);
                    return itemDate >= weekStart;
                });
                break;
            case 'this_month':
                const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
                filtered = allWithdrawHistory.filter(item => {
                    const itemDate = new Date(item.created_at);
                    return itemDate >= monthStart;
                });
                break;
            case 'last_month':
                const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 1);
                filtered = allWithdrawHistory.filter(item => {
                    const itemDate = new Date(item.created_at);
                    return itemDate >= lastMonthStart && itemDate < lastMonthEnd;
                });
                break;
            case 'this_year':
                const yearStart = new Date(now.getFullYear(), 0, 1);
                filtered = allWithdrawHistory.filter(item => {
                    const itemDate = new Date(item.created_at);
                    return itemDate >= yearStart;
                });
                break;
            case 'last_year':
                const lastYearStart = new Date(now.getFullYear() - 1, 0, 1);
                const lastYearEnd = new Date(now.getFullYear(), 0, 1);
                filtered = allWithdrawHistory.filter(item => {
                    const itemDate = new Date(item.created_at);
                    return itemDate >= lastYearStart && itemDate < lastYearEnd;
                });
                break;
        }

        setWithdrawHistory(filtered);
        setSelectedFilter(filterId);
    }, [allWithdrawHistory]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchWithdrawHistory();
        // Reapply current filter after refresh
        if (selectedFilter !== 'all') {
            filterHistory(selectedFilter);
        }
        setRefreshing(false);
    }, [fetchWithdrawHistory, selectedFilter, filterHistory]);

    const getStatusColor = (status: number) => {
        // 0 = Pending, 1 = Approved/Completed, 2 = Rejected (if needed)
        switch (status) {
            case 1:
                return COLORS.green;
            case 0:
                return COLORS.primary;
            case 2:
                return COLORS.red500;
            default:
                return COLORS.gray500;
        }
    };

    const getStatusIcon = (status: number) => {
        // 0 = Pending, 1 = Approved/Completed, 2 = Rejected (if needed)
        switch (status) {
            case 1:
                return <CheckCircle width={moderateScale(20)} height={moderateScale(20)} stroke={COLORS.green} strokeWidth={2} />;
            case 0:
                return <Clock width={moderateScale(20)} height={moderateScale(20)} stroke={COLORS.primary} strokeWidth={2} />;
            case 2:
                return <XCircle width={moderateScale(20)} height={moderateScale(20)} stroke={COLORS.red500} strokeWidth={2} />;
            default:
                return <AlertCircle width={moderateScale(20)} height={moderateScale(20)} stroke={COLORS.gray500} strokeWidth={2} />;
        }
    };

    const getStatusText = (status: number) => {
        // 0 = Pending, 1 = Approved/Completed, 2 = Rejected (if needed)
        switch (status) {
            case 1:
                return 'Approved';
            case 0:
                return 'Pending';
            case 2:
                return 'Rejected';
            default:
                return 'Unknown';
        }
    };

    const formatDate = (dateString: string) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            });
        } catch (error) {
            return dateString;
        }
    };

    const formatTime = (dateString: string) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
            });
        } catch (error) {
            return '';
        }
    };

    const renderHistoryItem = (item: WithdrawHistoryItem) => {
        const statusColor = getStatusColor(item.status);
        const isExpanded = expandedItems.has(item.id);

        return (
            <View key={item.id} style={[styles.historyCard, { backgroundColor: theme.colors.surface }]}>
                {/* Main Item - Profile Menu Style */}
                <TouchableOpacity
                    style={styles.historyItem}
                    onPress={() => toggleExpandItem(item.id)}
                    activeOpacity={0.7}
                >
                    <View style={[styles.iconContainer, { backgroundColor: statusColor + '20' }]}>
                        {getStatusIcon(item.status)}
                    </View>

                    <View style={styles.historyContent}>
                        <View style={styles.historyTopRow}>
                            <Text style={[styles.historyAmount, { color: theme.colors.onSurface }]}>
                                ₹{item.amount.toFixed(2)}
                            </Text>
                            <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
                                <Text style={[styles.statusText, { color: statusColor }]}>
                                    {getStatusText(item.status)}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.historyBottomRow}>
                            <Text style={[styles.historyDate, { color: theme.colors.onSurfaceVariant }]}>
                                {formatDate(item.created_at)}
                            </Text>
                            <Text style={[styles.historyTime, { color: theme.colors.onSurfaceVariant }]}>
                                {formatTime(item.created_at)}
                            </Text>
                        </View>
                    </View>

                    <Ionicons
                        name={isExpanded ? "chevron-up" : "chevron-down"}
                        size={moderateScale(20)}
                        color={COLORS.gray400}
                    />
                </TouchableOpacity>

                {/* Expanded Details */}
                {isExpanded && (
                    <View style={styles.expandedContent}>
                        <View style={[styles.divider, { backgroundColor: theme.colors.outline }]} />

                        {/* Details Grid */}
                        <View style={styles.detailsGrid}>
                            <View style={styles.detailRow}>
                                <Text style={[styles.detailLabel, { color: theme.colors.onSurfaceVariant }]}>Request ID</Text>
                                <Text style={[styles.detailValue, { color: theme.colors.onSurface }]}>#{item.id}</Text>
                            </View>
                        </View>

                        {item.message && (
                            <View style={[styles.messageContainer, { backgroundColor: theme.colors.background }]}>
                                <Text style={[styles.messageLabel, { color: theme.colors.onSurfaceVariant }]}>Note:</Text>
                                <Text style={[styles.messageText, { color: theme.colors.onSurface }]}>{item.message}</Text>
                            </View>
                        )}

                        {item.remark && (
                            <View style={[styles.remarkContainer, { backgroundColor: statusColor + '10', borderLeftColor: statusColor }]}>
                                <Text style={[styles.remarkLabel, { color: statusColor }]}>Admin Remark:</Text>
                                <Text style={[styles.remarkText, { color: theme.colors.onSurface }]}>{item.remark}</Text>
                            </View>
                        )}

                        {/* Receipt Image - Only show for approved (status 1) */}
                        {item.status === 1 && item.receipt_image_url && (
                            <View style={styles.receiptContainer}>
                                <View style={styles.receiptHeader}>
                                    <Text style={[styles.receiptLabel, { color: theme.colors.onSurfaceVariant }]}>Payment Receipt:</Text>
                                    <TouchableOpacity
                                        style={[styles.viewReceiptIcon, { backgroundColor: COLORS.green }]}
                                        onPress={() => handleOpenReceipt(item.receipt_image_url!)}
                                        activeOpacity={0.8}
                                    >
                                        <Ionicons name="eye-outline" size={moderateScale(18)} color={COLORS.white} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}
                    </View>
                )}
            </View>
        );
    };

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: isDark ? theme.colors.background : COLORS.white }]} edges={['top', 'bottom']}>
            <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

            {/* Header */}
            <CommonHeader
                title="Withdraw History"
                onBackPress={handleBack}
            />

            {/* Filter Tabs */}
            <View style={[styles.filterContainer, { backgroundColor: theme.colors.surface }]}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterScrollContent}
                >
                    {filterOptions.map((filter) => {
                        const isSelected = selectedFilter === filter.id;
                        return (
                            <TouchableOpacity
                                key={filter.id}
                                style={[
                                    styles.filterTab,
                                    {
                                        backgroundColor: theme.colors.background,
                                        borderColor: theme.colors.outline,
                                    },
                                    isSelected && {
                                        backgroundColor: COLORS.primary,
                                        borderColor: COLORS.primary,
                                    },
                                ]}
                                onPress={() => filterHistory(filter.id)}
                                activeOpacity={0.7}
                            >
                                <Text
                                    style={[
                                        styles.filterTabText,
                                        { color: theme.colors.onSurface },
                                        isSelected && {
                                            color: COLORS.white,
                                            fontWeight: FONTS.weight.bold,
                                        },
                                    ]}
                                >
                                    {filter.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={COLORS.primary}
                        colors={[COLORS.primary]}
                    />
                }
            >
                {/* Loading State */}
                {isLoading && !refreshing && (
                    <ContentLoader type="list" count={5} />
                )}

                {/* Empty State */}
                {!isLoading && withdrawHistory.length === 0 && (
                    <View style={styles.emptyState}>
                        <View style={[styles.emptyIconContainer, { backgroundColor: theme.colors.surfaceVariant }]}>
                            <Ionicons name="receipt-outline" size={moderateScale(60)} color={theme.colors.onSurfaceVariant} />
                        </View>
                        <Text style={[styles.emptyTitle, { color: theme.colors.onSurface }]}>
                            {selectedFilter === 'all' ? 'No Withdrawal History' : 'No Withdrawals Found'}
                        </Text>
                        <Text style={[styles.emptySubtitle, { color: theme.colors.onSurfaceVariant }]}>
                            {selectedFilter === 'all'
                                ? "You haven't made any withdrawal requests yet"
                                : `No withdrawal requests found for ${filterOptions.find(f => f.id === selectedFilter)?.label.toLowerCase()}`
                            }
                        </Text>
                    </View>
                )}

                {/* History List */}
                {!isLoading && withdrawHistory.length > 0 && (
                    <View style={styles.historyList}>
                        <View style={styles.historyHeader}>
                            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
                                Transaction History
                            </Text>
                            <Text style={[styles.resultCount, { color: theme.colors.onSurfaceVariant }]}>
                                {withdrawHistory.length} {withdrawHistory.length === 1 ? 'Request' : 'Requests'}
                            </Text>
                        </View>

                        {withdrawHistory.map((item) => renderHistoryItem(item))}
                    </View>
                )}
            </ScrollView>

            {/* Receipt Image Modal */}
            <Modal
                visible={showReceiptModal}
                transparent={true}
                animationType="none"
                onRequestClose={handleCloseReceipt}
                statusBarTranslucent
            >
                <Animated.View
                    style={[
                        styles.modalOverlay,
                        {
                            opacity: modalAnimation,
                        }
                    ]}
                >
                    <TouchableOpacity
                        style={styles.modalBackdrop}
                        activeOpacity={1}
                        onPress={handleCloseReceipt}
                    >
                        <Animated.View
                            style={[
                                styles.modalContent,
                                {
                                    opacity: modalAnimation,
                                    transform: [
                                        {
                                            scale: modalAnimation.interpolate({
                                                inputRange: [0, 1],
                                                outputRange: [0.9, 1],
                                            }),
                                        },
                                        {
                                            translateY: modalAnimation.interpolate({
                                                inputRange: [0, 1],
                                                outputRange: [30, 0],
                                            }),
                                        },
                                    ],
                                },
                            ]}
                        >
                            <TouchableOpacity
                                activeOpacity={1}
                                style={styles.imageContainer}
                            >
                                {/* Close Button */}
                                <TouchableOpacity
                                    style={styles.closeButton}
                                    onPress={handleCloseReceipt}
                                    activeOpacity={0.8}
                                >
                                    <View style={styles.closeButtonCircle}>
                                        <Ionicons name="close" size={moderateScale(24)} color={COLORS.white} />
                                    </View>
                                </TouchableOpacity>

                                {/* Receipt Image */}
                                {selectedReceiptUrl && (
                                    <View style={styles.receiptModalImageWrapper}>
                                        <Image
                                            source={{ uri: selectedReceiptUrl }}
                                            style={styles.receiptModalImage}
                                            resizeMode="contain"
                                        />
                                    </View>
                                )}
                            </TouchableOpacity>
                        </Animated.View>
                    </TouchableOpacity>
                </Animated.View>
            </Modal>
        </SafeAreaView>
    );
});

WithdrawHistoryScreen.displayName = 'WithdrawHistoryScreen';

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
    },
    filterContainer: {
        paddingVertical: verticalScale(SPACING.sm),
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray200,
    },
    filterScrollContent: {
        paddingHorizontal: wp('4%'),
        gap: scale(SPACING.sm),
    },
    filterTab: {
        paddingHorizontal: moderateScale(SPACING.lg),
        paddingVertical: verticalScale(SPACING.sm),
        borderRadius: moderateScale(BORDER_RADIUS.full),
        borderWidth: 1,
        marginRight: scale(SPACING.xs),
    },
    filterTabText: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        fontWeight: FONTS.weight.medium,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: verticalScale(SPACING.xl),
    },
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: wp('5%'),
        paddingTop: verticalScale(100),
    },
    emptyIconContainer: {
        width: moderateScale(120),
        height: moderateScale(120),
        borderRadius: moderateScale(60),
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: verticalScale(SPACING.lg),
    },
    emptyTitle: {
        fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
        fontWeight: FONTS.weight.bold,
        marginBottom: verticalScale(SPACING.sm),
        textAlign: 'center',
    },
    emptySubtitle: {
        fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
        textAlign: 'center',
        lineHeight: moderateScale(22),
    },
    historyList: {
        paddingHorizontal: wp('4%'),
        paddingTop: verticalScale(SPACING.sm),
    },
    historyHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: verticalScale(SPACING.md),
        paddingHorizontal: scale(SPACING.xs),
    },
    sectionTitle: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        fontWeight: FONTS.weight.bold,
    },
    resultCount: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        fontWeight: FONTS.weight.semibold,
    },
    historyCard: {
        borderRadius: moderateScale(BORDER_RADIUS.md),
        marginBottom: verticalScale(SPACING.sm),
        ...SHADOWS.sm,
        overflow: 'hidden',
    },
    historyItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: moderateScale(SPACING.md),
        paddingVertical: verticalScale(SPACING.md),
    },
    iconContainer: {
        width: moderateScale(40),
        height: moderateScale(40),
        borderRadius: moderateScale(20),
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: scale(SPACING.sm),
    },
    historyContent: {
        flex: 1,
        marginRight: scale(SPACING.sm),
    },
    historyTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: verticalScale(4),
    },
    historyAmount: {
        fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
        fontWeight: FONTS.weight.bold,
    },
    statusBadge: {
        paddingHorizontal: moderateScale(SPACING.sm),
        paddingVertical: verticalScale(2),
        borderRadius: moderateScale(BORDER_RADIUS.sm),
    },
    statusText: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        fontWeight: FONTS.weight.bold,
    },
    historyBottomRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: scale(SPACING.sm),
    },
    historyDate: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        fontWeight: FONTS.weight.medium,
    },
    historyTime: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        fontWeight: FONTS.weight.normal,
    },
    expandedContent: {
        paddingHorizontal: moderateScale(SPACING.md),
        paddingBottom: verticalScale(SPACING.md),
    },
    divider: {
        height: 1,
        marginBottom: verticalScale(SPACING.md),
    },
    detailsGrid: {
        gap: verticalScale(SPACING.sm),
        marginBottom: verticalScale(SPACING.sm),
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    detailLabel: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        fontWeight: FONTS.weight.medium,
    },
    detailValue: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        fontWeight: FONTS.weight.semibold,
    },
    messageContainer: {
        marginBottom: verticalScale(SPACING.sm),
        padding: moderateScale(SPACING.sm),
        borderRadius: moderateScale(BORDER_RADIUS.md),
    },
    messageLabel: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        fontWeight: FONTS.weight.semibold,
        marginBottom: verticalScale(4),
    },
    messageText: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        lineHeight: moderateScale(18),
    },
    remarkContainer: {
        padding: moderateScale(SPACING.sm),
        borderRadius: moderateScale(BORDER_RADIUS.md),
        borderLeftWidth: moderateScale(3),
        marginBottom: verticalScale(SPACING.sm),
    },
    remarkLabel: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        fontWeight: FONTS.weight.bold,
        marginBottom: verticalScale(4),
    },
    remarkText: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        lineHeight: moderateScale(18),
        fontWeight: FONTS.weight.medium,
    },
    receiptContainer: {
        marginTop: verticalScale(SPACING.xs),
    },
    receiptHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    receiptLabel: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        fontWeight: FONTS.weight.semibold,
    },
    viewReceiptIcon: {
        width: moderateScale(32),
        height: moderateScale(32),
        borderRadius: moderateScale(16),
        justifyContent: 'center',
        alignItems: 'center',
        ...SHADOWS.sm,
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    modalBackdrop: {
        flex: 1,
        width: '100%',
        backgroundColor: 'rgba(0, 0, 0, 0.92)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 0,
    },
    modalContent: {
        width: '100%',
        height: '100%',
        backgroundColor: 'transparent',
        justifyContent: 'center',
        alignItems: 'center',
    },
    imageContainer: {
        position: 'relative',
        width: '100%',
        alignItems: 'center',
    },
    closeButton: {
        position: 'absolute',
        top: 0,
        right: moderateScale(SPACING.lg),
        zIndex: 10,
    },
    closeButtonCircle: {
        justifyContent: 'center',
        alignItems: 'center',
        ...SHADOWS.lg,
    },

    receiptModalImageWrapper: {
        width: wp('90%'),
        height: hp('65%'),
        borderRadius: moderateScale(BORDER_RADIUS.lg),
        overflow: 'hidden',

        ...SHADOWS.md,
    },
    receiptModalImage: {
        width: '100%',
        height: '100%',
    },
});

export default WithdrawHistoryScreen;

