// ─── BackgroundOrderService — Singleton ────────────────────────────────────────
// Simulates background order polling using mock data.
// When the backend is ready, replace the mock data fetch with a real API call.
//
// Swap guide: Change `pollForOrders()` to call the real API endpoint.
// Everything else (intervals, app state, cooldowns) stays the same.
// ────────────────────────────────────────────────────────────────────────────────

import { AppState, AppStateStatus } from 'react-native';
import { MOCK_AVAILABLE_ORDERS } from '../api/mockData';
import type { AvailableOrder } from '../api/mockData';

type OrderCallback = (order: AvailableOrder) => void;

class BackgroundOrderService {
  private static instance: BackgroundOrderService;

  private pollInterval: ReturnType<typeof setInterval> | null = null;
  private callback: OrderCallback | null = null;
  private appStateSubscription: ReturnType<typeof AppState.addEventListener> | null = null;

  private isRunning = false;
  private isCoolingDown = false;
  private intervalMs = 15000; // 15 seconds default for testing

  // Track the last delivered order to avoid duplicates
  private lastDeliveredOrderId: string | null = null;

  private constructor() {}

  // ── Singleton accessor ─────────────────────────────────────────────────────

  static getInstance(): BackgroundOrderService {
    if (!BackgroundOrderService.instance) {
      BackgroundOrderService.instance = new BackgroundOrderService();
    }
    return BackgroundOrderService.instance;
  }

  // ── Configuration ──────────────────────────────────────────────────────────

  /**
   * Register a callback that fires when a new order is found.
   * Typically set by OrderModalContext.
   */
  setCallback(cb: OrderCallback): void {
    this.callback = cb;
  }

  /**
   * Set the polling interval in milliseconds. Default is 15000 (15s).
   */
  setInterval(ms: number): void {
    this.intervalMs = ms;

    // If already running, restart with new interval
    if (this.isRunning) {
      this.stop();
      this.start();
    }
  }

  // ── Start / Stop ───────────────────────────────────────────────────────────

  /**
   * Start polling for orders. Also listens for app state changes
   * so we can pause/resume intelligently.
   */
  start(): void {
    if (this.isRunning) {
      console.log('[BackgroundOrderService] Already running');
      return;
    }

    console.log(`[BackgroundOrderService] Starting — polling every ${this.intervalMs / 1000}s`);
    this.isRunning = true;

    // Set up recurring poll
    this.pollInterval = setInterval(() => {
      this.pollForOrders();
    }, this.intervalMs);

    // Listen for app state changes
    this.appStateSubscription = AppState.addEventListener(
      'change',
      this.handleAppStateChange
    );
  }

  /**
   * Stop polling and remove listeners.
   */
  stop(): void {
    console.log('[BackgroundOrderService] Stopping');
    this.isRunning = false;

    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }

    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }
  }

  // ── Cooldown ───────────────────────────────────────────────────────────────

  /**
   * Set cooldown — prevents new order alerts while one is being displayed.
   * Called by OrderModalContext when an order is shown to the partner.
   */
  setCooldown(active: boolean): void {
    this.isCoolingDown = active;
  }

  // ── Polling Logic ──────────────────────────────────────────────────────────

  /**
   * Simulate checking for new orders.
   *
   * MOCK IMPLEMENTATION:
   * - 30% chance of finding a new order on each poll
   * - Randomly picks from available orders
   * - Skips if cooldown is active (order already showing)
   *
   * REAL IMPLEMENTATION (swap later):
   * - Call GET /delivery/orders/available
   * - Filter out already-seen orders
   * - Pass the first new order to the callback
   */
  public pollForOrders(): void {
    if (!this.callback) return;
    if (this.isCoolingDown) {
      console.log('[BackgroundOrderService] Skipping — cooldown active');
      return;
    }

    // 30% probability of finding a new order (for testing)
    const shouldDeliver = Math.random() < 0.3;

    if (!shouldDeliver) {
      console.log('[BackgroundOrderService] Poll — no new orders');
      return;
    }

    // Pick a random order from mock data
    const orders = MOCK_AVAILABLE_ORDERS.data;
    if (orders.length === 0) return;

    const randomIndex = Math.floor(Math.random() * orders.length);
    const order = orders[randomIndex];

    // Avoid delivering the same order twice in a row
    if (order.orderId === this.lastDeliveredOrderId) {
      console.log('[BackgroundOrderService] Skipping duplicate order');
      return;
    }

    console.log(`[BackgroundOrderService] 🔔 New order found: ${order.orderId}`);
    this.lastDeliveredOrderId = order.orderId;

    // Fire the callback — OrderModalContext will handle the rest
    this.callback(order);
  }

  // ── App State Handler ──────────────────────────────────────────────────────

  private handleAppStateChange = (nextState: AppStateStatus): void => {
    if (nextState === 'active' && this.isRunning) {
      // App came to foreground — do an immediate poll
      console.log('[BackgroundOrderService] App foregrounded — immediate poll');
      this.pollForOrders();
    }
  };

  // ── Cleanup ────────────────────────────────────────────────────────────────

  /**
   * Full teardown. Call on logout.
   */
  destroy(): void {
    this.stop();
    this.callback = null;
    this.isCoolingDown = false;
    this.lastDeliveredOrderId = null;
  }

  // ── Getters ────────────────────────────────────────────────────────────────

  get running(): boolean {
    return this.isRunning;
  }
}

export default BackgroundOrderService;
