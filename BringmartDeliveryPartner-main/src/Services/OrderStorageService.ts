import AsyncStorage from '@react-native-async-storage/async-storage';
import { ToastService } from '../Utils/ToastService';

const ORDER_STORAGE_KEY = 'Orders';

interface OrderStorageData {
  order_status: string;
  data: any;
}

class OrderStorageService {
  // Save accepted order - order_status: "accepted", data: response.data (complete)
  static async saveAcceptedOrder(orderId: number, acceptOrderResponse: any): Promise<void> {
    try {
      const existingData = await this.getAllAcceptedOrders();
      
      // Store response.data directly
      const updatedData = {
        ...existingData,
        [orderId.toString()]: {
          order_status: 'accepted',
          data: acceptOrderResponse, // Store complete response.data
        },
      };
      
      await AsyncStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(updatedData));
    } catch (error) {
      ToastService.showError('Error saving accepted order');
      throw error;
    }
  }

  // Save reachDestination response - order_status: "reached_store", data: response.data (complete)
  static async saveReachDestinationResponse(orderId: number, reachDestinationResponse: any): Promise<void> {
    try {
      const existingData = await this.getAllAcceptedOrders();
      
      // Store response.data directly
      const updatedData = {
        ...existingData,
        [orderId.toString()]: {
          order_status: 'reached_store',
          data: reachDestinationResponse, // Store complete response.data
        },
      };
      
      await AsyncStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(updatedData));
    } catch (error) {
      ToastService.showError('Error saving reachDestination response');
      throw error;
    }
  }

  // Save orderPickup response - order_status: "picked_up", data: response.data (complete)
  static async saveOrderPickupResponse(orderId: number, orderPickupResponse: any): Promise<void> {
    try {
      const existingData = await this.getAllAcceptedOrders();
      
      // Store response.data directly
      const updatedData = {
        ...existingData,
        [orderId.toString()]: {
          order_status: 'picked_up',
          data: orderPickupResponse, // Store complete response.data
        },
      };
      
      await AsyncStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(updatedData));
    } catch (error) {
      ToastService.showError('Error saving orderPickup response');
      throw error;
    }
  }

  // Get all accepted orders
  static async getAllAcceptedOrders(): Promise<Record<string, OrderStorageData>> {
    try {
      const data = await AsyncStorage.getItem(ORDER_STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
      return {};
    } catch (error) {
      ToastService.showError('Error getting accepted orders');
      return {};
    }
  }

  // Get specific accepted order data
  static async getAcceptedOrder(orderId: number): Promise<OrderStorageData | null> {
    try {
      const allData = await this.getAllAcceptedOrders();
      return allData[orderId.toString()] || null;
    } catch (error) {
      ToastService.showError('Error getting accepted order');
      return null;
    }
  }

  // Remove accepted order
  static async removeAcceptedOrder(orderId: number): Promise<void> {
    try {
      const existingData = await this.getAllAcceptedOrders();
      const updatedData = { ...existingData };
      delete updatedData[orderId.toString()];
      await AsyncStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(updatedData));
    } catch (error) {
      ToastService.showError('Error removing accepted order');
      throw error;
    }
  }

  // Clear all accepted orders
  static async clearAllAcceptedOrders(): Promise<void> {
    try {
      await AsyncStorage.removeItem(ORDER_STORAGE_KEY);
    } catch (error) {
      ToastService.showError('Error clearing accepted orders');
      throw error;
    }
  }

  // Get order status
  static async getOrderStatus(orderId: number): Promise<string | null> {
    try {
      const orderData = await this.getAcceptedOrder(orderId);
      return orderData?.order_status || null;
    } catch (error) {
      ToastService.showError('Error getting order status');
      return null;
    }
  }

  // Update order status and data
  static async updateOrderStatusAndData(orderId: number, orderStatus: string, data: any): Promise<void> {
    try {
      const existingData = await this.getAllAcceptedOrders();
      
      const updatedData = {
        ...existingData,
        [orderId.toString()]: {
          order_status: orderStatus,
          data: data,
        },
      };
      
      await AsyncStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(updatedData));
    } catch (error) {
      ToastService.showError('Error updating order status and data');
      throw error;
    }
  }

  // Save product verification response - order_status: "product_verified"
  static async saveProductVerificationResponse(orderId: number, productVerificationResponse: any): Promise<void> {
    try {
      const existingData = await this.getAllAcceptedOrders();
      
      const updatedData = {
        ...existingData,
        [orderId.toString()]: {
          order_status: 'product_verified',
          data: productVerificationResponse, // Store complete response.data
        },
      };
      
      await AsyncStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(updatedData));
    } catch (error) {
      ToastService.showError('Error saving product verification response');
      throw error;
    }
  }

  // Save complete order response - order_status: "completed"
  static async saveCompleteOrderResponse(orderId: number, completeOrderResponse: any): Promise<void> {
    try {
      const existingData = await this.getAllAcceptedOrders();
      
      const updatedData = {
        ...existingData,
        [orderId.toString()]: {
          order_status: 'completed',
          data: completeOrderResponse, // Store complete response.data
        },
      };
      
      await AsyncStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(updatedData));
    } catch (error) {
      ToastService.showError('Error saving complete order response');
      throw error;
    }
  }

  // Save initial order request data when order arrives - order_status: "pending"
  static async saveOrderRequestData(orderId: number, orderRequestData: any): Promise<void> {
    try {
      const existingData = await this.getAllAcceptedOrders();
      
      const updatedData = {
        ...existingData,
        [orderId.toString()]: {
          order_status: 'pending',
          data: orderRequestData, // Store complete order request data
        },
      };
      
      await AsyncStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(updatedData));
    } catch (error) {
      ToastService.showError('Error saving order request data');
      throw error;
    }
  }

  // Save reached customer response - order_status: "reached_customer"
  static async saveReachedCustomerResponse(orderId: number, reachedCustomerResponse: any): Promise<void> {
    try {
      const existingData = await this.getAllAcceptedOrders();
      
      const updatedData = {
        ...existingData,
        [orderId.toString()]: {
          order_status: 'reached_customer',
          data: reachedCustomerResponse, // Store complete response.data
        },
      };
      
      await AsyncStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(updatedData));
    } catch (error) {
      ToastService.showError('Error saving reached customer response');
      throw error;
    }
  }
}

export default OrderStorageService;

