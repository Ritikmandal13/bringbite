import DeviceInfo from 'react-native-device-info';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ToastService } from './ToastService';

const DEVICE_ID_KEY = 'device_id';

/**
 * Get unique device ID using react-native-device-info
 * This will be stored in AsyncStorage and reused across app sessions
 * 
 * @returns {Promise<string>} Unique device identifier
 */
export const getDeviceId = async (): Promise<string> => {
  try {
    // Try to get existing device ID from storage first
    let deviceId = await AsyncStorage.getItem(DEVICE_ID_KEY);
    
    if (deviceId) {
      return deviceId;
    }
    
    // Get unique device ID using react-native-device-info
    // For Android: uses ANDROID_ID (unique per app-signing key, device combination)
    // For iOS: uses identifierForVendor (unique per app, device, vendor combination)
    try {
      deviceId = await DeviceInfo.getUniqueId();
      
      // Store the device ID for future use
      await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId);
      
 
      return deviceId;
    } catch (deviceInfoError) {   
      
      // Fallback: try to get Android ID for Android devices
      try {
        const systemName = DeviceInfo.getSystemName();
        if (systemName === 'Android') {
          const androidId = await DeviceInfo.getAndroidId();
          if (androidId) {
            deviceId = androidId;
            await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId);
            return deviceId;
          }
        }
      } catch (fallbackError) {
        ToastService.showError('Error in fallback device ID');
      }
      
      // Last resort: generate a temporary device ID
      const timestamp = Date.now();
      const random = Math.random().toString(36).substring(2, 15);
      const platformPrefix = DeviceInfo.getSystemName() === 'Android' ? 'AND' : 'IOS';
      deviceId = `${platformPrefix}_${timestamp}_${random}`;
      
      await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId);
      console.warn('⚠️ Using fallback device ID:', deviceId);
      return deviceId;
    }
  } catch (error) {
    ToastService.showError('Error getting device ID');
    // Final fallback: generate a temporary device ID
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    const platformPrefix = DeviceInfo.getSystemName() === 'Android' ? 'AND' : 'IOS';
    return `${platformPrefix}_${timestamp}_${random}`;
  }
};

/**
 * Clear stored device ID (useful for logout or reset)
 */
export const clearDeviceId = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(DEVICE_ID_KEY);
  } catch (error) {
    ToastService.showError('Error clearing device ID');
  }
};

