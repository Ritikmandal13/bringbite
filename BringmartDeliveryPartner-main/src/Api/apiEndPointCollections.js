// API Endpoint Collections
export const API_ENDPOINTS = {

  /* Location Endpoints */
  GET_CITIES: 'cities',

  // Auth endpoints
  LOGIN: 'login',
  REGISTER: '/auth/register',
  VERIFY_OTP: '/auth/verify-otp',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',

  // User endpoints
  USER_PROFILE: '/user/profile',
  UPDATE_PROFILE: '/user/profile/update',
  UPLOAD_AVATAR: '/user/avatar/upload',

  // Location endpoints
  CURRENT_LOCATION: '/location/current',
  GET_CITY_FROM_COORDS: '/location/city-from-coordinates',

  // Delivery endpoints
  DELIVERY_BOY_REGISTER: 'register',
  DELIVERY_BOY_LOGIN: 'mobile-login',
  DELIVERY_BOY_LOGOUT: 'logout',
  DELIVERY_BOY_EDIT: 'delivery_boys/edit/{deliveryBoyId}',
  DELIVERY_BOY_UPDATE: 'profile/update',
  PAN_CREATE_TASK: 'idfy-verification/pan/create-task',
  PAN_GET_TASK: 'idfy-verification/pan/get-task',
  DL_CREATE_TASK: 'idfy-verification/driving-licenses/create-task',
  DL_GET_TASK: 'idfy-verification/driving-licenses/get-task',
  RC_CREATE_TASK: 'idfy-verification/rc/create-task',
  RC_GET_TASK: 'idfy-verification/rc/get-task',
  BANK_CREATE_TASK: 'idfy-verification/bank-account/create-task',
  BANK_GET_TASK: 'idfy-verification/bank-account/get-task',

  /* Dashboard endpoints */
  DASHBOARD: 'dashboard',
  CANCELLED_ORDERS: 'orders',
  TOTAL_TRIPS: 'orders',
  TOTAL_HOURS: 'hours',
  WORKING_HOURS: 'analytics/working-hours',
  TODAYS_DASHBOARD_STATS: 'dashboard/today-summary',
  DAILY_PERFORMANCE: 'dashboard/daily-performance',

  /* Gig Endpoints */
  AVAILABLE_GIGS: 'delivery_boy_gigs_booking/available',
  MY_GIGS: 'delivery_boy_gigs_booking/my-bookings',
  BOOK_GIG: 'delivery_boy_gigs_booking/book',
  CANCEL_GIG_BOOKING: 'gigs/cancel-booking', 

  /* Header endpoints */
  TOGGLE_STATUS: 'status/toggle-online',
  ONLINE_STATUS: 'status/online-status',

  /* Location endpoints */
  CURRENT_LOCATION: 'update-location',

  /* Orders endpoints */
  ORDER_REQUEST: 'order-requests',
  ACCEPT_ORDER: 'order-requests/:orderId/accept',
  REACH_DESTINATION: 'active-orders/:orderId/reached-seller',
  ORDER_PICKUP: 'active-orders/:orderId/pickup',
  REACHED_CUSTOMER: 'active-orders/:orderId/reached-customer',
  PRODUCT_VERIFICATION: 'active-orders/:orderId/upload-defects',
  GENERATE_QR_CODE: 'active-orders/:orderId/generate-qr',
  VERIFY_QR_PAYMENT: 'active-orders/:orderId/check-qr-payment',
  QR_PAYMENT_COMPLETE: 'active-orders/:orderId/complete',
  COMPLETE_ORDER: 'active-orders/:orderId/complete',
  REJECT_ORDER: 'order-requests/:orderId/reject',
  ACTIVE_ORDER_DETAILS: 'active-orders/:orderId/details',
  GET_ORDERS: 'orders',
  DISTANCE_TRAVELED: 'analytics/update-distance',
  ORDERS_SUMMARY: 'orders/summary',
  
  /* Live Tracking endpoints */
  LIVE_TRACKING: 'manage_live_tracking',

  /* Withdrawal endpoints */
  WITHDRAWAL_REQUEST: 'withdrawal_requests/add',
  GET_TOTAL_BALANCE: 'withdrawal_requests/get',


  /* Earnings endpoints */
  TOTAL_EARNINGS: 'dashboard/total-earnings',
  TRANSACTIONS: 'dashboard/transactions',
  EARNINGS_DATA: 'dashboard/earnings',
  EARNINGS_CHART: 'dashboard/earnings-chart',
  EARNINGS_HISTORY: 'dashboard/earnings-history',

  /* Trips details endpoints */
  DAILY_TRIPS_SUMMARY: 'trips/daily',
  WEEKLY_TRIPS_SUMMARY: 'trips/weekly',
  MONTHLY_TRIPS_SUMMARY: 'trips/monthly',  
  REACHED_SELLER_TRIP: 'active-orders/:orderId/reached-seller',
  PICKUP_TRIP: 'active-orders/:orderId/pickup',
  REACHED_CUSTOMER_TRIP: 'active-orders/:orderId/reached-customer',
  TRIP_DETAILS: 'trips/detail',

  /* Acount details endpoints */
  ACCOUNT_DELETE: 'account/delete',


  /* Cash information endpoints */
  CASH_INFORMATION: 'payment/cash-info',
  CASH_CREATE_ORDER: 'payment/create-order',
  VERIFY_PAYMENT: 'payment/verify',
  DEPOSIT_HISTORY: 'payment/history',


  /* Settings endpoints */
  SETTINGS: 'settings',

  // Notifications
  NOTIFICATIONS: 'get_top_notifications',
  NOTIFICATION_READ: 'notification_read',

  /* Return Requests endpoints */
  RETURN_REQUESTS: 'return-requests',
  RETURN_REQUEST_DETAILS: 'return-requests/:id/details',
  PROCESS_RETURN_REQUEST: 'return-requests/process',

  /* Support endpoints */
  SUPPORT_CATEGORIES: 'support-tickets/categories/main',
  SUPPORT_SUBCATEGORIES: 'support-tickets/categories/:categoryId/subcategories',
  SUPPORT_TICKET_CREATE: 'support-tickets/create',
  SUPPORT_TICKETS: 'support-tickets',
  SUPPORT_TICKET_DETAILS: 'support-tickets/:ticketId',
};

// External API endpoints
export const EXTERNAL_API_ENDPOINTS = {
  GOOGLE_GEOCODING: 'https://maps.googleapis.com/maps/api/geocode/json',
  GOOGLE_PLACES: 'https://maps.googleapis.com/maps/api/place',
};

export default API_ENDPOINTS;
