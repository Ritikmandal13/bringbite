import { z } from 'zod';

// ─── Login (Phone) ────────────────────────────────────────────
export const phoneSchema = z.object({
  phone: z
    .string()
    .length(10, 'Enter a valid 10-digit mobile number')
    .regex(/^\d+$/, 'Enter a valid 10-digit mobile number')
    .regex(/^[6-9]/, 'Enter a valid 10-digit mobile number'),
});

export type PhoneFormData = z.infer<typeof phoneSchema>;

// ─── Login (OTP) ──────────────────────────────────────────────
export const otpSchema = z.object({
  otp: z
    .string()
    .length(6, 'Enter the 6-digit OTP')
    .regex(/^\d+$/, 'Enter the 6-digit OTP'),
});

export type OTPFormData = z.infer<typeof otpSchema>;

// ─── Registration ────────────────────────────────────────────
export const registrationSchema = z.object({
  fullName: z
    .string()
    .min(3, 'Name must be at least 3 characters')
    .max(50, 'Name must be at most 50 characters')
    .regex(/^[a-zA-Z\s]+$/, 'Name can only contain letters and spaces'),
  email: z
    .union([
      z.string().email('Please enter a valid email address'),
      z.literal('')
    ]).optional(),
  address: z
    .string()
    .min(10, 'Please enter your complete address (minimum 10 characters)'),
  city: z
    .string()
    .min(2, 'Please enter a valid city'),
  state: z
    .string()
    .min(2, 'Please enter a valid state'),
  vehicleType: z
    .string()
    .min(1, 'Please select a vehicle type'),
  vehicleModel: z
    .string()
    .optional(),
  vehicleNumber: z
    .string()
    .transform(val => val.replace(/\s/g, ''))
    .refine(val => val.length >= 6, { message: 'Please enter a valid vehicle number (e.g. MH12AB1234)' }),
  panNumber: z
    .string()
    .transform(val => val.trim().toUpperCase())
    .refine(val => /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(val), { message: 'Please enter a valid 10-character PAN number' }),
  aadharNumber: z
    .string()
    .transform(val => val.replace(/\s/g, ''))
    .refine(val => /^\d{12}$/.test(val), { message: 'Please enter a valid 12-digit Aadhar number' })
});

export type RegistrationFormData = z.infer<typeof registrationSchema>;

// ─── Bank Details ────────────────────────────────────────────
export const bankDetailsSchema = z.object({
  accountHolderName: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .regex(/^[a-zA-Z\s]+$/, 'Name can only contain letters and spaces'),
  bankName: z
    .string()
    .min(3, 'Bank name must be at least 3 characters'),
  accountNumber: z
    .string()
    .regex(/^\d+$/, 'Account number must contain only digits')
    .min(9, 'Account number must be at least 9 digits')
    .max(18, 'Account number must be at most 18 digits'),
  confirmAccountNumber: z
    .string()
    .min(1, 'Please confirm your account number'),
  ifscCode: z
    .string()
    .transform(val => val.toUpperCase())
    .refine(val => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(val), {
      message: 'Enter a valid IFSC code (e.g. SBIN0001234)',
    }),
  accountType: z
    .string()
    .min(1, 'Please select an account type'),
}).refine(data => data.accountNumber === data.confirmAccountNumber, {
  message: 'Account numbers do not match',
  path: ['confirmAccountNumber'],
});

export type BankDetailsFormData = z.infer<typeof bankDetailsSchema>;
