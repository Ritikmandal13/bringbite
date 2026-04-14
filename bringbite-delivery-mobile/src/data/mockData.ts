// ─── Mock Data for BringBite Delivery Partner App ─────────────────────────────
// All mock data is structured to match the shape of what real API responses
// would return. Replace these with actual API calls when backend is ready.
// ─────────────────────────────────────────────────────────────────────────────

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TodayPerformanceStats {
  earnings: number;
  deliveries: number;
  hoursOnline: number;
  rating: number;
}

export interface OrderRequest {
  id: string;
  restaurant: {
    id: string;
    name: string;
    image?: string;
    address: string;
    coordinates: {
      latitude: number;
      longitude: number;
    };
  };
  customer: {
    firstName: string;
    deliveryArea: string;
    address: string;
    coordinates: {
      latitude: number;
      longitude: number;
    };
    maskedPhone?: string;
  };
  items: {
    name: string;
    quantity: number;
  }[];
  distanceToRestaurant: number;   // in km
  distanceToCustomer: number;     // in km
  estimatedPickupTime: number;    // in minutes
  estimatedDeliveryTime: number;  // total trip time in minutes
  earning: {
    total: number;
    basePay: number;
    distancePay: number;
    tip?: number;
  };
  pickupOtp: string;              // 4-digit OTP for restaurant pickup
  expiresInSeconds: number;       // Countdown timer for accepting
  createdAt: string;
}

export interface ActiveDelivery {
  id: string;
  currentStep: 'heading_to_restaurant' | 'picking_up' | 'delivering';
  order: OrderRequest;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

// TODO: Replace with GET /delivery/stats/today API call
export const MOCK_TODAY_STATS: TodayPerformanceStats = {
  earnings: 0,
  deliveries: 0,
  hoursOnline: 0,
  rating: 0.0,
};

export const MOCK_ORDER_REQUEST: OrderRequest = {
  id: 'ORD-20260412-001',
  restaurant: {
    id: 'REST-001',
    name: 'Goodluck Cafe',
    image: undefined,
    address: 'FC Road, Deccan Gymkhana, Pune, MH 411004',
    coordinates: {
      latitude: 18.516726,
      longitude: 73.841026,
    },
  },
  customer: {
    firstName: 'Karan',
    deliveryArea: 'Kothrud, Pune',
    address: 'B-201, Swapnapurti Soc, Kothrud, Pune',
    coordinates: {
      latitude: 18.5074,
      longitude: 73.8197,
    },
    maskedPhone: '+91 ****6789',
  },
  items: [
    { name: 'Bun Maska', quantity: 2 },
    { name: 'Irani Chai', quantity: 2 },
    { name: 'Cheese Omelette', quantity: 1 },
  ],
  distanceToRestaurant: 1.2,
  distanceToCustomer: 3.8,
  estimatedPickupTime: 5,
  estimatedDeliveryTime: 18,
  earning: {
    total: 65,
    basePay: 35,
    distancePay: 30,
    tip: 0,
  },
  pickupOtp: '4827',
  expiresInSeconds: 30,
  createdAt: new Date().toISOString(),
};

// TODO: Replace with GET /delivery/orders/active API call
export const MOCK_ACTIVE_DELIVERY: ActiveDelivery = {
  id: 'DEL-20260412-001',
  currentStep: 'heading_to_restaurant',
  order: MOCK_ORDER_REQUEST,
};
