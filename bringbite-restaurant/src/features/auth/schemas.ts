import { z } from 'zod';

// ── Reusable field schemas ───────────────────────────────────
const phoneSchema = z
  .string()
  .min(1, 'Phone number is required')
  .regex(/^[6-9][0-9]{9}$/, 'Enter a valid 10-digit number starting with 6-9');

const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .email('Enter a valid email (e.g. name@gmail.com)');

const panSchema = z
  .string()
  .min(1, 'PAN number is required')
  .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format (e.g. ABCDE1234F)');

const ifscSchema = z
  .string()
  .min(1, 'IFSC code is required')
  .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC (e.g. HDFC0001234)');

// ── Step 1 Schema ────────────────────────────────────────────
export const step1Schema = z.object({
  restaurantName: z
    .string()
    .min(1, 'Name is required')
    .min(3, 'Min 3 characters required')
    .max(60, 'Max 60 characters allowed'),

  ownerName: z
    .string()
    .min(1, 'Owner name is required')
    .min(2, 'Too short')
    .regex(/^[a-zA-Z\s.'-]+$/, 'Only letters allowed in name'),

  ownerEmail: emailSchema,

  ownerPhone: z
    .string()
    .min(1, 'Phone number is required')
    .transform(v => v.replace(/^\+91\s*/, '').replace(/\D/g, ''))
    .refine(v => /^[6-9][0-9]{9}$/.test(v), 'Enter a valid 10-digit number starting with 6-9'),

  primaryContact: z
    .string()
    .min(1, 'Contact number is required')
    .transform(v => v.replace(/\D/g, ''))
    .refine(v => /^[6-9][0-9]{9}$/.test(v), 'Enter a valid 10-digit number starting with 6-9'),

  area: z.string().min(1, 'Area / locality is required').min(3, 'Too short'),

  city: z
    .string()
    .min(1, 'City is required')
    .regex(/^[a-zA-Z\s]+$/, 'Only letters allowed'),

  pinCode: z
    .string()
    .optional()
    .refine(v => !v || v.replace(/\D/g, '').length === 0 || v.replace(/\D/g, '').length === 6, {
      message: 'Pin code must be 6 digits',
    }),
});

// ── Step 2 Schema ────────────────────────────────────────────
export const step2Schema = z
  .object({
    panNumber: panSchema,
    panName: z.string().min(1, 'Name on PAN is required'),

    gstRegistered: z.enum(['yes', 'no']),
    gstNumber: z.string().optional(),

    fssaiNumber: z
      .string()
      .min(1, 'FSSAI number is required')
      .regex(/^\d{14}$/, 'FSSAI must be exactly 14 digits'),

    fssaiExpiry: z
      .string()
      .min(1, 'Expiry date is required')
      .refine(v => new Date(v) > new Date(), { message: 'FSSAI license has expired' }),

    accountNumber: z.string().min(1, 'Account number is required').min(9, 'Account number too short'),
    reAccountNumber: z.string().min(1, 'Please re-enter account number'),

    ifsc: ifscSchema,

    accountType: z.string().min(1, 'Account type is required'),
    accountHolder: z.string().min(1, 'Account holder name is required'),
  })
  .refine(d => d.accountNumber === d.reAccountNumber, {
    message: 'Account numbers do not match',
    path: ['reAccountNumber'],
  })
  .refine(
    d => {
      if (d.gstRegistered === 'yes' && d.gstNumber?.trim()) {
        return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(d.gstNumber.toUpperCase());
      }
      return true;
    },
    { message: 'Invalid GST format (e.g. 22AAAAA0000A1Z5)', path: ['gstNumber'] }
  );

// ── Step 3 Schema ────────────────────────────────────────────
export const step3PhoneSchema = z.object({
  phone: z
    .string()
    .min(1, 'Phone number is required')
    .transform(v => v.replace(/^\+91\s*/, '').replace(/\D/g, ''))
    .refine(v => /^[6-9][0-9]{9}$/.test(v), 'Enter a valid 10-digit number starting with 6-9'),
});

export const step3PasswordSchema = z
  .object({
    password: z
      .string()
      .min(1, 'Password is required')
      .min(8, 'Min 8 characters required')
      .max(32, 'Max 32 characters allowed')
      .regex(/[A-Z]/, 'At least one uppercase letter required')
      .regex(/[a-z]/, 'At least one lowercase letter required')
      .regex(/[0-9]/, 'At least one number required')
      .regex(/[^A-Za-z0-9]/, 'At least one special character required (!@#$...)'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine(d => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

// ── Helper: parse a single field and return error string ─────
export function validateField<T extends z.ZodTypeAny>(
  schema: T,
  value: unknown
): string {
  const result = schema.safeParse(value);
  if (result.success) return '';
  return result.error.issues[0]?.message ?? 'Invalid value';
}

// ── Helper: parse full object, return errors map ─────────────
export function validateSchema<T extends z.ZodTypeAny>(
  schema: T,
  data: unknown
): Record<string, string> {
  const result = schema.safeParse(data);
  if (result.success) return {};
  const errors: Record<string, string> = {};
  result.error.issues.forEach(e => {
    const key = e.path[0] as string;
    if (key && !errors[key]) errors[key] = e.message;
  });
  return errors;
}
