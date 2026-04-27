// ─── Mock Data: Trips ──────────────────────────────────────────────────────────
// Shapes match exactly what the REST API will return.
// ────────────────────────────────────────────────────────────────────────────────

import type { ApiResponse } from './orders';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TripStop {
  stopId: string;
  type: 'restaurant' | 'customer';
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  arrivedAt: string;
  completedAt: string;
  earnings: number;
}

export interface TripDetail {
  tripId: string;
  orderId: string;
  startTime: string;
  endTime: string;
  totalDistance: number;
  totalDuration: number; // minutes
  earnings: number;
  tips: number;
  surge: number;
  status: 'COMPLETED' | 'CANCELLED';
  stops: TripStop[];
}

export interface DailyTripSummary {
  date: string;
  dayLabel: string;
  totalTrips: number;
  totalDistance: number;
  totalEarnings: number;
  onlineHours: number;
}

export interface TripsOverview {
  period: string;
  totalTrips: number;
  totalDistance: number;
  totalEarnings: number;
  totalOnlineHours: number;
  days: DailyTripSummary[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const now = new Date();
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();
const formatDate = (d: number) => {
  const date = new Date(now.getTime() - d * 86400000);
  return date.toISOString().split('T')[0];
};
const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const getDayLabel = (d: number) => {
  if (d === 0) return 'Today';
  if (d === 1) return 'Yesterday';
  const date = new Date(now.getTime() - d * 86400000);
  return dayLabels[date.getDay()];
};

// ─── Mock Data ────────────────────────────────────────────────────────────────

const buildDailySummaries = (count: number): DailyTripSummary[] => {
  const summaries: DailyTripSummary[] = [];
  for (let i = 0; i < count; i++) {
    const trips = Math.floor(Math.random() * 10) + 2;
    summaries.push({
      date: formatDate(i),
      dayLabel: getDayLabel(i),
      totalTrips: trips,
      totalDistance: parseFloat((trips * 3.5 + Math.random() * 5).toFixed(1)),
      totalEarnings: trips * 55 + Math.floor(Math.random() * 200),
      onlineHours: parseFloat((trips * 0.8 + Math.random() * 2).toFixed(1)),
    });
  }
  return summaries;
};

const weeklyData = buildDailySummaries(7);
const monthlyData = buildDailySummaries(30);

export const MOCK_DAILY_TRIPS: ApiResponse<DailyTripSummary> = {
  success: true,
  message: 'Daily trips summary fetched',
  data: weeklyData[0],
};

export const MOCK_WEEKLY_TRIPS: ApiResponse<TripsOverview> = {
  success: true,
  message: 'Weekly trips summary fetched',
  data: {
    period: 'last_7_days',
    totalTrips: weeklyData.reduce((sum, d) => sum + d.totalTrips, 0),
    totalDistance: parseFloat(weeklyData.reduce((sum, d) => sum + d.totalDistance, 0).toFixed(1)),
    totalEarnings: weeklyData.reduce((sum, d) => sum + d.totalEarnings, 0),
    totalOnlineHours: parseFloat(weeklyData.reduce((sum, d) => sum + d.onlineHours, 0).toFixed(1)),
    days: weeklyData,
  },
};

export const MOCK_MONTHLY_TRIPS: ApiResponse<TripsOverview> = {
  success: true,
  message: 'Monthly trips summary fetched',
  data: {
    period: 'last_30_days',
    totalTrips: monthlyData.reduce((sum, d) => sum + d.totalTrips, 0),
    totalDistance: parseFloat(monthlyData.reduce((sum, d) => sum + d.totalDistance, 0).toFixed(1)),
    totalEarnings: monthlyData.reduce((sum, d) => sum + d.totalEarnings, 0),
    totalOnlineHours: parseFloat(monthlyData.reduce((sum, d) => sum + d.onlineHours, 0).toFixed(1)),
    days: monthlyData,
  },
};

export const MOCK_TRIP_DETAIL: ApiResponse<TripDetail> = {
  success: true,
  message: 'Trip details fetched successfully',
  data: {
    tripId: 'TRIP-20260422-001',
    orderId: 'ORD-20260422-001',
    startTime: daysAgo(0),
    endTime: new Date(now.getTime() - 2 * 3600000).toISOString(),
    totalDistance: 5.0,
    totalDuration: 22,
    earnings: 65,
    tips: 10,
    surge: 0,
    status: 'COMPLETED',
    stops: [
      {
        stopId: 'STOP-001',
        type: 'restaurant',
        name: 'Goodluck Cafe',
        address: 'FC Road, Deccan Gymkhana, Pune',
        latitude: 18.516726,
        longitude: 73.841026,
        arrivedAt: new Date(now.getTime() - 3 * 3600000).toISOString(),
        completedAt: new Date(now.getTime() - 2.8 * 3600000).toISOString(),
        earnings: 30,
      },
      {
        stopId: 'STOP-002',
        type: 'customer',
        name: 'Karan Mehta',
        address: 'B-201, Swapnapurti Society, Kothrud, Pune',
        latitude: 18.5074,
        longitude: 73.8197,
        arrivedAt: new Date(now.getTime() - 2.3 * 3600000).toISOString(),
        completedAt: new Date(now.getTime() - 2 * 3600000).toISOString(),
        earnings: 35,
      },
    ],
  },
};
