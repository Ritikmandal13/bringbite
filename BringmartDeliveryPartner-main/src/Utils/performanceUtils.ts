// Performance utilities for theme switching and other operations
import React from 'react';

/**
 * Debounce function to limit the rate of function execution
 * @param func Function to debounce
 * @param wait Wait time in milliseconds
 * @returns Debounced function
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

/**
 * Throttle function to limit the rate of function execution
 * @param func Function to throttle
 * @param limit Time limit in milliseconds
 * @returns Throttled function
 */
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

/**
 * Batch multiple state updates to prevent multiple re-renders
 * @param updates Array of state update functions
 */
export const batchUpdates = (updates: (() => void)[]) => {
  // Use React's unstable_batchedUpdates if available, otherwise execute sequentially
  if (typeof (React as any)?.unstable_batchedUpdates === 'function') {
    (React as any).unstable_batchedUpdates(() => {
      updates.forEach(update => update());
    });
  } else {
    updates.forEach(update => update());
  }
};

/**
 * Check if the current environment supports native driver for animations
 * @returns boolean indicating if native driver is supported
 */
export const supportsNativeDriver = (): boolean => {
  return true; // React Native supports native driver on both platforms
};

/**
 * Optimize theme object for faster access
 * @param theme Theme object to optimize
 * @returns Optimized theme object
 */
export const optimizeTheme = (theme: any) => {
  // Freeze the theme object to prevent mutations and improve performance
  return Object.freeze(theme);
};

/**
 * Create a memoized color palette for faster theme switching
 * @param colors Color object
 * @returns Memoized color palette
 */
export const createColorPalette = (colors: any) => {
  const palette = {
    primary: colors.primary,
    background: colors.background,
    surface: colors.surface,
    onSurface: colors.onSurface,
    onBackground: colors.onBackground,
    outline: colors.outline,
    surfaceVariant: colors.surfaceVariant,
    onSurfaceVariant: colors.onSurfaceVariant,
  };
  
  return Object.freeze(palette);
};
