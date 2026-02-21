import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  items: {
    id: string;
    name: string;
    quantity: number;
    price: number;
  }[];
  total: number;
  status: 'pending' | 'accepted' | 'preparing' | 'ready' | 'picked_up' | 'delivered' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'refunded';
  orderType: 'delivery' | 'pickup';
  address?: string;
  orderTime: string;
  estimatedTime?: string;
  specialInstructions?: string;
}

interface OrderState {
  orders: Order[];
  activeOrders: Order[];
  completedOrders: Order[];
  selectedOrder: Order | null;
}

const mockOrders: Order[] = [
  {
    id: '1',
    orderNumber: '#ORD-1001',
    customerName: 'Rahul Sharma',
    customerPhone: '+91 9876543210',
    items: [
      { id: '1', name: 'Paneer Butter Masala', quantity: 2, price: 280 },
      { id: '2', name: 'Garlic Naan', quantity: 4, price: 40 },
    ],
    total: 720,
    status: 'pending',
    paymentStatus: 'paid',
    orderType: 'delivery',
    address: 'Sector 45, Building 4B, Room 302',
    orderTime: new Date().toISOString(),
    specialInstructions: 'Less spicy please',
  },
  {
    id: '2',
    orderNumber: '#ORD-1002',
    customerName: 'Priya Singh',
    customerPhone: '+91 9876543211',
    items: [
      { id: '3', name: 'Chicken Biryani', quantity: 1, price: 320 },
      { id: '4', name: 'Raita', quantity: 1, price: 60 },
    ],
    total: 380,
    status: 'preparing',
    paymentStatus: 'paid',
    orderType: 'delivery',
    address: 'Sector 50, Tower A, Flat 501',
    orderTime: new Date(Date.now() - 15 * 60000).toISOString(),
    estimatedTime: '25 mins',
  },
];

const initialState: OrderState = {
  orders: mockOrders,
  activeOrders: mockOrders.filter(o => !['delivered', 'cancelled'].includes(o.status)),
  completedOrders: [],
  selectedOrder: null,
};

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    addOrder: (state, action: PayloadAction<Order>) => {
      state.orders.unshift(action.payload);
      state.activeOrders.unshift(action.payload);
    },
    updateOrderStatus: (state, action: PayloadAction<{ orderId: string; status: Order['status'] }>) => {
      const order = state.orders.find(o => o.id === action.payload.orderId);
      if (order) {
        order.status = action.payload.status;
        
        if (['delivered', 'cancelled'].includes(action.payload.status)) {
          state.activeOrders = state.activeOrders.filter(o => o.id !== action.payload.orderId);
          state.completedOrders.unshift(order);
        }
      }
    },
    selectOrder: (state, action: PayloadAction<string | null>) => {
      state.selectedOrder = action.payload 
        ? state.orders.find(o => o.id === action.payload) || null
        : null;
    },
    updateEstimatedTime: (state, action: PayloadAction<{ orderId: string; time: string }>) => {
      const order = state.orders.find(o => o.id === action.payload.orderId);
      if (order) {
        order.estimatedTime = action.payload.time;
      }
    },
  },
});

export const { addOrder, updateOrderStatus, selectOrder, updateEstimatedTime } = orderSlice.actions;
export default orderSlice.reducer;
