import AsyncStorage from '@react-native-async-storage/async-storage';
import { ToastService } from '../Utils/ToastService';

export interface ReachedStoreData {
  seller_otp: string;
  seller_info: {
    id: number;
    name: string;
    store_name: string;
    mobile: string;
    address: string;
  };
  items: Array<{
    id: number;
    product_name: string;
    variant_name: string;
    image: string;
    quantity: number;
    price: number;
    sub_total: number;
    payment_method?: string;
  }>;
  payment_method?: string;
  order_totals?: {
    sub_total: number;
    delivery_charge: number;
    handling_fee: number;
    handling_fee_gst: number;
    total_handling_fee: number;
    small_cart_charge: number;
    promo_discount: number;
    total: number;
  };
}

const REACHED_STORE_STORAGE_KEY = 'reached_store_orders';

class ReachedStoreService {
  // Save reached store order data
  static async saveReachedStoreOrder(orderId: number, data: ReachedStoreData): Promise<void> {
    try {
      const existingData = await this.getAllReachedStoreOrders();
      const updatedData = {
        ...existingData,
        [orderId.toString()]: {
          status: 'reached_store',
          data,
          reachedAt: new Date().toISOString(),
        },
      };
      
      await AsyncStorage.setItem(REACHED_STORE_STORAGE_KEY, JSON.stringify(updatedData));
    } catch (error) {
      ToastService.showError('Error saving reached store order');
      throw error;
    }
  }

  // Get all reached store orders
  static async getAllReachedStoreOrders(): Promise<Record<string, { status: string; data: ReachedStoreData; reachedAt: string }>> {
    try {
      const data = await AsyncStorage.getItem(REACHED_STORE_STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
      return {};
    } catch (error) {
      ToastService.showError('Error getting reached store orders');
      return {};
    }
  }

  // Get specific reached store order data
  static async getReachedStoreOrder(orderId: number): Promise<{ status: string; data: ReachedStoreData; reachedAt: string } | null> {
    try {
      const allData = await this.getAllReachedStoreOrders();
      return allData[orderId.toString()] || null;
    } catch (error) {
      ToastService.showError('Error getting reached store order');
      return null;
    }
  }

  // Check if order has reached store
  static async hasReachedStore(orderId: number): Promise<boolean> {
    try {
      const orderData = await this.getReachedStoreOrder(orderId);
      return orderData !== null && orderData.status === 'reached_store';
    } catch (error) {
      ToastService.showError('Error checking reached store status');
      return false;
    }
  }

  // Update order status to pickup
  static async updateOrderStatusToPickup(orderId: number): Promise<void> {
    try {
      const existingData = await this.getAllReachedStoreOrders();
      const orderData = existingData[orderId.toString()];
      
      if (orderData) {
        const updatedData = {
          ...existingData,
          [orderId.toString()]: {
            ...orderData,
            status: 'pickup',
            pickedUpAt: new Date().toISOString(),
          },
        };
        
        await AsyncStorage.setItem(REACHED_STORE_STORAGE_KEY, JSON.stringify(updatedData));
      }
    } catch (error) {
      ToastService.showError('Error updating order status to pickup');
      throw error;
    }
  }

  // Check if order has been picked up
  static async hasPickedUp(orderId: number): Promise<boolean> {
    try {
      const orderData = await this.getReachedStoreOrder(orderId);
      return orderData !== null && orderData.status === 'pickup';
    } catch (error) {
      ToastService.showError('Error checking pickup status');
      return false;
    }
  }

  // Remove reached store order
  static async removeReachedStoreOrder(orderId: number): Promise<void> {
    try {
      const existingData = await this.getAllReachedStoreOrders();
      const updatedData = { ...existingData };
      delete updatedData[orderId.toString()];
      await AsyncStorage.setItem(REACHED_STORE_STORAGE_KEY, JSON.stringify(updatedData));
    } catch (error) {
      ToastService.showError('Error removing reached store order');
      throw error;
    }
  }

  // Clear all reached store orders
  static async clearAllReachedStoreOrders(): Promise<void> {
    try {
      await AsyncStorage.removeItem(REACHED_STORE_STORAGE_KEY);
    } catch (error) {
      ToastService.showError('Error clearing reached store orders');
      throw error;
    }
  }
}

export default ReachedStoreService;

