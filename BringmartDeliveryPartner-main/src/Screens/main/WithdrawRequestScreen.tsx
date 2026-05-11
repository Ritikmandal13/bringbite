import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  RefreshControl,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Animated,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { useToast, CommonHeader } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { useAppSelector } from '../../store/hooks';
import api from '../../Api/api';
import FCMService from '../../Services/FCMService';
import { BlurView } from '@react-native-community/blur';

type RootStackParamList = {
  Profile: undefined;
  WithdrawRequest: undefined;
  WithdrawSuccess: {
    amount: string;
  };
};

type WithdrawRequestNavigationProp = NativeStackNavigationProp<RootStackParamList, 'WithdrawRequest'>;

interface PocketBalanceData {
  earnings: number;
  amountWithdrawn: number;
  cashCollected: number;
  deductions: number;
  pocketBalance: number;
  minBalanceRequired: number;
  withdrawableAmount: number;
  isWithdrawDisabled?: boolean;
  dateRange?: {
    start: string;
    end: string;
  };
}

const WithdrawRequestScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { user, token } = useAppSelector((state: any) => state.auth);
  const { bottom, top } = useSafeAreaInsets();

  const [pocketData, setPocketData] = useState<PocketBalanceData>({
    earnings: 0,
    amountWithdrawn: 0,
    cashCollected: 0,
    deductions: 0,
    pocketBalance: 0,
    minBalanceRequired: 300,
    withdrawableAmount: 0,
    isWithdrawDisabled: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawMessage, setWithdrawMessage] = useState('');
  const [selectedSuggestion, setSelectedSuggestion] = useState<string | null>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const modalSlideAnim = useState(new Animated.Value(0))[0];

  // Message suggestions
  const messageSuggestions = [
    'Personal expenses',
    'Medical emergency',
    'Family needs',
    'Bill payments',
    'Fuel expenses',
    'Vehicle maintenance',
  ];

  // Format date for display (e.g., "28 Dec")
  const formatDateDisplay = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const day = date.getDate();
      const month = date.toLocaleString('en-US', { month: 'short' });
      return `${day} ${month}`;
    } catch (error) {
      return dateString;
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return `₹ ${amount.toFixed(2)}`;
  };

  // Fetch pocket balance data
  const fetchPocketBalance = useCallback(async () => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const response = await api.deliveryAPI.getTotalBalance(token);

      if (response.status === 1 || response.success) {
        const data = response.data || response;
        
        // Map API response to our data structure
        setPocketData({
          earnings: data.earnings || data.earning || 0,
          amountWithdrawn: data.amount_withdrawn || data.withdrawn || 0,
          cashCollected: data.cash_collected || data.cash_in_hand || 0,
          deductions: data.deductions || 0,
          pocketBalance: data.balance || data.pocket_balance || 0,
          minBalanceRequired: data.min_balance_required || 300,
          withdrawableAmount: data.withdrawable_amount || data.balance || 0,
          isWithdrawDisabled: data.is_withdraw_disabled !== undefined ? data.is_withdraw_disabled : false,
          dateRange: data.date_range ? {
            start: data.date_range.start,
            end: data.date_range.end,
          } : undefined,
        });
      } else {
        showToast('Failed to fetch pocket balance', 'error');
      }
    } catch (error) {
      console.error('Error fetching pocket balance:', error);
      showToast('Error loading pocket balance', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [token, showToast]);

  useEffect(() => {
    fetchPocketBalance();
  }, [fetchPocketBalance]);

  // Keyboard listeners for modal
  useEffect(() => {
    if (!showWithdrawModal) return;

    const keyboardDidShowListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      }
    );
    const keyboardDidHideListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
      }
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, [showWithdrawModal]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchPocketBalance();
    setRefreshing(false);
  }, [fetchPocketBalance]);

  // Check if withdrawal is available
  const isWithdrawalAvailable = pocketData.withdrawableAmount > 0 && !pocketData.isWithdrawDisabled;

  const handleWithdrawClick = useCallback(() => {
    if (!isWithdrawalAvailable) {
      showToast('Withdrawal is currently not available', 'warning');
      return;
    }
    setWithdrawAmount('');
    setWithdrawMessage('');
    setShowWithdrawModal(true);
    Animated.spring(modalSlideAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start();
  }, [isWithdrawalAvailable, showToast, modalSlideAnim]);

  const handleCloseModal = useCallback(() => {
    Keyboard.dismiss();
    Animated.timing(modalSlideAnim, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setShowWithdrawModal(false);
      setWithdrawAmount('');
      setWithdrawMessage('');
      setSelectedSuggestion(null);
      setKeyboardHeight(0);
    });
  }, [modalSlideAnim]);

  const handleAmountChange = useCallback((text: string) => {
    const numericValue = text.replace(/[^0-9.]/g, '');
    const parts = numericValue.split('.');
    if (parts.length > 2) return;
    if (parts[1]?.length > 2) return;
    setWithdrawAmount(numericValue);
  }, []);

  const handleMessageSuggestion = useCallback((suggestion: string) => {
    if (selectedSuggestion === suggestion) {
      // Deselect if already selected
      setWithdrawMessage('');
      setSelectedSuggestion(null);
    } else {
      // Select new suggestion
      setWithdrawMessage(suggestion);
      setSelectedSuggestion(suggestion);
    }
  }, [selectedSuggestion]);

  const handleMessageChange = useCallback((text: string) => {
    setWithdrawMessage(text);
    // Clear suggestion if user types manually
    if (text !== selectedSuggestion) {
      setSelectedSuggestion(null);
    }
  }, [selectedSuggestion]);

  const handleSubmitWithdraw = useCallback(async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      showToast('Please enter a valid amount', 'warning');
      return;
    }

    const amount = parseFloat(withdrawAmount);
    if (amount > pocketData.withdrawableAmount) {
      showToast('Withdrawal amount exceeds available balance', 'error');
      return;
    }

    if (amount < 100) {
      showToast('Minimum withdrawal amount is ₹100', 'warning');
      return;
    }

    if (!user?.delivery_boy_id) {
      showToast('User information not found', 'error');
      return;
    }

    try {
      setIsSubmitting(true);

      // Call withdrawal request API
      const response = await api.deliveryAPI.withdrawalRequest(
        token,
        null,
        'delivery_boy',
        user.delivery_boy_id.toString(),
        amount.toString(),
        withdrawMessage || ''
      );
      
      if (response.status === 1 || response.success) {
        // Show success toast
        showToast('Withdrawal request submitted successfully', 'success');

        // Show local notification
        await FCMService.showLocalNotification(
          'Withdrawal Request Submitted',
          `Your withdrawal request of ${formatCurrency(amount)} has been submitted successfully.`,
          {
            type: 'withdrawal',
            amount: amount.toFixed(2),
            status: 'pending',
          }
        );

        // Close modal
        handleCloseModal();

        // Refresh pocket balance data
        await fetchPocketBalance();

        // Navigate to success screen
        navigation.navigate('WithdrawSuccess', {
          amount: amount.toFixed(2)
        });
      } else {
        const errorMessage = response.message || 'Failed to submit withdraw request';
        showToast(errorMessage, 'error');
      }
    } catch (error: any) {
      console.error('Error submitting withdraw request:', error);
      const errorMessage = error?.message || 'Failed to submit withdraw request. Please try again.';
      showToast(errorMessage, 'error');
    } finally {
      setIsSubmitting(false);
    }
  }, [withdrawAmount, withdrawMessage, pocketData.withdrawableAmount, user, token, showToast, navigation, handleCloseModal, fetchPocketBalance]);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // Get date range display string
  const getDateRangeDisplay = () => {
    if (pocketData.dateRange) {
      return `${formatDateDisplay(pocketData.dateRange.start)} - ${formatDateDisplay(pocketData.dateRange.end)}`;
    }
    // Default to current week (Monday to Sunday)
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(today);
    monday.setDate(today.getDate() + diffToMonday);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    return `${formatDateDisplay(monday.toISOString())} - ${formatDateDisplay(sunday.toISOString())}`;
  };

  const modalTranslateY = modalSlideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [hp('100%'), 0],
  });

  const modalOpacity = modalSlideAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0.7, 1],
  });

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: isDark ? theme.colors.background : COLORS.white }]} edges={['top', 'bottom']}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

      {/* Header */}
      <CommonHeader
        title="Pocket balance"
        onBackPress={handleBack}
      />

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
        {/* Status Banner - Always visible */}
        <View style={[
          styles.statusBanner,
          isWithdrawalAvailable ? styles.statusBannerAvailable : styles.statusBannerDisabled
        ]}>
          <Ionicons 
            name={isWithdrawalAvailable ? "checkmark-circle" : "warning-outline"} 
            size={moderateScale(18)} 
            color={COLORS.black} 
          />
          <Text style={styles.statusBannerText}>
            {isWithdrawalAvailable 
              ? `Withdrawal available - ${formatCurrency(pocketData.withdrawableAmount)}`
              : 'Withdraw currently disabled - Withdrawable amount is ₹0'
            }
          </Text>
        </View>

        {/* Withdraw Amount Section */}
        <View style={styles.withdrawSection}>
          <Text style={styles.withdrawLabel}>Withdraw amount</Text>
          <Text style={[styles.withdrawAmount, { color: theme.colors.onSurface }]}>
            {isLoading ? '...' : formatCurrency(pocketData.pocketBalance)}
          </Text>
          <TouchableOpacity
            style={[
              styles.withdrawButton,
              (!isWithdrawalAvailable || isSubmitting) && styles.withdrawButtonDisabled
            ]}
            onPress={handleWithdrawClick}
            disabled={!isWithdrawalAvailable || isSubmitting}
            activeOpacity={0.8}
          >
            <Text style={styles.withdrawButtonText}>
              Withdraw
            </Text>
          </TouchableOpacity>
        </View>

        {/* Separator */}
        <View style={styles.separator} />

        {/* Pocket Details Section */}
        <View style={styles.pocketDetailsSection}>
          <Text style={styles.pocketDetailsHeader}>
            POCKET DETAILS • {getDateRangeDisplay()}
          </Text>

          <View style={styles.pocketDetailsList}>
            {/* Earnings */}
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.colors.onSurfaceVariant }]}>Earnings</Text>
              <Text style={[styles.detailValue, { color: theme.colors.onSurface }]}>
                {isLoading ? '...' : formatCurrency(pocketData.earnings)}
              </Text>
            </View>

            {/* Amount withdrawn */}
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.colors.onSurfaceVariant }]}>Amount withdrawn</Text>
              <Text style={[styles.detailValue, { color: theme.colors.onSurface }]}>
                {isLoading ? '...' : formatCurrency(pocketData.amountWithdrawn)}
              </Text>
            </View>

            {/* Cash collected */}
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.colors.onSurfaceVariant }]}>Cash collected</Text>
              <Text style={[styles.detailValue, { color: theme.colors.onSurface }]}>
                {isLoading ? '...' : formatCurrency(pocketData.cashCollected)}
              </Text>
            </View>

            {/* Deductions */}
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.colors.onSurfaceVariant }]}>Deductions</Text>
              <Text style={[styles.detailValue, { color: theme.colors.onSurface }]}>
                {isLoading ? '...' : formatCurrency(pocketData.deductions)}
              </Text>
            </View>

            {/* Pocket balance */}
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.colors.onSurfaceVariant }]}>Pocket balance</Text>
              <Text style={[styles.detailValue, { color: theme.colors.onSurface }]}>
                {isLoading ? '...' : formatCurrency(pocketData.pocketBalance)}
              </Text>
            </View>

            {/* Min. balance required */}
            <View style={styles.minBalanceRow}>
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: theme.colors.onSurfaceVariant }]}>Min. balance required</Text>
                <Text style={[styles.detailValue, { color: theme.colors.onSurface }]}>
                  {isLoading ? '...' : formatCurrency(pocketData.minBalanceRequired)}
                </Text>
              </View>
              <Text style={styles.minBalanceNote}>
                Resets every Monday and increases with earnings
              </Text>
            </View>

            {/* Withdrawable amount */}
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.colors.onSurfaceVariant }]}>Withdrawable amount</Text>
              <Text style={[styles.detailValue, { color: theme.colors.onSurface }]}>
                {isLoading ? '...' : formatCurrency(pocketData.withdrawableAmount)}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Withdraw Modal */}
      <Modal
        visible={showWithdrawModal}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalContainer}>
          {/* Blur Background */}
          <BlurView
            style={StyleSheet.absoluteFillObject}
            blurType="dark"
            blurAmount={10}
            reducedTransparencyFallbackColor="rgba(0, 0, 0, 0.7)"
          />

          <TouchableWithoutFeedback onPress={handleCloseModal}>
            <View style={styles.modalBackdrop} />
          </TouchableWithoutFeedback>

          <Animated.View
            style={[
              styles.modalContentWrapper,
              {
                transform: [{ translateY: modalTranslateY }],
                paddingTop: top,
              },
            ]}
          >
            <View
              style={[
                styles.modalContent,
                {
                  paddingBottom: keyboardHeight > 0 ? keyboardHeight : 0,
                },
                { backgroundColor: theme.colors.surface }
              ]}
            >
              {/* Modal Header */}
              <View style={[styles.modalHeader, { borderBottomColor: theme.colors.outline }]}>
                <Text style={[styles.modalTitle, { color: theme.colors.onSurface }]}>Withdraw Request</Text>
                <TouchableOpacity onPress={handleCloseModal}>
                  <Ionicons name="close" size={moderateScale(24)} color={theme.colors.onSurface} />
                </TouchableOpacity>
              </View>

              {/* Modal Body */}
              <ScrollView
                style={styles.modalBody}
                contentContainerStyle={styles.modalBodyContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {/* Amount Input */}
                <View style={styles.inputSection}>
                  <Text style={[styles.inputLabel, { color: theme.colors.onSurface }]}>Amount</Text>
                  <View style={[styles.amountInputContainer, { 
                   
                    borderColor: theme.colors.outline 
                  }]}>
                    <Text style={[styles.currencySymbol, { color: theme.colors.onSurface }]}>₹</Text>
                    <TextInput
                      style={[styles.amountInput, { color: theme.colors.onSurface }]}
                      placeholder="0.00"
                      placeholderTextColor={theme.colors.onSurfaceVariant}
                      value={withdrawAmount}
                      onChangeText={handleAmountChange}
                      keyboardType="decimal-pad"
                      maxLength={10}
                    />
                  </View>
                  <Text style={[styles.inputHint, { color: theme.colors.onSurfaceVariant }]}>
                    Available: {formatCurrency(pocketData.withdrawableAmount)}
                  </Text>
                </View>

                {/* Message Input */}
                <View style={styles.inputSection}>
                  <Text style={[styles.inputLabel, { color: theme.colors.onSurface }]}>Message (Optional)</Text>

                  {/* Message Suggestions */}
                  <View style={styles.suggestionsContainer}>
                    <Text style={[styles.suggestionsLabel, { color: theme.colors.onSurfaceVariant }]}>Quick Suggestions</Text>
                    <View style={styles.suggestionsGrid}>
                      {messageSuggestions.map((suggestion, index) => {
                        const isSelected = selectedSuggestion === suggestion;

                        return (
                          <TouchableOpacity
                            key={index}
                            style={[
                              styles.suggestionChip,
                              {
                               
                                borderColor: theme.colors.outline,
                              },
                              isSelected && {
                                backgroundColor: COLORS.primary,
                                borderColor: COLORS.primary,
                              },
                            ]}
                            onPress={() => handleMessageSuggestion(suggestion)}
                            activeOpacity={0.7}
                          >
                            <Text
                              style={[
                                styles.suggestionText,
                                { color: theme.colors.onSurface },
                                isSelected && { color: COLORS.white, fontWeight: FONTS.weight.semibold },
                              ]}
                            >
                              {suggestion}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  <TextInput
                    style={[styles.messageInput, { 
                     
                      borderColor: theme.colors.outline,
                      color: theme.colors.onSurface
                    }]}
                    placeholder="Or type your own reason..."
                    placeholderTextColor={theme.colors.onSurfaceVariant}
                    value={withdrawMessage}
                    onChangeText={handleMessageChange}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    maxLength={200}
                  />
                  <Text style={[styles.characterCount, { color: theme.colors.onSurfaceVariant }]}>
                    {withdrawMessage.length}/200 characters
                  </Text>
                </View>

                {/* Submit Button */}
                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    { backgroundColor: COLORS.primary },
                    (!withdrawAmount || parseFloat(withdrawAmount) <= 0 || isSubmitting) && styles.submitButtonDisabled
                  ]}
                  onPress={handleSubmitWithdraw}
                  disabled={!withdrawAmount || parseFloat(withdrawAmount) <= 0 || isSubmitting}
                  activeOpacity={0.8}
                >
                  <Text style={styles.submitButtonText}>
                    {isSubmitting ? 'Submitting...' : 'Submit Request'}
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
});

WithdrawRequestScreen.displayName = 'WithdrawRequestScreen';

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: verticalScale(SPACING.xl),
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp('4%'),
    paddingVertical: verticalScale(SPACING.sm),
  },
  statusBannerAvailable: {
    backgroundColor: COLORS.green + '20',
  },
  statusBannerDisabled: {
    backgroundColor: COLORS.yellow,
  },
  statusBannerText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.black,
    marginLeft: scale(SPACING.xs),
    flex: 1,
  },
  withdrawSection: {
    paddingHorizontal: wp('4%'),
    marginTop: verticalScale(SPACING.md),
    marginBottom: verticalScale(SPACING.xl),
  },
  withdrawLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.normal,
    color: COLORS.gray500,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  withdrawAmount: {
    fontSize: moderateScale(36),
    fontWeight: FONTS.weight.bold,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.lg),
  },
  withdrawButton: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: verticalScale(SPACING.md),
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  withdrawButtonDisabled: {
    backgroundColor: COLORS.gray400,
    opacity: 0.6,
  },
  withdrawButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.white,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.gray200,
    marginVertical: verticalScale(SPACING.lg),
  },
  pocketDetailsSection: {
    paddingHorizontal: wp('4%'),
  },
  pocketDetailsHeader: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray500,
    marginBottom: verticalScale(SPACING.md),
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  pocketDetailsList: {
    gap: verticalScale(SPACING.md),
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  detailLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.normal,
    flex: 1,
  },
  detailValue: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    textAlign: 'right',
  },
  minBalanceRow: {
    marginBottom: verticalScale(SPACING.xs),
  },
  minBalanceNote: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.normal,
    marginTop: verticalScale(SPACING.xs),
    color: COLORS.gray500,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContentWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    height: hp('100%'),
    paddingTop: 0,
  },
  modalContent: {
    flex: 1,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    ...SHADOWS.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: wp('4%'),
    paddingVertical: verticalScale(SPACING.md),
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.bold,
  },
  modalBody: {
    flex: 1,
  },
  modalBodyContent: {
    paddingHorizontal: wp('4%'),
    paddingTop: verticalScale(SPACING.md),
    paddingBottom: verticalScale(SPACING.md),
  },
  inputSection: {
    marginBottom: verticalScale(SPACING.md),
  },
  inputLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    marginBottom: verticalScale(SPACING.xs),
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
  },
  currencySymbol: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
    marginRight: scale(SPACING.xs),
  },
  amountInput: {
    flex: 1,
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: FONTS.weight.semibold,
    padding: 0,
  },
  inputHint: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    marginTop: verticalScale(SPACING.xs / 2),
  },
  messageInput: {
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    minHeight: verticalScale(100),
  },
  characterCount: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    marginTop: verticalScale(SPACING.xs / 2),
    textAlign: 'right',
  },
  suggestionsContainer: {
    marginBottom: verticalScale(SPACING.md),
  },
  suggestionsLabel: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.semibold,
    marginBottom: verticalScale(SPACING.sm),
  },
  suggestionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(SPACING.xs),
  },
  suggestionChip: {
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.xs),
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    marginBottom: verticalScale(SPACING.xs),
  },
  suggestionText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.medium,
  },
  submitButton: {
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: verticalScale(SPACING.md),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(SPACING.md),
    ...SHADOWS.sm,
  },
  submitButtonDisabled: {
    backgroundColor: COLORS.gray400,
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.white,
  },
});

export default WithdrawRequestScreen;
