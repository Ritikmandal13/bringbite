import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../Api/api';
import { AppState } from 'react-native';

export interface BookedGig {
    booking_id: string;
    gig_type: string;
    start_time: string;
    end_time: string;
    status: string;
    can_cancel: boolean;
}

export interface GigStatusServiceConfig {
    checkInterval: number; // milliseconds
    autoOfflineBuffer: number; // minutes before gig end to go offline
}

class GigStatusService {
    private static instance: GigStatusService;
    private intervalId: ReturnType<typeof setInterval> | null = null;
    private isMonitoring = false;
    private config: GigStatusServiceConfig = {
        checkInterval: 60000, // Check every minute
        autoOfflineBuffer: 5, // Go offline 5 minutes before gig ends
    };

    // Storage keys
    private readonly GIG_STATUS_KEY = '@gig_status_service';
    private readonly BOOKED_GIGS_KEY = '@booked_gigs_cache';
    private readonly AUTO_STATUS_KEY = '@auto_status_enabled';

    private constructor() {
        this.setupAppStateListener();
    }

    public static getInstance(): GigStatusService {
        if (!GigStatusService.instance) {
            GigStatusService.instance = new GigStatusService();
        }
        return GigStatusService.instance;
    }

    /**
     * Start monitoring booked gigs for automatic status management
     */
    public async startMonitoring(token: string): Promise<void> {
        if (this.isMonitoring) {
            return;
        }

        try {

            // Enable auto status management
            await AsyncStorage.setItem(this.AUTO_STATUS_KEY, 'true');

            // Initial check
            await this.checkAndUpdateStatus(token);

            // Set up interval for continuous monitoring
            this.intervalId = setInterval(async () => {
                await this.checkAndUpdateStatus(token);
            }, this.config.checkInterval);

            this.isMonitoring = true;


        } catch (error) {
            console.error('❌ Error starting gig status monitoring:', error);
            throw error;
        }
    }

    /**
     * Check booked gigs on app startup and determine if user should be offline
     */
    public async checkStartupGigStatus(token: string, currentOnlineStatus: boolean): Promise<boolean> {
        try {


            // Fetch current booked gigs
            const response = await api.deliveryAPI.getMyBookingsGigs(token);

            if (response.status && response.data?.bookings) {
                const bookedGigs = response.data.bookings;

                // Filter for today's active gigs
                const now = new Date();
                const today = now.toDateString();

                const todayActiveGigs = bookedGigs.filter((gig: any) => {
                    const gigDate = new Date(gig.start_time).toDateString();
                    const gigEndTime = new Date(gig.end_time);

                    // Check if gig is for today and hasn't ended yet
                    return gigDate === today && gigEndTime > now;
                });

                // If no active gigs for today, user should be offline
                if (todayActiveGigs.length === 0) {
                    return false;
                } else {
                    return true;
                }
            } else {
                return false;
            }
        } catch (error) {
            // On error, don't change status
            return currentOnlineStatus;
        }
    }

    /**
     * Stop monitoring booked gigs
     */
    public stopMonitoring(): void {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }

        this.isMonitoring = false;
    }

    /**
     * Check current booked gigs and update online status accordingly
     */
    private async checkAndUpdateStatus(token: string): Promise<void> {
        try {

            // Fetch current booked gigs
            const bookedGigs = await this.fetchBookedGigs(token);

            if (!bookedGigs || bookedGigs.length === 0) {
                await this.handleNoActiveGigs();
                return;
            }

            // Check if user should be online based on active gigs
            const shouldBeOnline = this.shouldUserBeOnline(bookedGigs);
            const currentStatus = await this.getCurrentOnlineStatus();


            if (shouldBeOnline !== currentStatus) {
                await this.updateOnlineStatus(token, shouldBeOnline);
            }
            // Cache booked gigs for offline reference
            await AsyncStorage.setItem(this.BOOKED_GIGS_KEY, JSON.stringify(bookedGigs));

        } catch (error) {
            console.error('❌ Error checking gig status:', error);
        }
    }

    /**
     * Fetch booked gigs from API
     */
    private async fetchBookedGigs(token: string): Promise<BookedGig[]> {
        try {
            const response = await api.deliveryAPI.getMyBookingsGigs(token);

            if (response.status && response.data?.bookings) {
                return response.data.bookings.map((booking: any) => ({
                    booking_id: booking.booking_id,
                    gig_type: booking.gig_type,
                    start_time: booking.start_time,
                    end_time: booking.end_time,
                    status: booking.status,
                    can_cancel: booking.can_cancel
                }));
            }

            return [];
        } catch (error) {
            console.error('❌ Error fetching booked gigs:', error);
            return [];
        }
    }

    /**
     * Determine if user should be online based on booked gigs
     */
    private shouldUserBeOnline(bookedGigs: BookedGig[]): boolean {
        const now = new Date();

        // Check if any gig is currently active or starting soon
        for (const gig of bookedGigs) {
            if (this.isGigActive(gig) || this.isGigStartingSoon(gig)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Check if a gig is currently active
     */
    private isGigActive(gig: BookedGig): boolean {
        const now = new Date();
        const startTime = new Date(gig.start_time);
        const endTime = new Date(gig.end_time);

        return now >= startTime && now <= endTime;
    }

    /**
     * Check if a gig is starting soon (within 30 minutes)
     */
    private isGigStartingSoon(gig: BookedGig): boolean {
        const now = new Date();
        const startTime = new Date(gig.start_time);
        const thirtyMinutesFromNow = new Date(now.getTime() + 30 * 60000);

        return now < startTime && startTime <= thirtyMinutesFromNow;
    }

    /**
     * Handle case when there are no active gigs
     */
    private async handleNoActiveGigs(): Promise<void> {
        const currentStatus = await this.getCurrentOnlineStatus();

    }

    /**
     * Update user's online status
     */
    private async updateOnlineStatus(token: string, shouldBeOnline: boolean): Promise<void> {
        try {
            // Update server status
            const response = await api.deliveryAPI.toggleStatus(token, shouldBeOnline ? 1 : 0);

            if (response.status) {
                // Update local storage
                await AsyncStorage.setItem(this.GIG_STATUS_KEY, shouldBeOnline.toString());           

               
            } else {
                console.error('❌ Failed to update status on server:', response.message);
            }

        } catch (error) {
            console.error('❌ Error updating online status:', error);
        }
    }

    /**
     * Get current online status from local storage
     */
    private async getCurrentOnlineStatus(): Promise<boolean> {
        try {
            const status = await AsyncStorage.getItem(this.GIG_STATUS_KEY);
            return status === 'true';
        } catch (error) {
            console.error('❌ Error getting current status:', error);
            return false;
        }
    }

    /**
     * Check if auto status management is enabled
     */
    public async isAutoStatusEnabled(): Promise<boolean> {
        try {
            const enabled = await AsyncStorage.getItem(this.AUTO_STATUS_KEY);
            return enabled === 'true';
        } catch (error) {
            console.error('❌ Error checking auto status setting:', error);
            return false;
        }
    }

    /**
     * Enable or disable automatic status management
     */
    public async setAutoStatusEnabled(enabled: boolean): Promise<void> {
        try {
            await AsyncStorage.setItem(this.AUTO_STATUS_KEY, enabled.toString());            

            if (!enabled && this.isMonitoring) {
                this.stopMonitoring();
            }
        } catch (error) {
            console.error('❌ Error setting auto status:', error);
            throw error;
        }
    }

    /**
     * Get cached booked gigs for offline reference
     */
    public async getCachedBookedGigs(): Promise<BookedGig[]> {
        try {
            const cached = await AsyncStorage.getItem(this.BOOKED_GIGS_KEY);
            return cached ? JSON.parse(cached) : [];
        } catch (error) {
            console.error('❌ Error getting cached gigs:', error);
            return [];
        }
    }

    /**
     * Setup app state listener to handle app backgrounding/foregrounding
     */
    private setupAppStateListener(): void {
        AppState.addEventListener('change', async (nextAppState) => {
            

            if (nextAppState === 'active') {
                // App came to foreground, check if monitoring should restart
                const autoEnabled = await this.isAutoStatusEnabled();                
            } 
        });
    }
    
    /**
     * Get next gig information for display
     */
    public async getNextGigInfo(): Promise<{ gig: BookedGig | null; timeUntilStart: number }> {
        try {
            const cachedGigs = await this.getCachedBookedGigs();
            const now = new Date();

            // Find next upcoming gig
            const upcomingGigs = cachedGigs
                .filter(gig => new Date(gig.start_time) > now)
                .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());

            if (upcomingGigs.length === 0) {
                return { gig: null, timeUntilStart: 0 };
            }

            const nextGig = upcomingGigs[0];
            const timeUntilStart = new Date(nextGig.start_time).getTime() - now.getTime();

            return { gig: nextGig, timeUntilStart };
        } catch (error) {
            console.error('❌ Error getting next gig info:', error);
            return { gig: null, timeUntilStart: 0 };
        }
    }

    /**
     * Force refresh gig status (useful for manual refresh)
     */
    public async forceRefresh(token: string): Promise<void> {        
        await this.checkAndUpdateStatus(token);
    }

    /**
     * Clean up resources
     */
    public destroy(): void {
        this.stopMonitoring();       
    }
}

export default GigStatusService;
