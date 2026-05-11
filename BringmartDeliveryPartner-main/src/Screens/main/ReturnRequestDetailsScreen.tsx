import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  RefreshControl,
  TextInput,
  Linking,
  Platform,
  Modal,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { useToast, CommonHeader, ContentLoader } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { useAppSelector } from '../../store/hooks';
import api from '../../Api/api';
import ConfirmationModal from '../../Components/Common/Modal/ConfirmationModal';
import Video from 'react-native-video';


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

type ReturnRequestDetailsNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ReturnRequestDetails'>;
type ReturnRequestDetailsRouteProp = RouteProp<RootStackParamList, 'ReturnRequestDetails'>;

const ReturnRequestDetailsScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const route = useRoute<ReturnRequestDetailsRouteProp>();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { token } = useAppSelector((state) => state.auth);

  const returnRequestId = route.params?.returnRequestId;

  const [refreshing, setRefreshing] = useState(false);
  const [returnRequest, setReturnRequest] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [pickupNotes, setPickupNotes] = useState('');
  const [showActionModal, setShowActionModal] = useState(false);
  const [selectedAction, setSelectedAction] = useState<'picked_up' | 'completed' | 'cancelled' | null>(null);
  const [showNotesModal, setShowNotesModal] = useState(false);

  // Fetch return request details
  const fetchReturnRequestDetails = useCallback(async () => {
    if (!token || !returnRequestId) {
      return;
    }

    setLoading(true);
    try {
      const response = await api.deliveryAPI.getReturnRequestDetails(token, returnRequestId);

      if (response.status === 1 && response.data) {
        setReturnRequest(response.data);
        if (response.data.pickup_notes) {
          setPickupNotes(response.data.pickup_notes);
        }
      } else {
        showToast(response.message || 'Failed to load return request details', 'error');
      }
    } catch (error: any) {
      throw error;
    } finally {
      setLoading(false);
    }
  }, [token, returnRequestId, showToast]);

  // Fetch data when component mounts
  useEffect(() => {
    if (token && returnRequestId) {
      fetchReturnRequestDetails();
    }
  }, [token, returnRequestId, fetchReturnRequestDetails]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchReturnRequestDetails();
    setRefreshing(false);
  }, [fetchReturnRequestDetails]);

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleCall = useCallback((phoneNumber: string) => {
    if (!phoneNumber) {
      showToast('Phone number not available', 'error');
      return;
    }
    const url = `tel:${phoneNumber}`;
    Linking.openURL(url).catch(() => {
      showToast('Unable to make call', 'error');
    });
  }, [showToast]);

  const handleNavigate = useCallback((latitude: number, longitude: number) => {
    const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
    const latLng = `${latitude},${longitude}`;
    const label = 'Customer Location';
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`,
    });

    if (url) {
      Linking.openURL(url).catch(() => {
        showToast('Unable to open maps', 'error');
      });
    }
  }, [showToast]);

  const handleActionPress = useCallback((action: 'picked_up' | 'completed' | 'cancelled') => {
    setSelectedAction(action);

    if (action === 'picked_up' || action === 'completed') {
      setShowNotesModal(true);
    } else {
      setShowActionModal(true);
    }
  }, []);

  const handleConfirmAction = useCallback(async () => {
    if (!token || !returnRequestId || !selectedAction || processing) {
      return;
    }

    setProcessing(true);
    try {
      // For cancelled actions, pass null. For others, pass the notes string or null if empty
      const notes = selectedAction === 'cancelled'
        ? null
        : (pickupNotes?.trim() ? pickupNotes.trim() : null);
      // API accepts null, undefined, or string for pickupNotes parameter
      const response = await api.deliveryAPI.processReturnRequest(
        token,
        returnRequestId,
        selectedAction,
        (notes || undefined) as any
      );

      if (response.status === 1) {
        showToast(response.message || 'Return request processed successfully', 'success');
        setShowActionModal(false);
        setShowNotesModal(false);
        setPickupNotes('');

        // Refresh data
        await fetchReturnRequestDetails();

        // Navigate back after a short delay
        setTimeout(() => {
          navigation.goBack();
        }, 1500);
      } else {
        showToast(response.message || 'Failed to process return request', 'error');
      }
    } catch (error: any) {
      console.error('Error processing return request:', error);
      showToast(error.message || 'Failed to process return request', 'error');
    } finally {
      setProcessing(false);
    }
  }, [token, returnRequestId, selectedAction, pickupNotes, processing, showToast, fetchReturnRequestDetails, navigation]);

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

  const getRequestStatusColor = (requestStatus: string) => {
    switch (requestStatus) {
      case 'picked_up':
        return COLORS.green;
      case 'completed':
        return COLORS.primary;
      case 'cancelled':
        return COLORS.red500;
      default:
        return COLORS.gray600;
    }
  };

  const canPerformAction = () => {
    if (!returnRequest) return false;
    const requestStatus = returnRequest.request_status;

    // Can pick up if status is scheduled or pickup_scheduled
    if (selectedAction === 'picked_up') {
      return requestStatus !== 'picked_up' && requestStatus !== 'completed' && requestStatus !== 'cancelled';
    }

    // Can complete only if already picked up
    if (selectedAction === 'completed') {
      return requestStatus === 'picked_up';
    }

    // Can cancel if not already completed or cancelled
    if (selectedAction === 'cancelled') {
      return requestStatus !== 'completed' && requestStatus !== 'cancelled';
    }

    return false;
  };

  const getActionButtonText = () => {
    switch (selectedAction) {
      case 'picked_up':
        return 'Mark as Picked Up';
      case 'completed':
        return 'Mark as Completed';
      case 'cancelled':
        return 'Cancel Return Request';
      default:
        return 'Process';
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: top, paddingBottom: bottom, backgroundColor: theme.colors.background }]}>
        <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={COLORS.primary} />
        <CommonHeader
          title="Return Request Details"
          onBackPress={handleBackPress}
          showBackButton={true}
        />
        <ContentLoader type="order" count={3} />
      </View>
    );
  }

  if (!returnRequest) {
    return (
      <View style={[styles.container, { paddingTop: top, paddingBottom: bottom, backgroundColor: theme.colors.background }]}>
        <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={COLORS.primary} />
        <CommonHeader
          title="Return Request Details"
          onBackPress={handleBackPress}
          showBackButton={true}
        />
        <View style={styles.emptyContainer}>
          <Ionicons name="alert-circle-outline" size={moderateScale(64)} color={COLORS.gray400} />
          <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
            Return request not found
          </Text>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: COLORS.primary }]}
            onPress={handleBackPress}
          >
            <Text style={styles.actionButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const customerAddress = returnRequest.customer_address;
  const canPickUp = returnRequest.request_status !== 'picked_up' && returnRequest.request_status !== 'completed' && returnRequest.request_status !== 'cancelled';
  const canComplete = returnRequest.request_status === 'picked_up';
  const canCancel = returnRequest.request_status !== 'completed' && returnRequest.request_status !== 'cancelled';

  return (
    <View style={[styles.container, { paddingTop: top, paddingBottom: bottom, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={COLORS.primary} />

      <CommonHeader
        title="Return Request Details"
        onBackPress={handleBackPress}
        showBackButton={true}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[{ paddingBottom: bottom + verticalScale(100) }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {/* Status Card */}
        <View style={[styles.statusCard, { backgroundColor: theme.colors.surface }]}>
          <View style={styles.statusHeader}>
            <Text style={[styles.statusLabel, { color: theme.colors.onSurfaceVariant }]}>Status</Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(returnRequest.status).concat('20') }]}>
              <Text style={[styles.statusText, { color: getStatusColor(returnRequest.status) }]}>
                {returnRequest.status_text || 'Unknown'}
              </Text>
            </View>
          </View>
          {returnRequest.request_status && (
            <View style={styles.statusHeader}>
              <Text style={[styles.statusLabel, { color: theme.colors.onSurfaceVariant }]}>Request Status</Text>
              <View style={[styles.statusBadge, { backgroundColor: getRequestStatusColor(returnRequest.request_status).concat('20') }]}>
                <Text style={[styles.statusText, { color: getRequestStatusColor(returnRequest.request_status) }]}>
                  {returnRequest.request_status.replace('_', ' ').toUpperCase()}
                </Text>
              </View>
            </View>
          )}        
        </View>

        {/* Product Information */}
        <View style={[styles.sectionCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>Product Information</Text>
          <Text style={{ paddingBottom: verticalScale(SPACING.sm), color: theme.colors.onSurface }}>
            {returnRequest.product?.name || 'N/A'}
          </Text>

          {returnRequest.product?.variant_name && (
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Variant:</Text>
              <Text style={[styles.infoValue, { color: theme.colors.onSurface }]}>
                {returnRequest.product.variant_name}
              </Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Quantity:</Text>
            <Text style={[styles.infoValue, { color: theme.colors.onSurface }]}>
              {returnRequest.product?.quantity || 1}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Price:</Text>
            <Text style={[styles.infoValue, { color: theme.colors.onSurface }]}>
              ₹{returnRequest.product?.price?.toFixed(2) || '0.00'}
            </Text>
          </View>
          {returnRequest.reason && (
            <View style={styles.reasonContainer}>
              <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Return Reason:</Text>
              <Text style={[styles.reasonText, { color: theme.colors.onSurface }]}>
                {returnRequest.reason}
              </Text>
            </View>
          )}
          {returnRequest.remarks && (
            <View style={styles.reasonContainer}>
              <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Admin Remarks:</Text>
              <Text style={[styles.reasonText, { color: theme.colors.onSurface }]}>
                {returnRequest.remarks}
              </Text>
            </View>
          )}
        </View>

        {/* Order Information */}
        <View style={[styles.sectionCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>Order Information</Text>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Order Number:</Text>
            <Text style={[styles.infoValue, { color: theme.colors.onSurface }]}>
              #{returnRequest.order?.order_number}
            </Text>
          </View>         
        </View>

        {/* Customer Information */}
        {returnRequest.customer && (
          <View style={[styles.sectionCard, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>Customer Information</Text>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Name:</Text>
              <Text style={[styles.infoValue, { color: theme.colors.onSurface }]}>
                {returnRequest.customer.name}
              </Text>
            </View>
            {returnRequest.customer.mobile && (
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Mobile:</Text>
                <TouchableOpacity onPress={() => handleCall(returnRequest.customer.mobile)}>
                  <View style={styles.phoneContainer}>
                    <Ionicons name="call" size={moderateScale(16)} color={COLORS.primary} />
                    <Text style={[styles.phoneText, { color: COLORS.primary }]}>
                      {returnRequest.customer.mobile}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            )}
            {returnRequest.customer.email && (
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Email:</Text>
                <Text style={[styles.infoValue, { color: theme.colors.onSurface }]}>
                  {returnRequest.customer.email}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Customer Address */}
        {customerAddress && (
          <View style={[styles.sectionCard, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>Pickup Address</Text>
            <Text style={[styles.addressText, { color: theme.colors.onSurface }]}>
              {customerAddress.address || 'Address not available'}
            </Text>
            {customerAddress.latitude && customerAddress.longitude && (
              <TouchableOpacity
                style={[styles.navigateButton, { backgroundColor: COLORS.primary }]}
                onPress={() => handleNavigate(customerAddress.latitude, customerAddress.longitude)}
              >
                <Ionicons name="navigate" size={moderateScale(16)} color={COLORS.white} />
                <Text style={styles.navigateButtonText}>Open in Maps</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Schedule Information */}
        <View style={[styles.sectionCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>Schedule Information</Text>
          {returnRequest.scheduled_pickup_date && (
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Scheduled Pickup:</Text>
              <Text style={[styles.infoValue, { color: theme.colors.onSurface }]}>
                {formatDate(returnRequest.scheduled_pickup_date)}
              </Text>
            </View>
          )}
          {returnRequest.actual_pickup_date && (
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Actual Pickup:</Text>
              <Text style={[styles.infoValue, { color: theme.colors.onSurface }]}>
                {formatDate(returnRequest.actual_pickup_date)}
              </Text>
            </View>
          )}
          {returnRequest.pickup_notes && (
            <View style={styles.reasonContainer}>
              <Text style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>Pickup Notes:</Text>
              <Text style={[styles.reasonText, { color: theme.colors.onSurface }]}>
                {returnRequest.pickup_notes}
              </Text>
            </View>
          )}
        </View>

        {/* Return Video */}
        {returnRequest.video_url && (
          <View style={[styles.sectionCard, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>Return Video</Text>
            <View style={styles.videoContainer}>
              <Video
                source={{ uri: returnRequest.video_url }}
                style={styles.videoPlayer}
                controls={true}
                resizeMode="contain"
                paused={false}
                repeat={false}
                poster={undefined}
              />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Action Buttons */}
      {(canPickUp || canComplete || canCancel) && (
        <View style={[styles.actionButtonsContainer, { backgroundColor: theme.colors.surface, paddingBottom: bottom }]}>
          {canPickUp && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: COLORS.green }]}
              onPress={() => handleActionPress('picked_up')}
              disabled={processing}
            >
              <Ionicons name="checkmark-circle" size={moderateScale(20)} color={COLORS.white} />
              <Text style={styles.actionButtonText}>Mark Picked Up</Text>
            </TouchableOpacity>
          )}
          {canComplete && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: COLORS.primary }]}
              onPress={() => handleActionPress('completed')}
              disabled={processing}
            >
              <Ionicons name="checkmark-done-circle" size={moderateScale(20)} color={COLORS.white} />
              <Text style={styles.actionButtonText}>Mark Completed</Text>
            </TouchableOpacity>
          )}
          {canCancel && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: COLORS.red500 }]}
              onPress={() => handleActionPress('cancelled')}
              disabled={processing}
            >
              <Ionicons name="close-circle" size={moderateScale(20)} color={COLORS.white} />
              <Text style={styles.actionButtonText}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Notes Modal */}
      <Modal
        visible={showNotesModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => {
          setShowNotesModal(false);
          setSelectedAction(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.surface, paddingBottom: bottom + verticalScale(SPACING.lg) }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.onSurface }]}>
              {selectedAction === 'picked_up' ? 'Add Pickup Notes' : 'Add Completion Notes'}
            </Text>
            <Text style={[styles.modalMessage, { color: theme.colors.onSurfaceVariant }]}>
              {selectedAction === 'picked_up'
                ? 'Please add notes about the pickup (optional)'
                : 'Please add notes about the completion (optional)'}
            </Text>
            <TextInput
              style={[styles.notesInput, {
                backgroundColor: theme.colors.surfaceVariant,
                color: theme.colors.onSurface,
                borderColor: theme.colors.outline,
              }]}
              placeholder="Enter notes..."
              placeholderTextColor={theme.colors.onSurfaceVariant}
              value={pickupNotes}
              onChangeText={setPickupNotes}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancelButton, { backgroundColor: theme.colors.surfaceVariant }]}
                onPress={() => {
                  setShowNotesModal(false);
                  setSelectedAction(null);
                }}
                disabled={processing}
              >
                <Text style={[styles.modalButtonText, { color: theme.colors.onSurfaceVariant }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalConfirmButton, { backgroundColor: COLORS.primary }]}
                onPress={handleConfirmAction}
                disabled={processing}
              >
                <Text style={[styles.modalButtonText, { color: COLORS.white }]}>
                  {processing ? 'Processing...' : 'Confirm'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Confirmation Modal */}
      <ConfirmationModal
        visible={showActionModal}
        title="Cancel Return Request"
        message="Are you sure you want to cancel this return request?"
        onConfirm={handleConfirmAction}
        onClose={() => {
          setShowActionModal(false);
          setSelectedAction(null);
        }}
        confirmText="Yes, Cancel"
        cancelText="No"
        loading={processing}
      />
    </View>
  );
});

ReturnRequestDetailsScreen.displayName = 'ReturnRequestDetailsScreen';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightBlue,
  },
  scrollView: {
    flex: 1,
  },
  statusCard: {
    marginHorizontal: moderateScale(SPACING.sm),
    marginVertical: verticalScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    ...SHADOWS.sm,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  statusLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
  },
  statusBadge: {
    paddingHorizontal: moderateScale(SPACING.sm),
    paddingVertical: verticalScale(SPACING.xs),
    borderRadius: BORDER_RADIUS.sm,
  },
  statusText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.semibold,
    textTransform: 'uppercase',
  },
  requestId: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    marginTop: verticalScale(SPACING.xs),
  },
  sectionCard: {
    marginHorizontal: moderateScale(SPACING.sm),
    marginBottom: verticalScale(SPACING.sm),
    padding: moderateScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.sm,
  },
  sectionTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
    marginBottom: verticalScale(SPACING.sm),
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  infoLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    flex: 1,
  },
  infoValue: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.normal,
    flex: 1,
    textAlign: 'right',
  },
  reasonContainer: {
    marginTop: verticalScale(SPACING.sm),
    paddingTop: verticalScale(SPACING.sm),
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  reasonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    marginTop: verticalScale(SPACING.xs),
  },
  addressText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    marginBottom: verticalScale(SPACING.md),
    lineHeight: moderateScale(20),
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.xs),
  },
  phoneText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  navigateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
    gap: scale(SPACING.sm),
    marginTop: verticalScale(SPACING.sm),
  },
  navigateButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.white,
  },
  videoContainer: {
    width: '100%',
    height: verticalScale(200),
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    backgroundColor: COLORS.black,
    marginTop: verticalScale(SPACING.sm),
  },
  videoPlayer: {
    width: '100%',
    height: '100%',
  },
  actionButtonsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    paddingHorizontal: moderateScale(SPACING.md),
    paddingTop: verticalScale(SPACING.md),
    gap: scale(SPACING.sm),
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
    ...SHADOWS.lg,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    gap: scale(SPACING.sm),
  },
  actionButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.white,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    padding: moderateScale(SPACING.lg),
    ...SHADOWS.lg,
  },
  modalTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
    marginBottom: verticalScale(SPACING.sm),
  },
  modalMessage: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    marginBottom: verticalScale(SPACING.md),
  },
  notesInput: {
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    padding: moderateScale(SPACING.md),
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    minHeight: verticalScale(100),
    marginBottom: verticalScale(SPACING.md),
  },
  modalButtons: {
    flexDirection: 'row',
    gap: scale(SPACING.sm),
  },
  modalButton: {
    flex: 1,
    paddingVertical: verticalScale(SPACING.md),
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelButton: {
    backgroundColor: COLORS.gray200,
  },
  modalConfirmButton: {
    backgroundColor: COLORS.primary,
  },
  modalButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
});

export default ReturnRequestDetailsScreen;

