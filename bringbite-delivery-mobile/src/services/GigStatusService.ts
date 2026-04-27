import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, AppStateStatus } from 'react-native';
import type { GigBooking } from '../api/mockData/gigs';
import { MOCK_MY_BOOKINGS } from '../api/mockData/gigs';

const STORAGE_KEY = '@bringbite_delivery_gigs';

type StatusChangeCallback = (shouldBeOnline: boolean, reason: string) => void;

class GigStatusService {
  private static instance: GigStatusService;
  private intervalId: NodeJS.Timeout | null = null;
  private activeGigs: GigBooking[] = [];
  private onStatusChange: StatusChangeCallback | null = null;
  private appStateSubscription: any = null;

  private constructor() {
    this.handleAppStateChange = this.handleAppStateChange.bind(this);
  }

  static getInstance(): GigStatusService {
    if (!GigStatusService.instance) {
      GigStatusService.instance = new GigStatusService();
    }
    return GigStatusService.instance;
  }

  /**
   * Start monitoring gigs. Call this when the app starts.
   */
  async startMonitoring(callback: StatusChangeCallback) {
    this.onStatusChange = callback;
    
    // 1. Load cached gigs immediately
    await this.loadCachedGigs();
    
    // 2. Fetch fresh gigs from API (mocked)
    await this.fetchMyGigs();

    // 3. Start interval
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = setInterval(() => this.checkStatus(), 60000); // Check every minute
    
    // 4. Initial check
    this.checkStatus();

    // 5. Listen to AppState (foreground/background)
    if (!this.appStateSubscription) {
      this.appStateSubscription = AppState.addEventListener('change', this.handleAppStateChange);
    }
  }

  stopMonitoring() {
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = null;
    this.onStatusChange = null;
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }
  }

  private handleAppStateChange(nextAppState: AppStateStatus) {
    if (nextAppState === 'active') {
      // Refresh gigs when coming to foreground
      this.fetchMyGigs().then(() => this.checkStatus());
    }
  }

  /**
   * Fetch confirmed gigs from the API and cache them locally.
   */
  async fetchMyGigs() {
    try {
      // TODO: Replace with real API call: GET /delivery_boy_gigs_booking/my-bookings
      console.log('[GigStatusService] Fetching active bookings...');
      
      // Filter only CONFIRMED gigs
      const confirmedGigs = MOCK_MY_BOOKINGS.data.filter(g => g.status === 'CONFIRMED');
      this.activeGigs = confirmedGigs;
      
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(confirmedGigs));
    } catch (error) {
      console.warn('[GigStatusService] Failed to fetch gigs:', error);
    }
  }

  private async loadCachedGigs() {
    try {
      const cached = await AsyncStorage.getItem(STORAGE_KEY);
      if (cached) {
        this.activeGigs = JSON.parse(cached);
      }
    } catch (error) {
      console.warn('[GigStatusService] Failed to load cached gigs:', error);
    }
  }

  /**
   * Evaluates if the partner should be automatically switched Online or Offline
   * based on the start/end time of their booked gigs.
   */
  private checkStatus() {
    if (!this.onStatusChange) return;

    const now = new Date().getTime();
    
    // Auto-online: 30 minutes before start
    const THIRTY_MINS_MS = 30 * 60 * 1000;
    // Auto-offline: 5 minutes before end
    const FIVE_MINS_MS = 5 * 60 * 1000;

    let shouldBeOnline = false;
    let triggerReason = '';

    for (const gig of this.activeGigs) {
      const start = new Date(gig.startTime).getTime();
      const end = new Date(gig.endTime).getTime();

      // Time relative to gig start
      const timeToStart = start - now;
      const timeToEnd = end - now;

      // Are we within the active window? (30 mins before start until 5 mins before end)
      if (timeToStart <= THIRTY_MINS_MS && timeToEnd > FIVE_MINS_MS) {
        shouldBeOnline = true;
        triggerReason = `Gig ${gig.gigTitle} is active`;
        break; // Found an active gig, no need to check others
      }
    }

    if (shouldBeOnline) {
      console.log(`[GigStatusService] Auto-Online triggered: ${triggerReason}`);
      this.onStatusChange(true, triggerReason);
    } else {
      // Note: We only auto-offline if there are NO active gigs at all.
      // However, we should be careful not to force the partner offline if they 
      // went online manually. A robust implementation would check if the partner
      // is online *because* of a gig vs *manual*. 
      // For now, we will log it. The context will handle the actual toggling.
    }
  }
}

export default GigStatusService;
