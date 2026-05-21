// ─── Mock Data Barrel Export ────────────────────────────────────────────────────
// Single import point for all mock data throughout the app.
// Usage: import { MOCK_AVAILABLE_ORDERS, MOCK_EARNINGS_SUMMARY } from '../api/mockData';
// ────────────────────────────────────────────────────────────────────────────────

// ── Types & Data — Orders ────────────────────────────────────────────────────
export type {
  PaymentType,
  OrderStep,
  OrderHistoryStatus,
  OrderItem,
  OrderEarnings,
  OrderRestaurant,
  OrderCustomer,
  AvailableOrder,
  ActiveOrder,
  CompletedOrder,
  SellerOtpVerification,
  QrPaymentResponse,
  ApiResponse,
  PaginatedResponse,
} from './orders';

export {
  MOCK_AVAILABLE_ORDERS,
  MOCK_ACTIVE_ORDER,
  MOCK_COMPLETED_ORDERS,
  MOCK_ORDER_DETAIL,
  MOCK_SELLER_OTP_VERIFICATION,
  MOCK_QR_PAYMENT,
  MOCK_ACCEPT_ORDER_RESPONSE,
  MOCK_REJECT_ORDER_RESPONSE,
  MOCK_COMPLETE_ORDER_RESPONSE,
} from './orders';

// ── Types & Data — Earnings ──────────────────────────────────────────────────
export type {
  EarningsSummary,
  EarningsChartDay,
  EarningsChartData,
  TransactionType,
  TransactionStatus,
  Transaction,
  PocketBalance,
  WithdrawalStatus,
  Withdrawal,
  DepositStatus,
  Deposit,
} from './earnings';

export {
  MOCK_EARNINGS_SUMMARY,
  MOCK_EARNINGS_CHART,
  MOCK_TRANSACTIONS,
  MOCK_POCKET_BALANCE,
  MOCK_WITHDRAWAL_HISTORY,
  MOCK_DEPOSIT_HISTORY,
} from './earnings';

// ── Types & Data — Trips ─────────────────────────────────────────────────────
export type {
  TripStop,
  TripDetail,
  DailyTripSummary,
  TripsOverview,
} from './trips';

export {
  MOCK_DAILY_TRIPS,
  MOCK_WEEKLY_TRIPS,
  MOCK_MONTHLY_TRIPS,
  MOCK_TRIP_DETAIL,
} from './trips';

// ── Types & Data — Gigs ──────────────────────────────────────────────────────
export type {
  GigType,
  GigBookingStatus,
  AvailableGig,
  GigGroup,
  GigBooking,
  GigBookingConfirmation,
  GigCancellationResponse,
} from './gigs';

export {
  MOCK_AVAILABLE_GIGS,
  MOCK_MY_BOOKINGS,
  MOCK_BOOK_GIG_RESPONSE,
  MOCK_CANCEL_GIG_RESPONSE,
} from './gigs';

// ── Types & Data — Notifications ─────────────────────────────────────────────
export type {
  NotificationType,
  NotificationMetadata,
  AppNotification,
  UnreadCount,
} from './notifications';

export {
  MOCK_NOTIFICATIONS,
  MOCK_UNREAD_COUNT,
  MOCK_MARK_READ_RESPONSE,
  MOCK_MARK_ALL_READ_RESPONSE,
} from './notifications';

// ── Types & Data — Profile & Settings ────────────────────────────────────────
export type {
  PartnerStatus,
  DocumentVerificationStatus,
  VehicleType,
  JobType,
  ShiftPreference,
  PartnerDocument,
  BankDetails,
  PartnerRatings,
  PartnerProfile,
  AppSettings,
} from './profile';

export {
  MOCK_PARTNER_PROFILE,
  MOCK_PROFILE_UPDATE_RESPONSE,
  MOCK_APP_SETTINGS,
  MOCK_SETTINGS_UPDATE_RESPONSE,
} from './profile';
