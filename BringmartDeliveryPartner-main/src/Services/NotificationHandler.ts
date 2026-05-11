import { AppState, AppStateStatus } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ToastService } from '../Utils/ToastService';

interface OrderData {
  id: number;
  order_id: number;
  status: string;
  expires_at: string;
  distance_to_user: number;
  distance_to_seller: number;
  seller_info: {
    id: number;
    name: string;
    store_name: string;
    mobile: string;
    address: string;
    latitude: string;
    longitude: string;
  };
  order: {
    id: number;
    orders_id: string;
    final_total: number;
    delivery_charge: number;
    address: string;
    latitude: string;
    longitude: string;
    delivery_time: string;
    order_note?: string;
    user: {
      id: number;
      name: string;
      mobile: string;
      country_code: string;
    };
    items_count: number;
    items: Array<{
      product_name: string;
      variant_name: string;
      quantity: number;
      price: number;
      sub_total: number;
    }>;
  };
}

class NotificationHandler {
  private static instance: NotificationHandler;
  private pendingOrder: OrderData | null = null;
  private onOrderReceived: ((order: OrderData) => void) | null = null;
  private appStateSubscription: any = null;

  private constructor() {    
    this.setupAppStateListener();
  }

  public static getInstance(): NotificationHandler {
    if (!NotificationHandler.instance) {
      NotificationHandler.instance = new NotificationHandler();
    }
    return NotificationHandler.instance;
  }
  

  /**
   * Setup app state listener
   */
  private setupAppStateListener(): void {
    this.appStateSubscription = AppState.addEventListener('change', this.handleAppStateChange);
  }

  /**
   * Handle app state changes
   */
  private handleAppStateChange = async (nextAppState: AppStateStatus): Promise<void> => {
    if (nextAppState === 'active') {
      // App came to foreground, check for pending orders
      try {
        const pendingOrderData = await AsyncStorage.getItem('pending_order');
        if (pendingOrderData && this.onOrderReceived) {
          const orderData = JSON.parse(pendingOrderData) as OrderData;         
          this.onOrderReceived(orderData);
          await AsyncStorage.removeItem('pending_order');
        }
      } catch (error) {
        ToastService.showError('Error checking pending orders');
      }
    }
  };

  /**
   * Handle order notification
   */
  private handleOrderNotification(orderData: OrderData): void {  
    
    if (AppState.currentState === 'active') {
      // App is in foreground, show modal immediately
      if (this.onOrderReceived) {
        this.onOrderReceived(orderData);
      }
    } else {
      // App is in background, store for when app comes to foreground
      this.pendingOrder = orderData;   
    }
  }

  /**
   * Set callback for when order is received
   */
  public setOrderReceivedCallback(callback: (order: OrderData) => void): void {
    this.onOrderReceived = callback;
  }

  /**
   * Clear pending order
   */
  public clearPendingOrder(): void {
    this.pendingOrder = null;
  }

  /**
   * Check if there's a pending order
   */
  public hasPendingOrder(): boolean {
    return this.pendingOrder !== null;
  }

  /**
   * Get pending order
   */
  public getPendingOrder(): OrderData | null {
    return this.pendingOrder;
  }

  /**
   * Clean up resources
   */
  public destroy(): void {
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
    }
    this.pendingOrder = null;
    this.onOrderReceived = null;
  }
}

// Export singleton instance
const notificationHandler = NotificationHandler.getInstance();
export default notificationHandler;
