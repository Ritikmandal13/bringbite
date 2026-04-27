// ─── Mock Data: Profile & Settings ─────────────────────────────────────────────
// Shapes match exactly what the REST API will return.
// ────────────────────────────────────────────────────────────────────────────────

import type { ApiResponse } from './orders';

// ─── Types ────────────────────────────────────────────────────────────────────

export type PartnerStatus = 'VERIFIED' | 'PENDING' | 'REJECTED' | 'SUSPENDED';
export type DocumentVerificationStatus = 'VERIFIED' | 'PENDING' | 'REJECTED' | 'NOT_UPLOADED';
export type VehicleType = 'BIKE' | 'SCOOTER' | 'EV' | 'CYCLE';
export type JobType = 'FULL_TIME' | 'PART_TIME';
export type ShiftPreference = 'MORNING' | 'AFTERNOON' | 'EVENING' | 'FLEXIBLE';

export interface PartnerDocument {
  documentId: string;
  type: 'AADHAR' | 'PAN' | 'DRIVING_LICENSE' | 'VEHICLE_RC' | 'PROFILE_PHOTO';
  label: string;
  url: string | null;
  verificationStatus: DocumentVerificationStatus;
  rejectionReason: string | null;
  uploadedAt: string | null;
  verifiedAt: string | null;
}

export interface BankDetails {
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  holderName: string;
  isVerified: boolean;
}

export interface PartnerRatings {
  averageRating: number;
  totalRatings: number;
  fiveStar: number;
  fourStar: number;
  threeStar: number;
  twoStar: number;
  oneStar: number;
}

export interface PartnerProfile {
  partnerId: string;
  name: string;
  email: string;
  phone: string;
  profilePhoto: string | null;
  status: PartnerStatus;
  vehicleType: VehicleType;
  vehicleNumber: string;
  vehicleModel: string;
  city: string;
  area: string;
  zone: string;
  jobType: JobType;
  shiftPreference: ShiftPreference;
  documents: PartnerDocument[];
  bankDetails: BankDetails;
  ratings: PartnerRatings;
  totalDeliveries: number;
  totalEarnings: number;
  memberSince: string;
  referralCode: string;
  isOnline: boolean;
  lastActiveAt: string;
}

export interface AppSettings {
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  darkMode: boolean;
  language: string;
  locationTracking: boolean;
  autoAcceptOrders: boolean;
  orderAlertVolume: number; // 0-100
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const now = new Date();
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();

// ─── Mock Data ────────────────────────────────────────────────────────────────

export const MOCK_PARTNER_PROFILE: ApiResponse<PartnerProfile> = {
  success: true,
  message: 'Profile fetched successfully',
  data: {
    partnerId: 'DEL-0000456',
    name: 'Test Rider',
    email: 'rider@bringbite.com',
    phone: '+911234567890',
    profilePhoto: null,
    status: 'VERIFIED',
    vehicleType: 'BIKE',
    vehicleNumber: 'MH12AB1234',
    vehicleModel: 'Honda Activa',
    city: 'Pune',
    area: 'Deccan',
    zone: 'West Pune',
    jobType: 'FULL_TIME',
    shiftPreference: 'FLEXIBLE',
    documents: [
      {
        documentId: 'DOC-001',
        type: 'PROFILE_PHOTO',
        label: 'Profile Photo',
        url: null,
        verificationStatus: 'VERIFIED',
        rejectionReason: null,
        uploadedAt: daysAgo(30),
        verifiedAt: daysAgo(29),
      },
      {
        documentId: 'DOC-002',
        type: 'AADHAR',
        label: 'Aadhar Card',
        url: null,
        verificationStatus: 'VERIFIED',
        rejectionReason: null,
        uploadedAt: daysAgo(30),
        verifiedAt: daysAgo(29),
      },
      {
        documentId: 'DOC-003',
        type: 'PAN',
        label: 'PAN Card',
        url: null,
        verificationStatus: 'VERIFIED',
        rejectionReason: null,
        uploadedAt: daysAgo(30),
        verifiedAt: daysAgo(29),
      },
      {
        documentId: 'DOC-004',
        type: 'DRIVING_LICENSE',
        label: 'Driving License',
        url: null,
        verificationStatus: 'PENDING',
        rejectionReason: null,
        uploadedAt: daysAgo(5),
        verifiedAt: null,
      },
      {
        documentId: 'DOC-005',
        type: 'VEHICLE_RC',
        label: 'Vehicle Registration Certificate',
        url: null,
        verificationStatus: 'NOT_UPLOADED',
        rejectionReason: null,
        uploadedAt: null,
        verifiedAt: null,
      },
    ],
    bankDetails: {
      bankName: 'HDFC Bank',
      accountNumber: '****4521',
      ifscCode: 'HDFC0001234',
      holderName: 'Test Rider',
      isVerified: true,
    },
    ratings: {
      averageRating: 4.82,
      totalRatings: 142,
      fiveStar: 98,
      fourStar: 32,
      threeStar: 8,
      twoStar: 3,
      oneStar: 1,
    },
    totalDeliveries: 154,
    totalEarnings: 24580,
    memberSince: daysAgo(90),
    referralCode: 'BRINGBITE-TEST',
    isOnline: false,
    lastActiveAt: daysAgo(0),
  },
};

export const MOCK_PROFILE_UPDATE_RESPONSE: ApiResponse<{ updatedFields: string[] }> = {
  success: true,
  message: 'Profile updated successfully',
  data: {
    updatedFields: ['name', 'email', 'vehicleNumber'],
  },
};

export const MOCK_APP_SETTINGS: ApiResponse<AppSettings> = {
  success: true,
  message: 'Settings fetched successfully',
  data: {
    notificationsEnabled: true,
    soundEnabled: true,
    vibrationEnabled: true,
    darkMode: false,
    language: 'en',
    locationTracking: true,
    autoAcceptOrders: false,
    orderAlertVolume: 80,
  },
};

export const MOCK_SETTINGS_UPDATE_RESPONSE: ApiResponse<AppSettings> = {
  success: true,
  message: 'Settings updated successfully',
  data: {
    notificationsEnabled: true,
    soundEnabled: true,
    vibrationEnabled: true,
    darkMode: false,
    language: 'en',
    locationTracking: true,
    autoAcceptOrders: false,
    orderAlertVolume: 80,
  },
};
