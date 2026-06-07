import { z } from 'zod';

// ─── Phone Number ────────────────────────────────────────────
export const phoneSchema = z.object({
  phone: z
    .string()
    .length(10, 'Enter a valid 10-digit mobile number')
    .regex(/^\d+$/, 'Enter a valid 10-digit mobile number')
    .regex(/^[6-9]/, 'Enter a valid 10-digit mobile number'),
});

export type PhoneFormData = z.infer<typeof phoneSchema>;

// ─── OTP ─────────────────────────────────────────────────────
export const otpSchema = z.object({
  otp: z
    .string()
    .length(6, 'Enter the 6-digit OTP')
    .regex(/^\d+$/, 'Enter the 6-digit OTP'),
});

export type OTPFormData = z.infer<typeof otpSchema>;

const commonNameSchema = z
  .string()
  .min(2, 'Name must be at least 2 characters')
  .max(40, 'Name must be at most 40 characters')
  .regex(/^[a-zA-Z\s\'-]+$/, 'Only alphabets, spaces, apostrophes, and hyphens allowed')
  .refine((val) => val.trim().length >= 2, { message: 'Name must be at least 2 characters' })
  .refine((val) => !/(.)\1{3,}/.test(val), { message: 'Please enter a realistic name' })
  .refine((val) => !/[^\s]{21,}/.test(val), { message: 'Words cannot exceed 20 characters' });

const commonEmailSchema = z.union([
  z.string().email('Please enter a valid email address'),
  z.literal(''),
]);

// ─── User Setup (name required, email optional) ─────────────
export const userSetupSchema = z.object({
  name: z
    .string()
    .min(1, 'Please enter your name')
    .transform((val) => val.trim()) // Trim first
    .pipe(
      z
        .string()
        .min(2, 'Name must be at least 2 characters')
        .max(30, 'Name must be at most 30 characters')
        .regex(/^[a-zA-Z\s]+$/, 'Name can only contain letters and spaces')
        .refine((val) => !/\s{2,}/.test(val), {
          message: 'Name cannot have consecutive spaces',
        })
        .refine((val) => val.trim().length === val.length, {
          message: 'Name cannot have leading or trailing spaces',
        })
    ),

  email: z
    .string()
    .max(254, 'Email address is too long (max 254 characters)')
    .transform((val) => val.trim().toLowerCase())
    .refine(
      (val) => {
        // Empty string is valid (optional field)
        if (val === '') return true;
        
        // RFC 5321 email validation with strict character whitelist
        // Format: localpart@domain.tld where TLD is 2-6 letters only
        const emailRegex = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,6}$/;
        if (!emailRegex.test(val)) return false;
        
        // Split into local and domain parts
        const parts = val.split('@');
        if (parts.length !== 2) return false;
        
        const [localPart, domain] = parts;
        
        // Ensure local part and domain are not empty
        if (localPart.length === 0 || domain.length === 0) return false;
        
        // RFC 5321: Local part max 64 characters
        if (localPart.length > 64) return false;
        
        // RFC 5321: Domain part max 255 characters
        if (domain.length > 255) return false;
        
        // Ensure TLD exists and is valid
        const domainParts = domain.split('.');
        if (domainParts.length < 2) return false;
        
        // Check for empty labels (e.g., user@.com or user@gmail..com)
        if (domainParts.some(part => part.length === 0)) return false;
        
        const tld = domainParts[domainParts.length - 1];
        if (!/^[a-zA-Z]{2,6}$/.test(tld)) return false;
        
        return true;
      },
      { message: 'Please enter a valid email address' }
    )
    .optional()
    .or(z.literal('')),
});

export type UserSetupFormData = z.infer<typeof userSetupSchema>;

// ─── Profile Edit (name required, email optional) ───────────
export const profileEditSchema = z.object({
  name: z
    .string()
    .min(1, 'Please enter your name')
    .transform((val) => val.trim())
    .pipe(
      z
        .string()
        .min(2, 'Name must be at least 2 characters')
        .max(30, 'Name must be at most 30 characters')
        .regex(/^[a-zA-Z\s]+$/, 'Name can only contain letters and spaces')
        .refine((val) => !/\s{2,}/.test(val), {
          message: 'Name cannot have consecutive spaces',
        })
        .refine((val) => val.trim().length === val.length, {
          message: 'Name cannot have leading or trailing spaces',
        })
    ),

  email: z
    .string()
    .max(254, 'Email address is too long (max 254 characters)')
    .transform((val) => val.trim().toLowerCase())
    .refine(
      (val) => {
        // Empty string is valid (optional field)
        if (val === '') return true;
        
        // RFC 5321 email validation with strict character whitelist
        // Format: localpart@domain.tld where TLD is 2-6 letters only
        const emailRegex = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,6}$/;
        if (!emailRegex.test(val)) return false;
        
        // Split into local and domain parts
        const parts = val.split('@');
        if (parts.length !== 2) return false;
        
        const [localPart, domain] = parts;
        
        // Ensure local part and domain are not empty
        if (localPart.length === 0 || domain.length === 0) return false;
        
        // RFC 5321: Local part max 64 characters
        if (localPart.length > 64) return false;
        
        // RFC 5321: Domain part max 255 characters
        if (domain.length > 255) return false;
        
        // Ensure TLD exists and is valid
        const domainParts = domain.split('.');
        if (domainParts.length < 2) return false;
        
        // Check for empty labels (e.g., user@.com or user@gmail..com)
        if (domainParts.some(part => part.length === 0)) return false;
        
        const tld = domainParts[domainParts.length - 1];
        if (!/^[a-zA-Z]{2,6}$/.test(tld)) return false;
        
        return true;
      },
      { message: 'Please enter a valid email address' }
    )
    .optional()
    .or(z.literal('')),
});

export type ProfileEditFormData = z.infer<typeof profileEditSchema>;

// ─── Address Save (from map selection screen) ────────────────
export const addressSaveSchema = z.object({
  flatNumber: z.string().max(100, 'Too long'),
  landmark: z.string().max(100, 'Too long'),
});

export type AddressSaveFormData = z.infer<typeof addressSaveSchema>;

// ─── Tiffin Add Address ──────────────────────────────────────
export const addAddressSchema = z.object({
  details: z.string().max(100, 'Enter a complete address'),
  area: z
    .string()
    .min(2, 'Enter a valid area')
    .max(100, 'Too long'),
  city: z
    .string()
    .min(2, 'Enter a valid city')
    .max(50, 'Too long'),
  stateRegion: z
    .string()
    .min(2, 'Enter a valid state')
    .max(50, 'Too long'),
  pincode: z
    .string()
    .length(6, 'Enter a valid 6-digit pincode')
    .regex(/^\d+$/, 'Enter a valid 6-digit pincode'),
  customLabel: z.union([
    z.string().min(2, 'Enter a name for this address').max(30, 'Enter a name for this address'),
    z.literal(''),
  ]),
});

export type AddAddressFormData = z.infer<typeof addAddressSchema>;
