// ─── Mock Data: Notifications ──────────────────────────────────────────────────
// Shapes match exactly what the REST API will return.
// ────────────────────────────────────────────────────────────────────────────────

import type { ApiResponse, PaginatedResponse } from './orders';

// ─── Types ────────────────────────────────────────────────────────────────────

export type NotificationType =
  | 'new_order'
  | 'order_assigned'
  | 'payment_received'
  | 'withdrawal_processed'
  | 'gig_reminder'
  | 'system_alert'
  | 'promotion'
  | 'rating_received';

export interface NotificationMetadata {
  orderId?: string;
  amount?: number;
  restaurantName?: string;
  customerName?: string;
  gigId?: string;
  gigTitle?: string;
  withdrawalId?: string;
  rating?: number;
  promoCode?: string;
  [key: string]: any;
}

export interface AppNotification {
  notificationId: string;
  type: NotificationType;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
  metadata: NotificationMetadata;
}

export interface UnreadCount {
  count: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const now = new Date();
const minutesAgo = (m: number) => new Date(now.getTime() - m * 60000).toISOString();
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600000).toISOString();
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();

// ─── Mock Data ────────────────────────────────────────────────────────────────

export const MOCK_NOTIFICATIONS: PaginatedResponse<AppNotification> = {
  success: true,
  message: 'Notifications fetched successfully',
  data: [
    {
      notificationId: 'NOTIF-001',
      type: 'new_order',
      title: 'New Order Request!',
      body: 'Goodluck Cafe has a new order ready for pickup. Tap to view details.',
      isRead: false,
      createdAt: minutesAgo(2),
      metadata: {
        orderId: 'ORD-20260422-001',
        restaurantName: 'Goodluck Cafe',
        amount: 65,
      },
    },
    {
      notificationId: 'NOTIF-002',
      type: 'order_assigned',
      title: 'Order Assigned',
      body: 'You have been assigned order #ORD-20260422-002. Navigate to Vaishali Restaurant for pickup.',
      isRead: false,
      createdAt: minutesAgo(15),
      metadata: {
        orderId: 'ORD-20260422-002',
        restaurantName: 'Vaishali Restaurant',
      },
    },
    {
      notificationId: 'NOTIF-003',
      type: 'payment_received',
      title: 'Payment Received',
      body: '₹65 has been added to your wallet for order #ORD-20260422-001.',
      isRead: false,
      createdAt: hoursAgo(1),
      metadata: {
        orderId: 'ORD-20260422-001',
        amount: 65,
      },
    },
    {
      notificationId: 'NOTIF-004',
      type: 'rating_received',
      title: 'New Rating ⭐',
      body: 'Karan Mehta rated you 5 stars! "Very fast delivery!"',
      isRead: true,
      createdAt: hoursAgo(2),
      metadata: {
        orderId: 'ORD-20260422-001',
        customerName: 'Karan Mehta',
        rating: 5,
      },
    },
    {
      notificationId: 'NOTIF-005',
      type: 'withdrawal_processed',
      title: 'Withdrawal Processed',
      body: 'Your withdrawal of ₹2,000 has been transferred to HDFC Bank ****4521.',
      isRead: true,
      createdAt: daysAgo(1),
      metadata: {
        withdrawalId: 'WD-001',
        amount: 2000,
      },
    },
    {
      notificationId: 'NOTIF-006',
      type: 'gig_reminder',
      title: 'Gig Starts in 30 Minutes',
      body: 'Your Lunch Rush — FC Road gig starts at 11:00 AM. Get ready to go online!',
      isRead: true,
      createdAt: daysAgo(1),
      metadata: {
        gigId: 'GIG-L-001',
        gigTitle: 'Lunch Rush — FC Road',
      },
    },
    {
      notificationId: 'NOTIF-007',
      type: 'promotion',
      title: '🎉 Weekend Bonus!',
      body: 'Complete 15 deliveries this weekend and earn an extra ₹500 bonus!',
      isRead: true,
      createdAt: daysAgo(2),
      metadata: {
        promoCode: 'WEEKEND500',
      },
    },
    {
      notificationId: 'NOTIF-008',
      type: 'system_alert',
      title: 'App Update Available',
      body: 'Version 2.1.0 is available with improved navigation and faster order alerts. Update now!',
      isRead: true,
      createdAt: daysAgo(3),
      metadata: {},
    },
  ],
  pagination: {
    page: 1, limit: 20, total: 8, totalPages: 1, hasMore: false,
  },
};

export const MOCK_UNREAD_COUNT: ApiResponse<UnreadCount> = {
  success: true,
  message: 'Unread count fetched',
  data: {
    count: 3,
  },
};

export const MOCK_MARK_READ_RESPONSE: ApiResponse<{ notificationId: string }> = {
  success: true,
  message: 'Notification marked as read',
  data: { notificationId: 'NOTIF-001' },
};

export const MOCK_MARK_ALL_READ_RESPONSE: ApiResponse<{ markedCount: number }> = {
  success: true,
  message: 'All notifications marked as read',
  data: { markedCount: 3 },
};
