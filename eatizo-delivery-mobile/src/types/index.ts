export interface User {
  id: string;
  fullName: string;
  name?: string;
  phone: string;
  email?: string;
  avatar?: string;
  isAvailable: boolean;
  isVerified?: boolean;
  rating?: number;
  vehicleType?: string;
  vehicleNumber?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  restaurant: Restaurant;
  customer: Customer;
  customerName?: string;
  deliveryAddress?: string;
  deliveryLat?: number | null;
  deliveryLng?: number | null;
  items: OrderItem[];
  totalAmount: number;
  deliveryEarningAmount?: number;
  status: OrderStatus;
  deliveryStatus?: string;
  createdAt: string;
  deliveredAt?: string;
}

export interface Restaurant {
  id: string;
  name: string;
  businessName?: string;
  address: string;
  city?: string;
  latitude?: number | null;
  longitude?: number | null;
  coordinates?: {
    lat: number;
    lng: number;
  };
  phone: string;
}

export interface Customer {
  id: string;
  name: string;
  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  phone: string;
}

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

export type OrderStatus = 
  | 'PENDING' 
  | 'ACCEPTED' 
  | 'PREPARING' 
  | 'PICKED_UP' 
  | 'DELIVERED' 
  | 'CANCELLED'
  | 'ASSIGNED';

export interface Stats {
  totalDeliveries: number;
  totalEarnings: number;
  rating: number;
}

export interface Earnings {
  today: number;
  week: number;
  month: number;
  todayDeliveries: number;
  weekDeliveries: number;
  monthDeliveries: number;
}

export interface PerformanceStats {
  overview: {
    totalDeliveries: number;
    totalEarnings: number;
    avgPerDelivery: number;
    rating: number;
    totalRatings: number;
    memberSince: string;
  };
  performance: {
    completionRate: number;
    deliveredCount: number;
    weekDeliveries: number;
  };
  tier: {
    current: string;
    next: string;
    progress: number;
    target: number;
  };
  chart: {
    weekTotal: number;
    last7Days: Array<{
      day: string;
      count: number;
    }>;
  };
}
