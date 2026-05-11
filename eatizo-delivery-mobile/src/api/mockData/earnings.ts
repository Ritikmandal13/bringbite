// ─── Mock Data: Earnings ───────────────────────────────────────────────────────
// Shapes match exactly what the REST API will return.
// ────────────────────────────────────────────────────────────────────────────────

import type { ApiResponse, PaginatedResponse } from './orders';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface EarningsSummary {
  totalBalance: number;
  pendingBalance: number;
  todayEarnings: number;
  todayDeliveries: number;
  weekEarnings: number;
  weekDeliveries: number;
  monthEarnings: number;
  monthDeliveries: number;
  totalDeliveries: number;
  averageRating: number;
  averagePerDelivery: number;
}

export interface EarningsChartDay {
  date: string;       // YYYY-MM-DD
  dayLabel: string;   // Mon, Tue, etc.
  earnings: number;
  deliveries: number;
}

export interface EarningsChartData {
  period: string;
  totalEarnings: number;
  totalDeliveries: number;
  days: EarningsChartDay[];
}

export type TransactionType = 'DELIVERY_EARNING' | 'TIP' | 'BONUS' | 'SURGE' | 'PENALTY' | 'WITHDRAWAL' | 'CASH_DEPOSIT' | 'ADJUSTMENT';
export type TransactionStatus = 'COMPLETED' | 'PENDING' | 'PROCESSING' | 'FAILED';

export interface Transaction {
  transactionId: string;
  type: TransactionType;
  amount: number;
  description: string;
  orderId: string | null;
  status: TransactionStatus;
  createdAt: string;
}

export interface PocketBalance {
  cashBalance: number;
  onlineBalance: number;
  totalBalance: number;
  cashLimitForBooking: number;
  cashCollected: number;
  deductions: number;
}

export type WithdrawalStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'REJECTED';

export interface Withdrawal {
  withdrawalId: string;
  amount: number;
  status: WithdrawalStatus;
  bankAccount: {
    bankName: string;
    accountNumber: string;
    ifscCode: string;
    holderName: string;
  };
  requestedAt: string;
  processedAt: string | null;
  remarks: string | null;
}

export type DepositStatus = 'COMPLETED' | 'PENDING' | 'FAILED';

export interface Deposit {
  depositId: string;
  amount: number;
  status: DepositStatus;
  paymentMethod: string;
  transactionRef: string;
  depositedAt: string;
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
  const date = new Date(now.getTime() - d * 86400000);
  return dayLabels[date.getDay()];
};

// ─── Mock Data ────────────────────────────────────────────────────────────────

export const MOCK_EARNINGS_SUMMARY: ApiResponse<EarningsSummary> = {
  success: true,
  message: 'Earnings summary fetched successfully',
  data: {
    totalBalance: 24580,
    pendingBalance: 1250,
    todayEarnings: 1250,
    todayDeliveries: 8,
    weekEarnings: 8400,
    weekDeliveries: 42,
    monthEarnings: 24580,
    monthDeliveries: 154,
    totalDeliveries: 154,
    averageRating: 4.82,
    averagePerDelivery: 160,
  },
};

export const MOCK_EARNINGS_CHART: ApiResponse<EarningsChartData> = {
  success: true,
  message: 'Earnings chart fetched successfully',
  data: {
    period: 'last_7_days',
    totalEarnings: 8400,
    totalDeliveries: 42,
    days: [
      { date: formatDate(6), dayLabel: getDayLabel(6), earnings: 980, deliveries: 5 },
      { date: formatDate(5), dayLabel: getDayLabel(5), earnings: 1420, deliveries: 7 },
      { date: formatDate(4), dayLabel: getDayLabel(4), earnings: 1100, deliveries: 6 },
      { date: formatDate(3), dayLabel: getDayLabel(3), earnings: 1650, deliveries: 8 },
      { date: formatDate(2), dayLabel: getDayLabel(2), earnings: 900, deliveries: 4 },
      { date: formatDate(1), dayLabel: getDayLabel(1), earnings: 1100, deliveries: 5 },
      { date: formatDate(0), dayLabel: 'Today', earnings: 1250, deliveries: 7 },
    ],
  },
};

export const MOCK_TRANSACTIONS: PaginatedResponse<Transaction> = {
  success: true,
  message: 'Transactions fetched successfully',
  data: [
    {
      transactionId: 'TXN-001',
      type: 'DELIVERY_EARNING',
      amount: 65,
      description: 'Delivery earning — Goodluck Cafe → Kothrud',
      orderId: 'ORD-20260422-001',
      status: 'COMPLETED',
      createdAt: daysAgo(0),
    },
    {
      transactionId: 'TXN-002',
      type: 'TIP',
      amount: 20,
      description: 'Customer tip — Karan Mehta',
      orderId: 'ORD-20260422-001',
      status: 'COMPLETED',
      createdAt: daysAgo(0),
    },
    {
      transactionId: 'TXN-003',
      type: 'DELIVERY_EARNING',
      amount: 78,
      description: 'Delivery earning — Vaishali Restaurant → Aundh',
      orderId: 'ORD-20260422-002',
      status: 'COMPLETED',
      createdAt: daysAgo(0),
    },
    {
      transactionId: 'TXN-004',
      type: 'SURGE',
      amount: 15,
      description: 'Peak hour surge bonus',
      orderId: 'ORD-20260422-002',
      status: 'COMPLETED',
      createdAt: daysAgo(0),
    },
    {
      transactionId: 'TXN-005',
      type: 'BONUS',
      amount: 100,
      description: 'Complete 10 deliveries bonus',
      orderId: null,
      status: 'COMPLETED',
      createdAt: daysAgo(1),
    },
    {
      transactionId: 'TXN-006',
      type: 'DELIVERY_EARNING',
      amount: 52,
      description: 'Delivery earning — Pizza Hut → Deccan',
      orderId: 'ORD-20260421-010',
      status: 'COMPLETED',
      createdAt: daysAgo(1),
    },
    {
      transactionId: 'TXN-007',
      type: 'WITHDRAWAL',
      amount: -2000,
      description: 'Withdrawal to HDFC Bank ****4521',
      orderId: null,
      status: 'COMPLETED',
      createdAt: daysAgo(2),
    },
    {
      transactionId: 'TXN-008',
      type: 'PENALTY',
      amount: -50,
      description: 'Late pickup penalty — Order ORD-20260419-005',
      orderId: 'ORD-20260419-005',
      status: 'COMPLETED',
      createdAt: daysAgo(3),
    },
    {
      transactionId: 'TXN-009',
      type: 'CASH_DEPOSIT',
      amount: 1500,
      description: 'Cash deposited via Razorpay',
      orderId: null,
      status: 'COMPLETED',
      createdAt: daysAgo(4),
    },
    {
      transactionId: 'TXN-010',
      type: 'ADJUSTMENT',
      amount: 30,
      description: 'Distance recalculation adjustment',
      orderId: 'ORD-20260418-003',
      status: 'PROCESSING',
      createdAt: daysAgo(5),
    },
  ],
  pagination: {
    page: 1,
    limit: 20,
    total: 10,
    totalPages: 1,
    hasMore: false,
  },
};

export const MOCK_POCKET_BALANCE: ApiResponse<PocketBalance> = {
  success: true,
  message: 'Pocket balance fetched successfully',
  data: {
    cashBalance: 3200,
    onlineBalance: 21380,
    totalBalance: 24580,
    cashLimitForBooking: 2000,
    cashCollected: 3200,
    deductions: 0,
  },
};

export const MOCK_WITHDRAWAL_HISTORY: PaginatedResponse<Withdrawal> = {
  success: true,
  message: 'Withdrawal history fetched successfully',
  data: [
    {
      withdrawalId: 'WD-001',
      amount: 2000,
      status: 'COMPLETED',
      bankAccount: {
        bankName: 'HDFC Bank',
        accountNumber: '****4521',
        ifscCode: 'HDFC0001234',
        holderName: 'Test Rider',
      },
      requestedAt: daysAgo(2),
      processedAt: daysAgo(1),
      remarks: 'Processed successfully',
    },
    {
      withdrawalId: 'WD-002',
      amount: 5000,
      status: 'PROCESSING',
      bankAccount: {
        bankName: 'HDFC Bank',
        accountNumber: '****4521',
        ifscCode: 'HDFC0001234',
        holderName: 'Test Rider',
      },
      requestedAt: daysAgo(1),
      processedAt: null,
      remarks: null,
    },
    {
      withdrawalId: 'WD-003',
      amount: 3000,
      status: 'COMPLETED',
      bankAccount: {
        bankName: 'HDFC Bank',
        accountNumber: '****4521',
        ifscCode: 'HDFC0001234',
        holderName: 'Test Rider',
      },
      requestedAt: daysAgo(7),
      processedAt: daysAgo(6),
      remarks: 'Processed successfully',
    },
  ],
  pagination: {
    page: 1, limit: 20, total: 3, totalPages: 1, hasMore: false,
  },
};

export const MOCK_DEPOSIT_HISTORY: PaginatedResponse<Deposit> = {
  success: true,
  message: 'Deposit history fetched successfully',
  data: [
    {
      depositId: 'DEP-001',
      amount: 1500,
      status: 'COMPLETED',
      paymentMethod: 'UPI — Razorpay',
      transactionRef: 'PAY-RZP-001234',
      depositedAt: daysAgo(4),
    },
    {
      depositId: 'DEP-002',
      amount: 2000,
      status: 'COMPLETED',
      paymentMethod: 'UPI — Razorpay',
      transactionRef: 'PAY-RZP-001567',
      depositedAt: daysAgo(10),
    },
    {
      depositId: 'DEP-003',
      amount: 800,
      status: 'FAILED',
      paymentMethod: 'UPI — Razorpay',
      transactionRef: 'PAY-RZP-001890',
      depositedAt: daysAgo(15),
    },
  ],
  pagination: {
    page: 1, limit: 20, total: 3, totalPages: 1, hasMore: false,
  },
};
