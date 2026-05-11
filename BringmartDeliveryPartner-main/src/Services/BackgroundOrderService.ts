import { AppState, AppStateStatus, Alert, Vibration } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import soundService from './SoundService';
import api from '../Api/api';
import SettingsService from './SettingsService';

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

class BackgroundOrderService {
  private static instance: BackgroundOrderService;
  private isPolling = false;
  private pollingInterval: ReturnType<typeof setInterval> | null = null;
  private lastOrderId: number | null = null;
  private token: string | null = null;
  private isOnline = false;
  private hasBookedGigs = false;
  private appStateSubscription: any = null;

  private constructor() {   
    this.setupAppStateListener();
  }

  public static getInstance(): BackgroundOrderService {
    if (!BackgroundOrderService.instance) {
      BackgroundOrderService.instance = new BackgroundOrderService();
    }
    return BackgroundOrderService.instance;
  }

  /**
   * Setup basic notifications (using Alert for now)
   */
  

  /**
   * Setup app state listener
   */
  private setupAppStateListener(): void {
    this.appStateSubscription = AppState.addEventListener('change', this.handleAppStateChange);
  }

  /**
   * Handle app state changes
   */
  private handleAppStateChange = (nextAppState: AppStateStatus): void => {    
    
    if (nextAppState === 'background' && this.isOnline && this.hasBookedGigs) {
      // App went to background, start background polling
      this.startBackgroundPolling();
    } else if (nextAppState === 'active') {
      // App came to foreground, stop background polling
      this.stopBackgroundPolling();
    }
  };

  /**
   * Start background polling for orders
   */
  public startBackgroundPolling(): void {
    if (this.isPolling) {     
      return;
    }    
    this.isPolling = true;

    // Poll every 15 seconds when app is in background
    this.pollingInterval = setInterval(async () => {
      await this.checkForNewOrders();
    }, 15000); // 15 seconds for more frequent checks in background
  }

  /**
   * Stop background polling
   */
  public stopBackgroundPolling(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
    this.isPolling = false;    
  }

  /**
   * Check for new orders
   */
  private async checkForNewOrders(): Promise<void> {
    if (!this.token || !this.isOnline || !this.hasBookedGigs) {
      return;
    }

    try {    
      
      const response = await api.deliveryAPI.orderRequest(this.token);
      
      if (response.status === 1 && response.data && response.data.length > 0) {
        const orders = response.data;
        
        // Check for new orders
        for (const order of orders) {
          if (this.lastOrderId !== order.id) {           
            this.lastOrderId = order.id;
            
            // Show notification and play sound
            await this.showOrderNotification(order);
            await this.playOrderSound();
          }
        }
      }
    } catch (error) {
      console.error('❌ Error checking orders in background:', error);
    }
  }

  /**
   * Show notification for new order
   */
  private async showOrderNotification(order: OrderData): Promise<void> {
    try {
      // Store order data for when app comes to foreground
      await AsyncStorage.setItem('pending_order', JSON.stringify(order));     
    
    } catch (error) {
      console.error('❌ Error showing notification:', error);
    }
  }

  /**
   * Play order notification sound and vibration based on settings
   */
  private async playOrderSound(): Promise<void> {
    try {      
      // Check settings
      const soundEnabled = await SettingsService.isSoundEnabled();
      const vibrationEnabled = await SettingsService.isVibrationEnabled();     

      // Play sound if enabled
      if (soundEnabled) {      
        soundService.initializeOrderNotificationSound();
        // Add delay for sound initialization
        setTimeout(() => {
          soundService.playOrderNotification();      
        }, 100);
      } 

      // Vibrate if enabled
      if (vibrationEnabled) {       
        Vibration.vibrate([400, 200, 400]);
      } 
    } catch (error) {    
      soundService.initializeOrderNotificationSound();
      setTimeout(() => {
        soundService.playOrderNotification();
      }, 100);
      Vibration.vibrate([400, 200, 400]);
    }
  }

  /**
   * Set user status and start/stop polling
   */
  public setUserStatus(token: string | null, isOnline: boolean, hasBookedGigs: boolean): void {
    this.token = token;
    this.isOnline = isOnline;
    this.hasBookedGigs = hasBookedGigs;    

    // Start background polling if user is online with booked gigs
    if (token && isOnline && hasBookedGigs) {
      this.startBackgroundPolling();
    } else {
      this.stopBackgroundPolling();
    }
  }

  /**
   * Update last order ID (to prevent duplicate notifications)
   */
  public updateLastOrderId(orderId: number): void {
    this.lastOrderId = orderId;
  }

  /**
   * Check if background polling is active
   */
  public isBackgroundPollingActive(): boolean {
    return this.isPolling;
  }

  /**
   * Clean up resources
   */
  public destroy(): void {
    this.stopBackgroundPolling();
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
    }
  }
}

// Export singleton instance
const backgroundOrderService = BackgroundOrderService.getInstance();
export default backgroundOrderService;
