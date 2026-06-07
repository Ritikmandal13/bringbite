export interface OrderItem {
  qty: number;
  name: string;
  price: number;
}

export interface Order {
  id: string; // Real DB ID for API calls
  sl: number;
  orderNumber: string;
  date: string;
  customer: string;
  phone: string;
  restaurant: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  deliveryCharge: number;
  platformFee: number;
  totalAmount: number;
  paymentPending: boolean;
  paymentType: string;
  paymentStatus: string;
  orderStatus: string;
  deliveryType: string;
  cancelReason: string | null;
}
