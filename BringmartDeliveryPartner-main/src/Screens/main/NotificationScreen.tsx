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
  Platform,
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
import Sound from 'react-native-sound';

type RootStackParamList = {
  Dashboard: undefined;
  Notification: undefined;
};

type NotificationNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Notification'>;

interface Notification {
  id: string; // UUID string from API
  title?: string; // Derived from data.text or notification type
  message: string; // From data.text
  type?: string; // From data.type (e.g., 'order_item_status_update')
  read_at: string | null; // null if unread, timestamp if read
  created_at: string;
  data?: {
    order_id?: number;
    text?: string;
    type?: string;
    [key: string]: any;
  };
  notifiable_id?: number;
  notifiable_type?: string;
}

const NotificationScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { token } = useAppSelector((state) => state.auth) as { token: string | null };

  const [refreshing, setRefreshing] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const notificationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const notificationSoundRef = useRef<Sound | null>(null);
  const previousNotificationIdsRef = useRef<Set<string>>(new Set());

  // Fetch notifications
  const fetchNotifications = useCallback(async (loadMore = false) => {
    if (!token) {
      return;
    }

    if (loading || (loadMore && loadingMore)) {
      return;
    }

    if (loadMore) {
      setLoadingMore(true);
    } else {
      setLoading(true);
      setOffset(0);
    }

    try {
      const currentOffset = loadMore ? offset : 0;
      const response = await api.deliveryAPI.getNotifications(token, 50, currentOffset);
      

      if (response.status === 1 && response.data) {
        const rawNotifications = response.data.notifications || [];
        
        // Transform API response to match our Notification interface
        const newNotifications: Notification[] = rawNotifications.map((notif: any) => {
          // Use title from API, or generate fallback title
          let title = notif.title || 'Notification';
          
          // If no title from API, generate based on type
          if (!notif.title) {
            const notificationType = notif.type || 'order';
            if (notificationType === 'order_item_status_update') {
              title = 'Order Item Update';
            } else if (notificationType === 'order_status_update') {
              title = 'Order Update';
            } else if (notificationType.includes('order')) {
              title = 'Order Notification';
            } else if (notificationType.includes('payment')) {
              title = 'Payment Notification';
            } else if (notificationType.includes('return')) {
              title = 'Return Request';
            }
          }
          
          // Convert read_at: if is_read is 0, set to null, otherwise use read_at value
          const readAt = notif.is_read === 0 ? null : (notif.read_at || null);
          
          return {
            id: String(notif.id), // Convert number to string
            title: title,
            message: notif.message || '',
            type: notif.type || 'order',
            read_at: readAt,
            created_at: notif.created_at,
            data: {
              order_item_id: notif.order_item_id,
              ...notif.data,
            },
            notifiable_id: notif.delivery_boy_id,
            notifiable_type: 'delivery_boy',
          };
        });
        
        // Detect new notifications (only when not loading more)
        if (!loadMore && previousNotificationIdsRef.current.size > 0) {
          const currentNotificationIds = new Set(newNotifications.map(n => n.id));
          const previousIds = previousNotificationIdsRef.current;
          
          // Find new notifications (present in current but not in previous)
          const newNotificationIds = newNotifications
            .filter(n => !previousIds.has(n.id))
            .map(n => n.id);
          
          // Play sound if there are new notifications
          if (newNotificationIds.length > 0 && notificationSoundRef.current) {
            try {
              notificationSoundRef.current.play((success) => {
                if (!success) {
                  console.log('Failed to play notification sound');
                }
              });
            } catch (error) {
              console.error('Error playing notification sound:', error);
            }
          }
        }
        
        // Update previous notification IDs
        if (!loadMore) {
          previousNotificationIdsRef.current = new Set(newNotifications.map(n => n.id));
        }
        
        if (loadMore) {
          setNotifications(prev => [...prev, ...newNotifications]);
        } else {
          setNotifications(newNotifications);
        }

        // Check if there are more notifications to load
        const total = response.data.total || 0;
        const currentCount = loadMore ? offset + newNotifications.length : newNotifications.length;
        setHasMore(currentCount < total);
        setOffset(loadMore ? offset + newNotifications.length : newNotifications.length);
      } else {
        if (!loadMore) {
          setNotifications([]);
        }
        setHasMore(false);
      }
    } catch (error: any) {
      showToast(error.message || 'Error fetching notifications', 'error');
      if (!loadMore) {
        setNotifications([]);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [token, offset, loading, loadingMore, showToast]);

  // Load more notifications
  const loadMoreNotifications = useCallback(() => {
    if (!loadingMore && hasMore && !loading) {
      fetchNotifications(true);
    }
  }, [loadingMore, hasMore, loading, fetchNotifications]);

  // Mark notification as read
  const markAsRead = useCallback(async (notificationId: string) => {
    if (!token) {
      return;
    }

    try {
      await api.deliveryAPI.markNotificationAsRead(token, notificationId);
      
      // Update local state - set read_at to current timestamp
      setNotifications(prev =>
        prev.map(notif =>
          notif.id === notificationId ? { ...notif, read_at: new Date().toISOString() } : notif
        )
      );
    } catch (error: any) {
      // Silent fail - don't show error toast for mark as read
      console.error('Error marking notification as read:', error);
    }
  }, [token]);

  // Handle notification press
  const handleNotificationPress = useCallback((notification: Notification) => {
    if (notification.read_at === null) {
      markAsRead(notification.id);
    }
    // You can add navigation logic here based on notification type/data
    // For example, navigate to order details if order_id exists
    if (notification.data?.order_id) {
      // navigation.navigate('OrderDetails', { orderId: notification.data.order_id });
    }
  }, [markAsRead]);

  // Refresh notifications
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchNotifications(false);
    setRefreshing(false);
  }, [fetchNotifications]);

  // Initial load
  useEffect(() => {
    fetchNotifications(false);
  }, []);

  // Initialize notification sound
  useEffect(() => {
    // Enable playback in silence mode
    Sound.setCategory('Playback');
    
    // Initialize the sound
    // Note: The audio file must be placed in:
    // Android: android/app/src/main/res/raw/notification.mp3
    // iOS: ios/BringmartDeliveryPartner/Resources/notification.mp3
    notificationSoundRef.current = new Sound(
      'notification.mp3',
      Sound.MAIN_BUNDLE,
      (error) => {
        if (error) {
          // Silently handle error - file may not be in native bundle yet
          // This is expected if the file hasn't been copied to the native bundle
          notificationSoundRef.current = null;
        } else {
          if (notificationSoundRef.current) {
            notificationSoundRef.current.setVolume(0.8);
          }
        }
      }
    );

    // Cleanup on unmount
    return () => {
      if (notificationSoundRef.current) {
        notificationSoundRef.current.stop(() => {
          notificationSoundRef.current?.release();
          notificationSoundRef.current = null;
        });
      }
    };
  }, []);

  // Set up interval to fetch notifications every 15 seconds when screen is focused
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // Clear any existing interval
      if (notificationIntervalRef.current) {
        clearInterval(notificationIntervalRef.current);
      }

      // Fetch immediately when screen is focused
      fetchNotifications(false);

      // Set up interval to fetch every 15 seconds
      notificationIntervalRef.current = setInterval(() => {
        fetchNotifications(false);
      }, 15000); // 15 seconds
    });

    // Clean up interval when screen is blurred
    const blurUnsubscribe = navigation.addListener('blur', () => {
      if (notificationIntervalRef.current) {
        clearInterval(notificationIntervalRef.current);
        notificationIntervalRef.current = null;
      }
    });

    // Clean up on unmount
    return () => {
      unsubscribe();
      blurUnsubscribe();
      if (notificationIntervalRef.current) {
        clearInterval(notificationIntervalRef.current);
      }
    };
  }, [navigation, fetchNotifications]);

  // Format date
  const formatDate = useCallback((dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) {
      return 'Just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} min ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 604800) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
      });
    }
  }, []);

  // Get notification icon
  const getNotificationIcon = useCallback((type?: string) => {
    switch (type) {
      case 'order_item_status_update':
      case 'order_status_update':
      case 'order':
        return 'cube-outline';
      case 'payment':
        return 'wallet-outline';
      case 'system':
        return 'settings-outline';
      case 'alert':
        return 'alert-circle-outline';
      default:
        return 'notifications-outline';
    }
  }, []);

  // Render notification item
  const renderNotificationItem = useCallback(({ item }: { item: Notification }) => {
    const isUnread = item.read_at === null;
    
    return (
      <TouchableOpacity
        style={[
          styles.notificationItem,
          {
            backgroundColor: isDark ? COLORS.gray800 : COLORS.white,
            borderLeftColor: isUnread ? COLORS.primary : 'transparent',
            borderBottomColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
          },
        ]}
        onPress={() => handleNotificationPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.notificationContent}>
          <View style={[
            styles.iconContainer,
            { backgroundColor: isUnread ? COLORS.primary + '15' : (isDark ? COLORS.gray700 : COLORS.gray100) }
          ]}>
            <Ionicons
              name={getNotificationIcon(item.type)}
              size={moderateScale(18)}
              color={isUnread ? COLORS.primary : (isDark ? COLORS.gray400 : COLORS.gray500)}
            />
          </View>
          
          <View style={styles.textContainer}>
            <View style={styles.messageRow}>
              <Text
                style={[
                  styles.notificationMessage,
                  {
                    color: isDark ? COLORS.white : COLORS.black,
                    fontWeight: isUnread ? FONTS.weight.medium : FONTS.weight.normal,
                  },
                ]}
                numberOfLines={2}
              >
                {item.message || ''}
              </Text>
              {isUnread && (
                <View style={styles.unreadDot} />
              )}
            </View>
            
            <Text
              style={[
                styles.notificationTime,
                { color: isDark ? COLORS.gray500 : COLORS.gray400 },
              ]}
            >
              {formatDate(item.created_at)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }, [isDark, handleNotificationPress, getNotificationIcon, formatDate]);

  // Render empty state
  const renderEmptyState = useCallback(() => {
    if (loading) {
      return (
        <View style={styles.emptyContainer}>
          <ContentLoader type="dashboard" count={3} />
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <Ionicons
          name="notifications-off-outline"
          size={moderateScale(64)}
          color={isDark ? COLORS.gray600 : COLORS.gray400}
        />
        <Text style={[styles.emptyText, { color: isDark ? COLORS.gray400 : COLORS.gray500 }]}>
          No notifications yet
        </Text>
        <Text style={[styles.emptySubtext, { color: isDark ? COLORS.gray500 : COLORS.gray400 }]}>
          You'll see your notifications here
        </Text>
      </View>
    );
  }, [loading, isDark]);

  // Render footer (loading more indicator)
  const renderFooter = useCallback(() => {
    if (!loadingMore) {
      return null;
    }

    return (
      <View style={styles.footerLoader}>
        <ContentLoader type="dashboard" count={1} />
      </View>
    );
  }, [loadingMore]);

  return (
    <View style={[styles.container, { paddingTop: top, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={theme.colors.background} />

      <CommonHeader
        title="Notifications"
        showBackButton={true}
        onBackPress={() => navigation.goBack()}
      />

      {loading && notifications.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderNotificationItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: bottom + verticalScale(20) },
            notifications.length === 0 && styles.emptyListContent,
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.primary}
            />
          }
          onEndReached={loadMoreNotifications}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={renderEmptyState}
          ListFooterComponent={renderFooter}
        />
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingTop: verticalScale(SPACING.xs),
  },
  emptyListContent: {
    flexGrow: 1,
  },
  notificationItem: {
    marginBottom: verticalScale(SPACING.xs),
    paddingHorizontal: scale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    borderLeftWidth: moderateScale(3),
    borderBottomWidth: moderateScale(0.5),
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(18),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(SPACING.sm),
  },
  textContainer: {
    flex: 1,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: verticalScale(SPACING.xs / 2),
  },
  notificationMessage: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize - 1),
    lineHeight: moderateScale(20),
    flex: 1,
    marginRight: scale(SPACING.xs),
  },
  unreadDot: {
    width: moderateScale(6),
    height: moderateScale(6),
    borderRadius: moderateScale(3),
    backgroundColor: COLORS.primary,
    marginTop: moderateScale(6),
  },
  notificationTime: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize - 1),
    marginTop: verticalScale(SPACING.xs / 2),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(SPACING.xl),
  },
  emptyText: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
    marginTop: verticalScale(SPACING.md),
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    marginTop: verticalScale(SPACING.xs),
    textAlign: 'center',
  },
  footerLoader: {
    paddingVertical: verticalScale(SPACING.md),
  },
});

NotificationScreen.displayName = 'NotificationScreen';

export default NotificationScreen;

