// ─── Eatizo Delivery Partner — API Endpoints ────────────────────────────────
// Every API endpoint the app will ever call, organized by domain.
// When the backend is ready, update the BASE_URL and these paths as needed.
// ────────────────────────────────────────────────────────────────────────────────

const BASE_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

export const API_ENDPOINTS = {
  // ─── Auth ──────────────────────────────────────────────────────────────────
  AUTH: {
    SEND_OTP: '/delivery/auth/send-otp',
    VERIFY_OTP: '/delivery/auth/verify-otp',
    LOGIN: '/delivery/auth/login',
    REGISTER: '/delivery/auth/register',
    LOGOUT: '/delivery/auth/logout',
    REFRESH_TOKEN: '/delivery/auth/refresh-token',
    GET_ME: '/delivery/auth/me',
  },

  // ─── Dashboard ─────────────────────────────────────────────────────────────
  DASHBOARD: {
    SUMMARY: '/delivery/dashboard',
    TODAY_SUMMARY: '/delivery/dashboard/today-summary',
    DAILY_PERFORMANCE: '/delivery/dashboard/daily-performance',
    TOTAL_EARNINGS: '/delivery/dashboard/total-earnings',
    EARNINGS_CHART: '/delivery/dashboard/earnings-chart',
    TRANSACTIONS: '/delivery/dashboard/transactions',
  },

  // ─── Online Status ─────────────────────────────────────────────────────────
  STATUS: {
    TOGGLE_ONLINE: '/delivery/status/toggle-online',
    GET_STATUS: '/delivery/status/online-status',
  },

  // ─── Location ──────────────────────────────────────────────────────────────
  LOCATION: {
    UPDATE: '/delivery/location/update',
    GET_CITIES: '/delivery/location/cities',
    GET_AREAS: (cityId: string) => `/delivery/location/cities/${cityId}/areas`,
  },

  // ─── Orders ────────────────────────────────────────────────────────────────
  ORDERS: {
    AVAILABLE: '/delivery/orders/available',
    ACTIVE: '/delivery/orders/active',
    HISTORY: '/delivery/orders/history',
    DETAIL: (orderId: string) => `/delivery/orders/${orderId}`,
    ACCEPT: (orderId: string) => `/delivery/orders/${orderId}/accept`,
    REJECT: (orderId: string) => `/delivery/orders/${orderId}/reject`,
    REACHED_SELLER: (orderId: string) => `/delivery/orders/${orderId}/reached-seller`,
    VERIFY_SELLER_OTP: (orderId: string) => `/delivery/orders/${orderId}/verify-seller-otp`,
    CONFIRM_PICKUP: (orderId: string) => `/delivery/orders/${orderId}/pickup`,
    REACHED_CUSTOMER: (orderId: string) => `/delivery/orders/${orderId}/reached-customer`,
    COMPLETE: (orderId: string) => `/delivery/orders/${orderId}/complete`,
    UPLOAD_DEFECTS: (orderId: string) => `/delivery/orders/${orderId}/upload-defects`,
    GENERATE_QR: (orderId: string) => `/delivery/orders/${orderId}/generate-qr`,
    VERIFY_QR_PAYMENT: (orderId: string) => `/delivery/orders/${orderId}/check-qr-payment`,
  },

  // ─── Gigs / Scheduling ────────────────────────────────────────────────────
  GIGS: {
    AVAILABLE: '/delivery/gigs/available',
    MY_BOOKINGS: '/delivery/gigs/my-bookings',
    BOOK: '/delivery/gigs/book',
    CANCEL: (bookingId: string) => `/delivery/gigs/${bookingId}/cancel`,
  },

  // ─── Earnings ──────────────────────────────────────────────────────────────
  EARNINGS: {
    SUMMARY: '/delivery/earnings/summary',
    CHART: '/delivery/earnings/chart',
    TRANSACTIONS: '/delivery/earnings/transactions',
    HISTORY: '/delivery/earnings/history',
    POCKET_BALANCE: '/delivery/earnings/pocket-balance',
  },

  // ─── Withdrawals ───────────────────────────────────────────────────────────
  WITHDRAWALS: {
    CREATE: '/delivery/withdrawals/create',
    HISTORY: '/delivery/withdrawals/history',
  },

  // ─── Cash Deposits ─────────────────────────────────────────────────────────
  DEPOSITS: {
    CASH_INFO: '/delivery/deposits/cash-info',
    CREATE_ORDER: '/delivery/deposits/create-order',
    VERIFY: '/delivery/deposits/verify',
    HISTORY: '/delivery/deposits/history',
  },

  // ─── Trips ─────────────────────────────────────────────────────────────────
  TRIPS: {
    DAILY: '/delivery/trips/daily',
    WEEKLY: '/delivery/trips/weekly',
    MONTHLY: '/delivery/trips/monthly',
    DETAIL: (tripId: string) => `/delivery/trips/${tripId}`,
  },

  // ─── Profile ───────────────────────────────────────────────────────────────
  PROFILE: {
    GET: '/delivery/profile',
    UPDATE: '/delivery/profile/update',
    UPDATE_AVATAR: '/delivery/profile/avatar',
    UPDATE_DOCUMENTS: '/delivery/profile/documents',
    AVAILABILITY: '/delivery/profile/availability',
    STATS: '/delivery/profile/stats',
  },

  // ─── Notifications ─────────────────────────────────────────────────────────
  NOTIFICATIONS: {
    LIST: '/delivery/notifications',
    MARK_READ: (notificationId: string) => `/delivery/notifications/${notificationId}/read`,
    MARK_ALL_READ: '/delivery/notifications/read-all',
    UNREAD_COUNT: '/delivery/notifications/unread-count',
  },

  // ─── Support ───────────────────────────────────────────────────────────────
  SUPPORT: {
    CATEGORIES: '/delivery/support/categories',
    SUBCATEGORIES: (categoryId: string) => `/delivery/support/categories/${categoryId}/subcategories`,
    CREATE_TICKET: '/delivery/support/tickets/create',
    TICKETS: '/delivery/support/tickets',
    TICKET_DETAIL: (ticketId: string) => `/delivery/support/tickets/${ticketId}`,
  },

  // ─── Return Requests ───────────────────────────────────────────────────────
  RETURNS: {
    LIST: '/delivery/returns',
    DETAIL: (returnId: string) => `/delivery/returns/${returnId}`,
    PROCESS: (returnId: string) => `/delivery/returns/${returnId}/process`,
  },

  // ─── Bank Verification ──────────────────────────────────────────────────────
  VERIFICATION: {
    BANK_ACCOUNT: '/delivery/verify/bank-account',
  },

  // ─── Settings ──────────────────────────────────────────────────────────────
  SETTINGS: {
    GET: '/delivery/settings',
    UPDATE: '/delivery/settings',
  },

  // ─── Analytics ─────────────────────────────────────────────────────────────
  ANALYTICS: {
    UPDATE_WORKING_HOURS: '/delivery/analytics/working-hours',
    UPDATE_DISTANCE: '/delivery/analytics/update-distance',
  },

  // ─── External APIs ─────────────────────────────────────────────────────────
  EXTERNAL: {
    GOOGLE_GEOCODE: 'https://maps.googleapis.com/maps/api/geocode/json',
    GOOGLE_PLACES: 'https://maps.googleapis.com/maps/api/place/autocomplete/json',
    IDFY_CREATE_TASK: 'https://eve.idfy.com/v3/tasks/async',
    IDFY_GET_TASK: (taskId: string) => `https://eve.idfy.com/v3/tasks?request_id=${taskId}`,
  },
} as const;

export { BASE_URL };
export default API_ENDPOINTS;
