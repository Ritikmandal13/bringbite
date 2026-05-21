// ─── OrderModalContext ─────────────────────────────────────────────────────────
// Globally manages incoming order state and the full delivery lifecycle.
// Receives orders from BackgroundOrderService and drives the state machine.
//
// Swap guide: Replace mock accept/reject/complete calls with real API calls.
// The state machine, sound, and vibration logic stays the same.
// ────────────────────────────────────────────────────────────────────────────────

import React, { createContext, useContext, useState, useCallback, useEffect, useRef, ReactNode } from 'react';
import { Vibration } from 'react-native';
import BackgroundOrderService from '../services/BackgroundOrderService';
import SoundService from '../services/SoundService';
import type { AvailableOrder, ActiveOrder, OrderStep } from '../api/mockData';
import { MOCK_ACCEPT_ORDER_RESPONSE, MOCK_COMPLETE_ORDER_RESPONSE } from '../api/mockData';

// ─── State Machine ────────────────────────────────────────────────────────────

export type DeliveryPhase =
  | 'idle'
  | 'order_incoming'
  | 'accepted'
  | 'heading_to_restaurant'
  | 'reached_restaurant'
  | 'picking_up'
  | 'heading_to_customer'
  | 'reached_customer'
  | 'completing'
  | 'completed';

// Maps the phase flow for advanceDeliveryStep
const PHASE_SEQUENCE: DeliveryPhase[] = [
  'accepted',
  'heading_to_restaurant',
  'reached_restaurant',
  'picking_up',
  'heading_to_customer',
  'reached_customer',
  'completing',
  'completed',
];

export interface CompletionData {
  earnings: number;
  totalDeliveries: number;
  newRating: number;
}

// ─── Context Type ─────────────────────────────────────────────────────────────

interface OrderModalContextType {
  // Current incoming order (shown in the order request sheet)
  incomingOrder: AvailableOrder | null;
  showOrderModal: boolean;

  // Active delivery state
  activeOrder: ActiveOrder | null;
  deliveryPhase: DeliveryPhase;

  // Completion data (shown in success modal)
  completionData: CompletionData | null;

  // Actions
  acceptOrder: (orderId: string) => Promise<void>;
  declineOrder: (orderId: string) => void;
  advanceDeliveryStep: () => void;
  completeOrder: () => Promise<void>;
  dismissCompletion: () => void;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const OrderModalContext = createContext<OrderModalContextType | undefined>(undefined);

export const useOrderModal = (): OrderModalContextType => {
  const context = useContext(OrderModalContext);
  if (!context) {
    throw new Error('useOrderModal must be used within an OrderModalProvider');
  }
  return context;
};

// ─── Provider ─────────────────────────────────────────────────────────────────

interface Props {
  children: ReactNode;
}

export const OrderModalProvider: React.FC<Props> = ({ children }) => {
  const [incomingOrder, setIncomingOrder] = useState<AvailableOrder | null>(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [activeOrder, setActiveOrder] = useState<ActiveOrder | null>(null);
  const [deliveryPhase, setDeliveryPhase] = useState<DeliveryPhase>('idle');
  const [completionData, setCompletionData] = useState<CompletionData | null>(null);

  // Vibration pattern for incoming orders: vibrate 500ms, pause 500ms, repeat
  const vibrationPattern = [0, 500, 500];

  // ── Register as BackgroundOrderService callback ──────────────────────────

  useEffect(() => {
    const service = BackgroundOrderService.getInstance();

    service.setCallback((order: AvailableOrder) => {
      handleIncomingOrder(order);
    });

    return () => {
      service.setCallback(() => {});
    };
  }, []);

  // ── Handle Incoming Order ────────────────────────────────────────────────

  const handleIncomingOrder = useCallback((order: AvailableOrder) => {
    // Don't show new order if we're already handling one
    if (deliveryPhase !== 'idle') {
      console.log('[OrderModalContext] Ignoring incoming order — already in delivery');
      return;
    }

    console.log(`[OrderModalContext] 📦 Incoming order: ${order.orderId}`);

    // Set cooldown on polling service
    BackgroundOrderService.getInstance().setCooldown(true);

    // Show order modal
    setIncomingOrder(order);
    setShowOrderModal(true);
    setDeliveryPhase('order_incoming');

    // Play alert sound + vibration
    SoundService.getInstance().playOrderAlert();
    Vibration.vibrate(vibrationPattern, true); // true = repeat
  }, [deliveryPhase]);

  // ── Accept Order ─────────────────────────────────────────────────────────

  const acceptOrder = useCallback(async (orderId: string) => {
    // Stop alert
    await SoundService.getInstance().stopOrderAlert();
    Vibration.cancel();

    console.log(`[OrderModalContext] ✅ Accepting order: ${orderId}`);

    // TODO: Replace with real API call
    // const response = await api.post(API_ENDPOINTS.ORDERS.ACCEPT(orderId));
    const response = MOCK_ACCEPT_ORDER_RESPONSE;

    // Build active order from incoming + accepted response
    const accepted: ActiveOrder = {
      ...(incomingOrder as AvailableOrder),
      currentStep: 'heading_to_restaurant' as OrderStep,
      sellerOtp: response.data.sellerOtp,
      acceptedAt: new Date().toISOString(),
      pickedUpAt: null,
      deliveredAt: null,
    };

    setActiveOrder(accepted);
    setShowOrderModal(false);
    setIncomingOrder(null);
    setDeliveryPhase('heading_to_restaurant');

    // Release cooldown
    BackgroundOrderService.getInstance().setCooldown(false);
  }, [incomingOrder]);

  // ── Decline Order ────────────────────────────────────────────────────────

  const declineOrder = useCallback((orderId: string) => {
    // Stop alert
    SoundService.getInstance().stopOrderAlert();
    Vibration.cancel();

    console.log(`[OrderModalContext] ❌ Declining order: ${orderId}`);

    // TODO: Replace with real API call
    // await api.post(API_ENDPOINTS.ORDERS.REJECT(orderId));

    setShowOrderModal(false);
    setIncomingOrder(null);
    setDeliveryPhase('idle');

    // Release cooldown
    BackgroundOrderService.getInstance().setCooldown(false);
  }, []);

  // ── Advance Delivery Step ────────────────────────────────────────────────

  const advanceDeliveryStep = useCallback(() => {
    const currentIndex = PHASE_SEQUENCE.indexOf(deliveryPhase);
    if (currentIndex === -1 || currentIndex >= PHASE_SEQUENCE.length - 1) {
      console.warn('[OrderModalContext] Cannot advance — at end of sequence');
      return;
    }

    const nextPhase = PHASE_SEQUENCE[currentIndex + 1];
    console.log(`[OrderModalContext] 🚀 Advancing: ${deliveryPhase} → ${nextPhase}`);

    setDeliveryPhase(nextPhase);

    // Also update the active order's currentStep if it maps to an OrderStep
    if (activeOrder) {
      const stepMap: Record<string, OrderStep> = {
        heading_to_restaurant: 'heading_to_restaurant',
        reached_restaurant: 'reached_restaurant',
        picking_up: 'picking_up',
        heading_to_customer: 'heading_to_customer',
        reached_customer: 'reached_customer',
        completing: 'completing',
      };

      const mappedStep = stepMap[nextPhase];
      if (mappedStep) {
        setActiveOrder(prev => prev ? { ...prev, currentStep: mappedStep } : null);
      }
    }

    // TODO: For each step, call the appropriate API:
    // heading_to_restaurant → already accepted
    // reached_restaurant → POST /orders/:id/reached-seller
    // picking_up → POST /orders/:id/verify-seller-otp
    // heading_to_customer → POST /orders/:id/pickup
    // reached_customer → POST /orders/:id/reached-customer
    // completing → POST /orders/:id/generate-qr
  }, [deliveryPhase, activeOrder]);

  // ── Complete Order ───────────────────────────────────────────────────────

  const completeOrder = useCallback(async () => {
    if (!activeOrder) return;

    console.log(`[OrderModalContext] 🎉 Completing order: ${activeOrder.orderId}`);

    // TODO: Replace with real API call
    // const response = await api.post(API_ENDPOINTS.ORDERS.COMPLETE(activeOrder.orderId));
    const response = MOCK_COMPLETE_ORDER_RESPONSE;

    // Play success sound
    await SoundService.getInstance().playSuccessSound();

    setCompletionData({
      earnings: response.data.earnings.total,
      totalDeliveries: response.data.totalDeliveries,
      newRating: response.data.newRating,
    });

    setDeliveryPhase('completed');
    setActiveOrder(null);
  }, [activeOrder]);

  // ── Dismiss Completion Modal ─────────────────────────────────────────────

  const dismissCompletion = useCallback(() => {
    setCompletionData(null);
    setDeliveryPhase('idle');
  }, []);

  // ── Context Value ────────────────────────────────────────────────────────

  const value: OrderModalContextType = {
    incomingOrder,
    showOrderModal,
    activeOrder,
    deliveryPhase,
    completionData,
    acceptOrder,
    declineOrder,
    advanceDeliveryStep,
    completeOrder,
    dismissCompletion,
  };

  return (
    <OrderModalContext.Provider value={value}>
      {children}
    </OrderModalContext.Provider>
  );
};

export default OrderModalContext;
