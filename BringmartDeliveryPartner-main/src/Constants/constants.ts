// App Constants
export const COLORS = {
  primary: '#14368c',
  secondary: '#FF8A3D',
  gray: '#6B7280',
  lightGray: '#F3F4F6',
  darkGray: '#374151',
  overlay: 'rgba(0, 0, 0, 0.6)',
  white: '#FFFFFF',
  black: '#000000',

  // Gray scale
  gray50: '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',
  gray800: '#1F2937',
  gray900: '#111827',

  // Red scale
  red50: '#FEF2F2',
  red100: '#FEE2E2',
  red200: '#FECACA',
  red300: '#FCA5A5',
  red400: '#F87171',
  red500: '#EF4444',
  red600: '#DC2626',
  red700: '#B91C1C',
  red800: '#991B1B',
  red900: '#7F1D1D',

  // Blue scale
  blue50: '#EFF6FF',
  blue100: '#DBEAFE',
  blue200: '#BFDBFE',
  blue300: '#93C5FD',
  blue400: '#60A5FA',
  blue500: '#3B82F6',
  blue600: '#2563EB',
  blue700: '#1D4ED8',
  blue800: '#1E40AF',
  blue900: '#1E3A8A',

  lightBlue: 'rgba(203, 238, 250, 0.1)',
  green: '#10B981',

  // Additional colors for GigsScreen
  blue: '#3B82F6',
  yellow: '#FCD34D',
  orange: '#FF8A3D',
  purple: '#8B5CF6',
};

// Typography Constants
export const FONTS = {
  // Font Families - Using system fonts for consistency across devices
  family: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
    light: 'System',
    thin: 'System',
  },

  // Font Sizes - Consistent across all devices
  size: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
    '6xl': 60,
  },

  // Font Weights - Using React Native compatible values
  weight: {
    thin: '100' as const,
    light: '300' as const,
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
    black: '900' as const,
  },

  // Line Heights
  lineHeight: {
    none: 1,
    tight: 1.25,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2,
  },

  // Letter Spacing
  letterSpacing: {
    tighter: -0.05,
    tight: -0.025,
    normal: 0,
    wide: 0.025,
    wider: 0.05,
    widest: 0.1,
  },
};

// Typography Styles - Predefined text styles for consistency
export const TYPOGRAPHY = {
  // Headings
  h1: {
    fontSize: FONTS.size['4xl'],
    fontWeight: FONTS.weight.bold,
    lineHeight: FONTS.lineHeight.tight,
    letterSpacing: FONTS.letterSpacing.tight,
  },
  h2: {
    fontSize: FONTS.size['3xl'],
    fontWeight: FONTS.weight.bold,
    lineHeight: FONTS.lineHeight.tight,
    letterSpacing: FONTS.letterSpacing.tight,
  },
  h3: {
    fontSize: FONTS.size['2xl'],
    fontWeight: FONTS.weight.semibold,
    lineHeight: FONTS.lineHeight.snug,
    letterSpacing: FONTS.letterSpacing.normal,
  },
  h4: {
    fontSize: FONTS.size.xl,
    fontWeight: FONTS.weight.semibold,
    lineHeight: FONTS.lineHeight.snug,
    letterSpacing: FONTS.letterSpacing.normal,
  },
  h5: {
    fontSize: FONTS.size.lg,
    fontWeight: FONTS.weight.semibold,
    lineHeight: FONTS.lineHeight.snug,
    letterSpacing: FONTS.letterSpacing.normal,
  },
  h6: {
    fontSize: FONTS.size.sm,
    fontWeight: FONTS.weight.normal,
    lineHeight: FONTS.lineHeight.snug,
    letterSpacing: FONTS.letterSpacing.normal,
  },
  // Body Text
  body: {
    fontSize: FONTS.size.base,
    fontWeight: FONTS.weight.normal,
    lineHeight: FONTS.lineHeight.relaxed,
    letterSpacing: FONTS.letterSpacing.normal,
  },
  bodyLarge: {
    fontSize: FONTS.size.lg,
    fontWeight: FONTS.weight.normal,
    lineHeight: FONTS.lineHeight.relaxed,
    letterSpacing: FONTS.letterSpacing.normal,
  },
  bodySmall: {
    fontSize: FONTS.size.sm,
    fontWeight: FONTS.weight.normal,
    lineHeight: FONTS.lineHeight.relaxed,
    letterSpacing: FONTS.letterSpacing.normal,
  },

  // Caption
  caption: {
    fontSize: FONTS.size.xs,
    fontWeight: FONTS.weight.normal,
    lineHeight: FONTS.lineHeight.normal,
    letterSpacing: FONTS.letterSpacing.wide,
  },

  // Button Text
  button: {
    fontSize: FONTS.size.base,
    fontWeight: FONTS.weight.semibold,
    lineHeight: FONTS.lineHeight.none,
    letterSpacing: FONTS.letterSpacing.wide,
  },
  buttonLarge: {
    fontSize: FONTS.size.lg,
    fontWeight: FONTS.weight.semibold,
    lineHeight: FONTS.lineHeight.none,
    letterSpacing: FONTS.letterSpacing.wide,
  },
};

// Spacing Constants
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
  '4xl': 96,
};

// Border Radius Constants
export const BORDER_RADIUS = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  '3xl': 32,
  full: 9999,
};

// Shadow Constants
export const SHADOWS = {
  sm: {
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  lg: {
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 5,
  },
  xl: {
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 25,
    elevation: 8,
  },
};

// App config moved to separate config.ts file

export const URLS = {
  baseUrl: 'https://admin.bringmart.in/',
  authUrl: 'https://auth.bringmart.in',  
  deliveryUrl: 'https://delivery.bringmart.in',
};

// Company Information
export const COMPANY = {
  name: 'BringMart Technologies',
  fullName: 'BringMart Ecommerce Pvt. Ltd.',
  email: 'support@bringmart.com',
  supportEmail: 'deliverysupport@bringmart.in',
  phone: '0657-3161080',
  website: 'www.bringmart.com',
  websiteUrl: 'https://www.bringmart.com',
  address: 'BringMart Ecommerce Pvt. Ltd.',
  copyright: '© 2024 BringMart Technologies. All rights reserved.',
  tagline: 'Made with ❤️ for delivery partners',
};

// Re-export config for backward compatibility
export { APP_CONFIG } from '../Config/config';
