// ─── Mock Data: Orders ─────────────────────────────────────────────────────────
// Shapes match exactly what the REST API will return.
// Swap the data source when the backend is ready — components stay the same.
// ────────────────────────────────────────────────────────────────────────────────

// ─── Types ────────────────────────────────────────────────────────────────────

export type PaymentType = 'COD' | 'PREPAID';

export type OrderStep =
  | 'heading_to_restaurant'
  | 'reached_restaurant'
  | 'picking_up'
  | 'heading_to_customer'
  | 'reached_customer'
  | 'completing';

export type OrderHistoryStatus =
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURNED'
  | 'FAILED';

export interface OrderItem {
  itemId: string;
  name: string;
  quantity: number;
  price: number;
  imageUrl: string | null;
}

export interface OrderEarnings {
  total: number;
  basePay: number;
  distancePay: number;
  tip: number;
  surge: number;
}

export interface OrderRestaurant {
  restaurantId: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  phone: string;
  imageUrl: string | null;
}

export interface OrderCustomer {
  customerId: string;
  name: string;
  phone: string;
  area: string;
  address: string;
  latitude: number;
  longitude: number;
}

export interface AvailableOrder {
  orderId: string;
  restaurant: OrderRestaurant;
  customer: OrderCustomer;
  items: OrderItem[];
  orderTotal: number;
  paymentType: PaymentType;
  earnings: OrderEarnings;
  distanceToRestaurant: number;
  distanceToCustomer: number;
  estimatedPickupTime: number;
  estimatedDeliveryTime: number;
  expiresInSeconds: number;
  createdAt: string;
}

export interface ActiveOrder extends AvailableOrder {
  currentStep: OrderStep;
  sellerOtp: string;
  acceptedAt: string;
  pickedUpAt: string | null;
  deliveredAt: string | null;
}

export interface CompletedOrder {
  orderId: string;
  restaurant: OrderRestaurant;
  customer: OrderCustomer;
  items: OrderItem[];
  orderTotal: number;
  paymentType: PaymentType;
  earnings: OrderEarnings;
  status: OrderHistoryStatus;
  distanceTravelled: number;
  acceptedAt: string;
  pickedUpAt: string;
  deliveredAt: string;
  duration: number; // minutes
  rating: number | null;
  feedback: string | null;
}

export interface SellerOtpVerification {
  orderId: string;
  sellerOtp: string;
  isVerified: boolean;
  verifiedAt: string | null;
}

export interface QrPaymentResponse {
  orderId: string;
  qrCodeBase64: string;
  paymentAmount: number;
  expiresAt: string;
  paymentStatus: 'pending' | 'verified' | 'expired';
}

// ─── API Response Wrappers ────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const now = new Date();
const isoNow = now.toISOString();
const minutesAgo = (m: number) => new Date(now.getTime() - m * 60000).toISOString();
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600000).toISOString();
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();

// ── Available Orders ────────────────────────────────────────────────────────

export const MOCK_AVAILABLE_ORDERS: ApiResponse<AvailableOrder[]> = {
  success: true,
  message: 'Available orders fetched successfully',
  data: [
    {
      orderId: 'ORD-20260422-001',
      restaurant: {
        restaurantId: 'REST-001',
        name: 'Goodluck Cafe',
        address: 'FC Road, Deccan Gymkhana, Pune 411004',
        latitude: 18.516726,
        longitude: 73.841026,
        phone: '+919876543210',
        imageUrl: null,
      },
      customer: {
        customerId: 'CUST-001',
        name: 'Karan Mehta',
        phone: '+91****6789',
        area: 'Kothrud',
        address: 'B-201, Swapnapurti Society, Kothrud, Pune',
        latitude: 18.5074,
        longitude: 73.8197,
      },
      items: [
        { itemId: 'ITEM-001', name: 'Bun Maska', quantity: 2, price: 60, imageUrl: null },
        { itemId: 'ITEM-002', name: 'Irani Chai', quantity: 2, price: 40, imageUrl: null },
        { itemId: 'ITEM-003', name: 'Cheese Omelette', quantity: 1, price: 120, imageUrl: null },
      ],
      orderTotal: 320,
      paymentType: 'PREPAID',
      earnings: { total: 65, basePay: 30, distancePay: 25, tip: 10, surge: 0 },
      distanceToRestaurant: 1.2,
      distanceToCustomer: 3.8,
      estimatedPickupTime: 5,
      estimatedDeliveryTime: 18,
      expiresInSeconds: 30,
      createdAt: minutesAgo(1),
    },
    {
      orderId: 'ORD-20260422-002',
      restaurant: {
        restaurantId: 'REST-002',
        name: 'Vaishali Restaurant',
        address: 'FC Road, near Garware Bridge, Pune 411004',
        latitude: 18.5196,
        longitude: 73.8411,
        phone: '+919876543211',
        imageUrl: null,
      },
      customer: {
        customerId: 'CUST-002',
        name: 'Priya Sharma',
        phone: '+91****4321',
        area: 'Aundh',
        address: 'D-15, Parihar Chowk, Aundh, Pune',
        latitude: 18.5590,
        longitude: 73.8077,
      },
      items: [
        { itemId: 'ITEM-004', name: 'Masala Dosa', quantity: 1, price: 150, imageUrl: null },
        { itemId: 'ITEM-005', name: 'Filter Coffee', quantity: 2, price: 60, imageUrl: null },
        { itemId: 'ITEM-006', name: 'Upma', quantity: 1, price: 100, imageUrl: null },
      ],
      orderTotal: 370,
      paymentType: 'COD',
      earnings: { total: 78, basePay: 35, distancePay: 33, tip: 0, surge: 10 },
      distanceToRestaurant: 0.8,
      distanceToCustomer: 5.2,
      estimatedPickupTime: 3,
      estimatedDeliveryTime: 22,
      expiresInSeconds: 30,
      createdAt: minutesAgo(2),
    },
    {
      orderId: 'ORD-20260422-003',
      restaurant: {
        restaurantId: 'REST-003',
        name: 'Marzorin Bakery',
        address: 'MG Road, Camp, Pune 411001',
        latitude: 18.5174,
        longitude: 73.8750,
        phone: '+919876543212',
        imageUrl: null,
      },
      customer: {
        customerId: 'CUST-003',
        name: 'Rohan Kulkarni',
        phone: '+91****9876',
        area: 'Koregaon Park',
        address: 'Lane 7, North Main Road, Koregaon Park, Pune',
        latitude: 18.5362,
        longitude: 73.8935,
      },
      items: [
        { itemId: 'ITEM-007', name: 'Chicken Puff', quantity: 3, price: 50, imageUrl: null },
        { itemId: 'ITEM-008', name: 'Cold Coffee', quantity: 1, price: 120, imageUrl: null },
      ],
      orderTotal: 270,
      paymentType: 'PREPAID',
      earnings: { total: 55, basePay: 30, distancePay: 20, tip: 5, surge: 0 },
      distanceToRestaurant: 2.1,
      distanceToCustomer: 2.4,
      estimatedPickupTime: 8,
      estimatedDeliveryTime: 15,
      expiresInSeconds: 30,
      createdAt: minutesAgo(0),
    },
  ],
};

// ── Active Order ─────────────────────────────────────────────────────────────

export const MOCK_ACTIVE_ORDER: ApiResponse<ActiveOrder> = {
  success: true,
  message: 'Active order fetched successfully',
  data: {
    ...MOCK_AVAILABLE_ORDERS.data[0],
    currentStep: 'heading_to_restaurant',
    sellerOtp: '4827',
    acceptedAt: minutesAgo(3),
    pickedUpAt: null,
    deliveredAt: null,
  },
};

// ── Completed Orders ─────────────────────────────────────────────────────────

export const MOCK_COMPLETED_ORDERS: PaginatedResponse<CompletedOrder> = {
  success: true,
  message: 'Order history fetched successfully',
  data: [
    {
      orderId: 'ORD-20260421-010',
      restaurant: {
        restaurantId: 'REST-004',
        name: 'Pizza Hut',
        address: 'JM Road, Shivajinagar, Pune',
        latitude: 18.5308, longitude: 73.8475,
        phone: '+919800000001', imageUrl: null,
      },
      customer: {
        customerId: 'CUST-010', name: 'Amit Deshmukh',
        phone: '+91****1111', area: 'Deccan',
        address: 'Near Sambhaji Park, Deccan, Pune',
        latitude: 18.5183, longitude: 73.8406,
      },
      items: [
        { itemId: 'ITEM-010', name: 'Margherita Pizza', quantity: 1, price: 299, imageUrl: null },
        { itemId: 'ITEM-011', name: 'Garlic Bread', quantity: 1, price: 149, imageUrl: null },
      ],
      orderTotal: 448, paymentType: 'PREPAID',
      earnings: { total: 52, basePay: 30, distancePay: 15, tip: 7, surge: 0 },
      status: 'DELIVERED', distanceTravelled: 3.2,
      acceptedAt: hoursAgo(3), pickedUpAt: hoursAgo(2.8), deliveredAt: hoursAgo(2.5),
      duration: 18, rating: 5, feedback: 'Very fast delivery!',
    },
    {
      orderId: 'ORD-20260421-009',
      restaurant: {
        restaurantId: 'REST-005', name: 'Burger King',
        address: 'Phoenix Mall, Viman Nagar, Pune',
        latitude: 18.5679, longitude: 73.9143,
        phone: '+919800000002', imageUrl: null,
      },
      customer: {
        customerId: 'CUST-011', name: 'Sneha Patil',
        phone: '+91****2222', area: 'Kalyani Nagar',
        address: 'Gera World, Kalyani Nagar, Pune',
        latitude: 18.5505, longitude: 73.9018,
      },
      items: [
        { itemId: 'ITEM-012', name: 'Whopper Meal', quantity: 2, price: 259, imageUrl: null },
      ],
      orderTotal: 518, paymentType: 'COD',
      earnings: { total: 45, basePay: 30, distancePay: 10, tip: 0, surge: 5 },
      status: 'DELIVERED', distanceTravelled: 2.8,
      acceptedAt: hoursAgo(5), pickedUpAt: hoursAgo(4.7), deliveredAt: hoursAgo(4.4),
      duration: 22, rating: 4, feedback: null,
    },
    {
      orderId: 'ORD-20260420-008',
      restaurant: {
        restaurantId: 'REST-006', name: 'KFC',
        address: 'Magarpatta City, Hadapsar, Pune',
        latitude: 18.5127, longitude: 73.9273,
        phone: '+919800000003', imageUrl: null,
      },
      customer: {
        customerId: 'CUST-012', name: 'Vikram Joshi',
        phone: '+91****3333', area: 'Hadapsar',
        address: 'Amanora Park Town, Hadapsar, Pune',
        latitude: 18.5158, longitude: 73.9342,
      },
      items: [
        { itemId: 'ITEM-013', name: 'Zinger Burger', quantity: 1, price: 219, imageUrl: null },
        { itemId: 'ITEM-014', name: 'Hot Wings (6pc)', quantity: 1, price: 199, imageUrl: null },
        { itemId: 'ITEM-015', name: 'Pepsi Large', quantity: 2, price: 80, imageUrl: null },
      ],
      orderTotal: 578, paymentType: 'PREPAID',
      earnings: { total: 40, basePay: 25, distancePay: 10, tip: 5, surge: 0 },
      status: 'DELIVERED', distanceTravelled: 1.5,
      acceptedAt: daysAgo(1), pickedUpAt: daysAgo(0.98), deliveredAt: daysAgo(0.96),
      duration: 14, rating: 5, feedback: 'Excellent service!',
    },
    {
      orderId: 'ORD-20260420-007',
      restaurant: {
        restaurantId: 'REST-007', name: 'Dominos',
        address: 'Baner Road, Baner, Pune',
        latitude: 18.5596, longitude: 73.7870,
        phone: '+919800000004', imageUrl: null,
      },
      customer: {
        customerId: 'CUST-013', name: 'Neha Kapoor',
        phone: '+91****4444', area: 'Balewadi',
        address: 'Blue Ridge Township, Balewadi, Pune',
        latitude: 18.5714, longitude: 73.7714,
      },
      items: [
        { itemId: 'ITEM-016', name: 'Farmhouse Pizza (L)', quantity: 1, price: 499, imageUrl: null },
      ],
      orderTotal: 499, paymentType: 'PREPAID',
      earnings: { total: 58, basePay: 30, distancePay: 20, tip: 0, surge: 8 },
      status: 'CANCELLED', distanceTravelled: 0.5,
      acceptedAt: daysAgo(1.5), pickedUpAt: daysAgo(1.5), deliveredAt: daysAgo(1.48),
      duration: 0, rating: null, feedback: 'Customer cancelled after pickup',
    },
    {
      orderId: 'ORD-20260419-006',
      restaurant: {
        restaurantId: 'REST-008', name: 'Starbucks',
        address: 'Koregaon Park, Pune',
        latitude: 18.5362, longitude: 73.8935,
        phone: '+919800000005', imageUrl: null,
      },
      customer: {
        customerId: 'CUST-014', name: 'Arjun Reddy',
        phone: '+91****5555', area: 'Mundhwa',
        address: 'World Trade Center, Mundhwa, Pune',
        latitude: 18.5329, longitude: 73.9180,
      },
      items: [
        { itemId: 'ITEM-017', name: 'Caramel Frappuccino', quantity: 2, price: 395, imageUrl: null },
        { itemId: 'ITEM-018', name: 'Blueberry Muffin', quantity: 1, price: 275, imageUrl: null },
      ],
      orderTotal: 1065, paymentType: 'PREPAID',
      earnings: { total: 72, basePay: 35, distancePay: 27, tip: 10, surge: 0 },
      status: 'DELIVERED', distanceTravelled: 4.1,
      acceptedAt: daysAgo(2), pickedUpAt: daysAgo(1.98), deliveredAt: daysAgo(1.95),
      duration: 25, rating: 5, feedback: 'Great job!',
    },
  ],
  pagination: {
    page: 1,
    limit: 20,
    total: 5,
    totalPages: 1,
    hasMore: false,
  },
};

// ── Order Detail ─────────────────────────────────────────────────────────────

export const MOCK_ORDER_DETAIL: ApiResponse<CompletedOrder> = {
  success: true,
  message: 'Order details fetched successfully',
  data: MOCK_COMPLETED_ORDERS.data[0],
};

// ── Seller OTP Verification ──────────────────────────────────────────────────

export const MOCK_SELLER_OTP_VERIFICATION: ApiResponse<SellerOtpVerification> = {
  success: true,
  message: 'Seller OTP verified successfully',
  data: {
    orderId: 'ORD-20260422-001',
    sellerOtp: '4827',
    isVerified: true,
    verifiedAt: isoNow,
  },
};

// ── QR Code Generation ───────────────────────────────────────────────────────

export const MOCK_QR_PAYMENT: ApiResponse<QrPaymentResponse> = {
  success: true,
  message: 'QR code generated successfully',
  data: {
    orderId: 'ORD-20260422-001',
    qrCodeBase64: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    paymentAmount: 320,
    expiresAt: new Date(now.getTime() + 10 * 60000).toISOString(),
    paymentStatus: 'pending',
  },
};

// ── Accept Order Response ────────────────────────────────────────────────────

export const MOCK_ACCEPT_ORDER_RESPONSE: ApiResponse<ActiveOrder> = {
  success: true,
  message: 'Order accepted successfully',
  data: MOCK_ACTIVE_ORDER.data,
};

// ── Reject Order Response ────────────────────────────────────────────────────

export const MOCK_REJECT_ORDER_RESPONSE: ApiResponse<{ orderId: string }> = {
  success: true,
  message: 'Order rejected',
  data: { orderId: 'ORD-20260422-001' },
};

// ── Complete Order Response ──────────────────────────────────────────────────

export const MOCK_COMPLETE_ORDER_RESPONSE: ApiResponse<{
  orderId: string;
  earnings: OrderEarnings;
  totalDeliveries: number;
  newRating: number;
}> = {
  success: true,
  message: 'Order completed successfully! Earnings added to your balance.',
  data: {
    orderId: 'ORD-20260422-001',
    earnings: { total: 65, basePay: 30, distancePay: 25, tip: 10, surge: 0 },
    totalDeliveries: 155,
    newRating: 4.82,
  },
};
