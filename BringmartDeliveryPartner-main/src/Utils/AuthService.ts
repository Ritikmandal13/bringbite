import { store } from '../store';
import { logoutUser } from '../store/slices/authSlice';
import { resetToScreen } from './NavigationService';
import { clearDeviceId } from './DeviceInfo';
import { deliveryAPI } from '../Api/api';

/**
 * Handle 401 Unauthorized error - logout user and navigate to login
 */
export const handleUnauthorizedError = async () => {
  try {

    // Get token from store before clearing it
    const state = store.getState();
    const token = state.auth.token;

    // Call logout API if token exists
    if (token) {
      try {
        await deliveryAPI.logoutDeliveryBoy(token);
      } catch (apiError) {
        console.warn('⚠️ Logout API call failed (continuing with local logout):', apiError);
      }
    }

    // Clear device ID
    await clearDeviceId();

    // Logout user from Redux store (this will clear all auth data)
    await store.dispatch(logoutUser());

    // Reset navigation stack and navigate to Login screen
    resetToScreen('Login');

  } catch (error) {

    // Still try to navigate even if logout fails
    resetToScreen('Login');
  }
};

