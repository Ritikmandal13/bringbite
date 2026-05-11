import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import notificationHandler from '../Services/NotificationHandler';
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

interface OrderModalContextType {
  isModalVisible: boolean;
  currentOrder: OrderData | null;
  showOrderModal: (orderData: OrderData) => void;
  hideOrderModal: () => void;
  onOrderAccepted: (orderId: number) => void;
  onOrderRejected: (orderId: number, reason?: string) => void;
  setNavigationCallback: (callback: (screenName: string) => void) => void;
  isOrderModalActive: boolean;
}

const OrderModalContext = createContext<OrderModalContextType | undefined>(undefined);

interface OrderModalProviderProps {
  children: ReactNode;
}

export const OrderModalProvider: React.FC<OrderModalProviderProps> = ({ children }) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<OrderData | null>(null);
  const [processedOrderIds, setProcessedOrderIds] = useState<Set<number>>(new Set());
  const [navigationCallback, setNavigationCallback] = useState<((screenName: string) => void) | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [hasNavigated, setHasNavigated] = useState(false);
  const [isOrderModalActive, setIsOrderModalActive] = useState(false);
  const [callbackCallCount, setCallbackCallCount] = useState(0);

  // Wrapper function to set navigation callback with debugging
  const setNavigationCallbackWrapper = useCallback((callback: (screenName: string) => void) => {

    const wrappedCallback = () => {
      setCallbackCallCount(prev => {
        const newCount = prev + 1;
   
        if (newCount === 1) {
          callback('ActiveOrders');
        } 
        return newCount;
      });
    };
    setNavigationCallback(wrappedCallback);
  }, []);

  const showOrderModal = useCallback((orderData: OrderData) => {
    // Check if this order has already been processed
    if (processedOrderIds.has(orderData.id)) {
      return;
    }

    // Reset navigation state when showing new order modal
    setIsNavigating(false);
    setHasNavigated(false);
    setIsOrderModalActive(true);
    setCallbackCallCount(0); // Reset callback call count

    setCurrentOrder(orderData);
    setIsModalVisible(true);
 
  }, [processedOrderIds]);

  // Setup notification handler
  useEffect(() => {
    notificationHandler.setOrderReceivedCallback((orderData: OrderData) => {
      showOrderModal(orderData);
    });

    // Check for pending orders when component mounts
    if (notificationHandler.hasPendingOrder()) {
      const pendingOrder = notificationHandler.getPendingOrder();
      if (pendingOrder) {
        showOrderModal(pendingOrder);
        notificationHandler.clearPendingOrder();
      }
    }

    return () => {
      notificationHandler.destroy();
    };
  }, [showOrderModal]);

  const hideOrderModal = useCallback(() => {
    setIsModalVisible(false);
    setCurrentOrder(null);
    setIsOrderModalActive(false);
    setCallbackCallCount(0); // Reset callback call count
  }, []);

  const onOrderAccepted = useCallback((orderId: number) => {

    // Mark order as processed to prevent duplicate notifications
    setProcessedOrderIds(prev => new Set([...prev, orderId]));
    hideOrderModal();

    // Navigate to ActiveOrdersScreen after accepting order (only once)
    if (navigationCallback && !isNavigating && !hasNavigated) {
      setIsNavigating(true);
      setHasNavigated(true);

      // Call navigation callback with proper screen name
      try {
        navigationCallback('ActiveOrders');
      } catch (error) {
        ToastService.showError('Navigation error');
      }

      // Reset navigation flag after a short delay
      setTimeout(() => {
        setIsNavigating(false);
        setHasNavigated(false);
      }, 2000);
    } 
  }, [hideOrderModal, navigationCallback, isNavigating, hasNavigated]);

  const onOrderRejected = useCallback((orderId: number, reason?: string) => {
    // Mark order as processed to prevent duplicate notifications
    setProcessedOrderIds(prev => new Set([...prev, orderId]));
    hideOrderModal();
  }, [hideOrderModal]);

  const value: OrderModalContextType = {
    isModalVisible,
    currentOrder,
    showOrderModal,
    hideOrderModal,
    onOrderAccepted,
    onOrderRejected,
    setNavigationCallback: setNavigationCallbackWrapper,
    isOrderModalActive,
  };

  return (
    <OrderModalContext.Provider value={value}>
      {children}
    </OrderModalContext.Provider>
  );
};

export const useOrderModal = (): OrderModalContextType => {
  const context = useContext(OrderModalContext);
  if (context === undefined) {
    throw new Error('useOrderModal must be used within an OrderModalProvider');
  }
  return context;
};

export default OrderModalContext;
