import AsyncStorage from '@react-native-async-storage/async-storage';
import { ToastService } from '../Utils/ToastService';

class StorageUtilityService {
  /**
   * Get all data from AsyncStorage
   * @returns Promise with all storage data as an object
   */
  static async getAllStorageData(): Promise<Record<string, any>> {
    try {
      // Get all keys
      const keys = await AsyncStorage.getAllKeys();
      
      // Get all values for these keys
      const stores = await AsyncStorage.multiGet(keys);
      
      // Convert to object for easier reading
      const storageData: Record<string, any> = {};
      stores.forEach(([key, value]) => {
        try {
          // Try to parse JSON if possible
          if (value) {
            try {
              storageData[key] = JSON.parse(value);
            } catch {
              // If not JSON, store as string
              storageData[key] = value;
            }
          } else {
            storageData[key] = value;
          }
        } catch (e) {
          storageData[key] = value;
        }
      });     
      
      
      return storageData;
    } catch (error) {
      ToastService.showError('Error reading storage');
      return {};
    }
  }

  /**
   * Clear all order-related local storage data
   * Clears: Orders, accepted_orders, reached_store_orders
   */
  static async clearOrderStorageData(): Promise<void> {
    try {
      // Clear Orders (new structure)
      await AsyncStorage.removeItem('Orders');
      
      // Clear old structure keys for compatibility
      await AsyncStorage.removeItem('accepted_orders');
      await AsyncStorage.removeItem('reached_store_orders');      
      
    } catch (error) {
      ToastService.showError('Error clearing order storage data');
      throw error;
    }
  }
}

export default StorageUtilityService;

