// ─── Mock Data: Gigs / Scheduling ──────────────────────────────────────────────
// Shapes match exactly what the REST API will return.
// ────────────────────────────────────────────────────────────────────────────────

import type { ApiResponse, PaginatedResponse } from './orders';

// ─── Types ────────────────────────────────────────────────────────────────────

export type GigType = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'LATE_NIGHT';
export type GigBookingStatus = 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW';

export interface AvailableGig {
  gigId: string;
  title: string;
  type: GigType;
  startTime: string;
  endTime: string;
  totalSlots: number;
  bookedSlots: number;
  availableSlots: number;
  pricePerHour: number;
  area: string;
  date: string;       // YYYY-MM-DD
  isAvailable: boolean;
}

export interface GigGroup {
  type: GigType;
  label: string;
  timeRange: string;
  gigs: AvailableGig[];
}

export interface GigBooking {
  bookingId: string;
  gigId: string;
  gigTitle: string;
  gigType: GigType;
  startTime: string;
  endTime: string;
  area: string;
  date: string;
  status: GigBookingStatus;
  bookedAt: string;
  earnings: number | null;
}

export interface GigBookingConfirmation {
  bookingId: string;
  gigId: string;
  message: string;
  startTime: string;
  endTime: string;
}

export interface GigCancellationResponse {
  bookingId: string;
  message: string;
  refundAmount: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const now = new Date();
const todayStr = now.toISOString().split('T')[0];
const tomorrow = new Date(now.getTime() + 86400000);
const tomorrowStr = tomorrow.toISOString().split('T')[0];
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();

const makeTime = (dateStr: string, hours: number, minutes: number = 0) => {
  return `${dateStr}T${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00.000`;
};

// ─── Mock Data ────────────────────────────────────────────────────────────────

export const MOCK_AVAILABLE_GIGS: ApiResponse<GigGroup[]> = {
  success: true,
  message: 'Available gigs fetched successfully',
  data: [
    {
      type: 'BREAKFAST',
      label: 'Breakfast',
      timeRange: '6:00 AM – 10:00 AM',
      gigs: [
        {
          gigId: 'GIG-B-001',
          title: 'Breakfast Slot — Deccan',
          type: 'BREAKFAST',
          startTime: makeTime(tomorrowStr, 6),
          endTime: makeTime(tomorrowStr, 10),
          totalSlots: 15,
          bookedSlots: 8,
          availableSlots: 7,
          pricePerHour: 60,
          area: 'Deccan, Pune',
          date: tomorrowStr,
          isAvailable: true,
        },
        {
          gigId: 'GIG-B-002',
          title: 'Breakfast Slot — Kothrud',
          type: 'BREAKFAST',
          startTime: makeTime(tomorrowStr, 6),
          endTime: makeTime(tomorrowStr, 10),
          totalSlots: 10,
          bookedSlots: 10,
          availableSlots: 0,
          pricePerHour: 55,
          area: 'Kothrud, Pune',
          date: tomorrowStr,
          isAvailable: false,
        },
      ],
    },
    {
      type: 'LUNCH',
      label: 'Lunch',
      timeRange: '11:00 AM – 3:00 PM',
      gigs: [
        {
          gigId: 'GIG-L-001',
          title: 'Lunch Rush — FC Road',
          type: 'LUNCH',
          startTime: makeTime(tomorrowStr, 11),
          endTime: makeTime(tomorrowStr, 15),
          totalSlots: 20,
          bookedSlots: 12,
          availableSlots: 8,
          pricePerHour: 75,
          area: 'FC Road, Pune',
          date: tomorrowStr,
          isAvailable: true,
        },
        {
          gigId: 'GIG-L-002',
          title: 'Lunch Rush — Koregaon Park',
          type: 'LUNCH',
          startTime: makeTime(tomorrowStr, 11),
          endTime: makeTime(tomorrowStr, 15),
          totalSlots: 12,
          bookedSlots: 5,
          availableSlots: 7,
          pricePerHour: 80,
          area: 'Koregaon Park, Pune',
          date: tomorrowStr,
          isAvailable: true,
        },
      ],
    },
    {
      type: 'DINNER',
      label: 'Dinner',
      timeRange: '6:00 PM – 10:00 PM',
      gigs: [
        {
          gigId: 'GIG-D-001',
          title: 'Dinner Peak — Viman Nagar',
          type: 'DINNER',
          startTime: makeTime(tomorrowStr, 18),
          endTime: makeTime(tomorrowStr, 22),
          totalSlots: 18,
          bookedSlots: 14,
          availableSlots: 4,
          pricePerHour: 85,
          area: 'Viman Nagar, Pune',
          date: tomorrowStr,
          isAvailable: true,
        },
        {
          gigId: 'GIG-D-002',
          title: 'Dinner Peak — Hinjewadi',
          type: 'DINNER',
          startTime: makeTime(tomorrowStr, 18),
          endTime: makeTime(tomorrowStr, 22),
          totalSlots: 25,
          bookedSlots: 9,
          availableSlots: 16,
          pricePerHour: 70,
          area: 'Hinjewadi, Pune',
          date: tomorrowStr,
          isAvailable: true,
        },
      ],
    },
    {
      type: 'LATE_NIGHT',
      label: 'Late Night',
      timeRange: '10:00 PM – 3:00 AM',
      gigs: [
        {
          gigId: 'GIG-N-001',
          title: 'Late Night — Baner',
          type: 'LATE_NIGHT',
          startTime: makeTime(tomorrowStr, 22),
          endTime: makeTime(tomorrowStr, 3), // Technically next day, but simplifies mock
          totalSlots: 10,
          bookedSlots: 2,
          availableSlots: 8,
          pricePerHour: 95,
          area: 'Baner, Pune',
          date: tomorrowStr,
          isAvailable: true,
        }
      ],
    },
  ],
};

export const MOCK_MY_BOOKINGS: PaginatedResponse<GigBooking> = {
  success: true,
  message: 'Your gig bookings fetched',
  data: [
    {
      bookingId: 'BK-001',
      gigId: 'GIG-L-001',
      gigTitle: 'Lunch Rush — FC Road',
      gigType: 'LUNCH',
      startTime: makeTime(tomorrowStr, 11),
      endTime: makeTime(tomorrowStr, 15),
      area: 'FC Road, Pune',
      date: tomorrowStr,
      status: 'CONFIRMED',
      bookedAt: daysAgo(0),
      earnings: null,
    },
    {
      bookingId: 'BK-002',
      gigId: 'GIG-D-001',
      gigTitle: 'Dinner Peak — Viman Nagar',
      gigType: 'DINNER',
      startTime: makeTime(todayStr, 18),
      endTime: makeTime(todayStr, 22),
      area: 'Viman Nagar, Pune',
      date: todayStr,
      status: 'CONFIRMED',
      bookedAt: daysAgo(1),
      earnings: null,
    },
  ],
  pagination: {
    page: 1, limit: 20, total: 2, totalPages: 1, hasMore: false,
  },
};

export const MOCK_BOOK_GIG_RESPONSE: ApiResponse<GigBookingConfirmation> = {
  success: true,
  message: 'Gig booked successfully! You will be auto-onlined 30 minutes before start.',
  data: {
    bookingId: 'BK-003',
    gigId: 'GIG-B-001',
    message: 'You are booked for Breakfast Slot — Deccan',
    startTime: makeTime(tomorrowStr, 6),
    endTime: makeTime(tomorrowStr, 10),
  },
};

export const MOCK_CANCEL_GIG_RESPONSE: ApiResponse<GigCancellationResponse> = {
  success: true,
  message: 'Gig booking cancelled',
  data: {
    bookingId: 'BK-001',
    message: 'Your booking has been cancelled successfully.',
    refundAmount: 0,
  },
};
