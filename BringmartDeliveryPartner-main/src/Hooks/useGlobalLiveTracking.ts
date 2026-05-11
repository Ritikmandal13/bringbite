import { useEffect, useCallback } from 'react';
import { useLiveTracking } from '../Contexts/LiveTrackingContext';
import { useAppSelector } from '../store/hooks';
import api from '../Api/api';

/**
 * Global Live Tracking Hook
 * This hook monitors for orders with status "Out For Delivery" (5) and automatically starts tracking
 * It runs in the background and checks for active orders periodically
 */
export const useGlobalLiveTracking = () => {
  const { token } = useAppSelector((state) => state.auth);
  const { isTracking, startTracking, stopTracking, updateOrderStatus } = useLiveTracking();

  // Function to check for active orders with status 5
  const checkForActiveOrders = useCallback(async () => {
    if (!token || isTracking) {
      return; // Don't check if already tracking or no token
    }

    try {
      // Get current orders to check for status 5
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 1); // Check last 24 hours
      
      const formatDate = (date: Date) => {
        return date.toISOString().split('T')[0];
      };

      const response = await api.deliveryAPI.getOrders(
        token,
        formatDate(startDate),
        formatDate(endDate),
        ''
      );

      if (response.status === 1 && response.data && response.data.orders) {
        const orders = response.data.orders;
        
        // Find any order with status 5 (Out For Delivery)
        const activeOrder = orders.find((order: any) => {
          const status = typeof order.active_status === 'string' ? parseInt(order.active_status) : order.active_status;
          return status === 5;
        });

        if (activeOrder) {
          // Get order details to get store location
          try {
            const orderDetailsResponse = await api.deliveryAPI.getActiveOrderDetails(
              token, 
              activeOrder.order_id || activeOrder.id
            );
            
            if (orderDetailsResponse.status === 1 && orderDetailsResponse.message?.seller_info) {
              const sellerInfo = orderDetailsResponse.message.seller_info;
              const storeLat = parseFloat(sellerInfo.latitude);
              const storeLng = parseFloat(sellerInfo.longitude);
              startTracking(activeOrder.order_id || activeOrder.id, '5', storeLat, storeLng);
            } else {
              // Fallback: start tracking without store location
              startTracking(activeOrder.order_id || activeOrder.id, '5');
            }
          } catch (error) {            
            // Fallback: start tracking without store location
            startTracking(activeOrder.order_id || activeOrder.id, '5');
          }
        }
      }
    } catch (error) {
      return error;
    }
  }, [token, isTracking, startTracking]);

  // Check for active orders on app start
  useEffect(() => {
    if (token) {
      // Small delay to ensure app is fully loaded
      const timer = setTimeout(() => {
        checkForActiveOrders();
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [token, checkForActiveOrders]);

  // Set up periodic checking every 30 seconds
  useEffect(() => {
    if (!token || isTracking) {
      return;
    }

    const interval = setInterval(() => {
      checkForActiveOrders();
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [token, isTracking, checkForActiveOrders]);

  // Monitor app state changes to restart tracking if needed
  useEffect(() => {
    const handleAppStateChange = () => {
      if (token && !isTracking) {
        // Check for active orders when app becomes active
        setTimeout(() => {
          checkForActiveOrders();
        }, 1000);
      }
    };

    // This would typically use AppState, but for now we'll rely on the interval
    // In a real implementation, you might want to add AppState monitoring
    
    return () => {
      // Cleanup if needed
    };
  }, [token, isTracking, checkForActiveOrders]);

  return {
    isTracking,
    checkForActiveOrders,
  };
};

export default useGlobalLiveTracking;
