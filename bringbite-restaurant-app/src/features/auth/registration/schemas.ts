import { z } from 'zod';

export const step1Schema = z.object({
  partnerType: z.enum(['RESTAURANT', 'TIFFIN']),
  restaurantName: z.string().min(3, 'Restaurant name must be at least 3 characters'),
  profileImage: z.any().nullable(),
  ownerName: z.string().min(3, 'Owner name must be at least 3 characters'),
  ownerEmail: z.string().email('Invalid email address'),
  ownerPhone: z.string().regex(/^\+91 \d{10}$/, 'Invalid phone number (must be +91 XXXXXXXXXX)'),
  primaryContact: z.string().regex(/^\d{10}$/, 'Invalid contact number (10 digits)'),
  area: z.string().min(3, 'Area is required'),
  city: z.string().min(2, 'City is required'),
  shopNo: z.string().min(1, 'Shop No/Building No is required'),
  floor: z.string().optional(),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().regex(/^\d{6}$/, 'Invalid pincode (6 digits)'),
  landmark: z.string().optional(),
});

export const step2Schema = z.object({
  panNumber: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN number format'),
  panName: z.string().min(3, 'Name on PAN must be at least 3 characters'),
  panFile: z.any().nullable(),
  gstRegistered: z.enum(['yes', 'no']),
  gstNumber: z.string().optional().refine((val) => {
    if (!val) return true;
    return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(val);
  }, 'Invalid GST number format'),
  fssaiNumber: z.string().regex(/^\d{14}$/, 'FSSAI number must be 14 digits'),
  fssaiExpiry: z.string().min(1, 'FSSAI expiry date is required'),
  fssaiFile: z.any().nullable(),
  accountNumber: z.string().min(9, 'Invalid account number').max(18, 'Invalid account number'),
  reAccountNumber: z.string(),
  ifsc: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC code format'),
  accountType: z.string(),
  accountHolder: z.string().min(3, 'Account holder name is required'),
}).refine((data) => data.accountNumber === data.reAccountNumber, {
  message: "Account numbers don't match",
  path: ["reAccountNumber"],
});

export const step3Schema = z.object({
  phone: z.string().regex(/^\+91 \d{10}$/, 'Invalid phone number'),
  otp: z.string().length(6, 'OTP must be 6 digits'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type Step1Input = z.infer<typeof step1Schema>;
export type Step2Input = z.infer<typeof step2Schema>;
export type Step3Input = z.infer<typeof step3Schema>;
