import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo, useCallback, useRef } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import { COLORS } from '../Constants/constants';
import { ToastService } from '../Utils/ToastService';

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: typeof MD3LightTheme;
  themeMode: ThemeMode;
  toggleTheme: (mode: ThemeMode) => Promise<void>;
  isDark: boolean;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = '@app_theme';

// Pre-computed theme objects for better performance
const customLightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: COLORS.primary,
    onPrimary: '#ffffff',
    background: COLORS.gray200,
    surface: COLORS.white,
    onSurface: COLORS.gray900,
    onBackground: COLORS.gray900,
    outline: COLORS.gray200,
    surfaceVariant: COLORS.gray100,
    onSurfaceVariant: COLORS.gray500,
  },
};

const customDarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: COLORS.primary,
    onPrimary: '#ffffff',
    background: '#1a1a1a',
    surface: '#2d2d2d',
    onSurface: '#ffffff',
    onBackground: '#ffffff',
    outline: '#404040',
    surfaceVariant: '#404040',
    onSurfaceVariant: '#b3b3b3',
  },
};

// Pre-computed themes object for instant access
const THEMES = {
  light: customLightTheme,
  dark: customDarkTheme,
} as const;

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');
  const isInitialized = useRef(false);
  const lastToggleTime = useRef(0);

  // Memoize theme calculation for better performance
  const currentTheme = useMemo(() => {
    if (themeMode === 'system') {
      return systemColorScheme === 'dark' ? THEMES.dark : THEMES.light;
    }
    return THEMES[themeMode];
  }, [themeMode, systemColorScheme]);

  // Memoize isDark calculation
  const isDark = useMemo(() => {
    return themeMode === 'dark' || (themeMode === 'system' && systemColorScheme === 'dark');
  }, [themeMode, systemColorScheme]);

  // Load theme on mount
  useEffect(() => {
    if (!isInitialized.current) {
      loadTheme();
      isInitialized.current = true;
    }
  }, []);

  const loadTheme = useCallback(async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
        setThemeMode(savedTheme as ThemeMode);
      }
    } catch (error) {
      ToastService.showError('Error loading theme');
    }
  }, []);

  // Optimized toggleTheme with immediate state update and performance optimization
  const toggleTheme = useCallback(async (mode: ThemeMode) => {
    const now = Date.now();
    
    // Prevent rapid theme switching (minimum 100ms between toggles)
    if (now - lastToggleTime.current < 100) {
      return;
    }
    
    lastToggleTime.current = now;
    
    // Update state immediately for instant UI response
    setThemeMode(mode);
    
    // Save to storage in background (non-blocking) with error handling
    AsyncStorage.setItem(THEME_STORAGE_KEY, mode).catch((error) => {
      ToastService.showError('Error saving theme');
    });
  }, []);

  // Memoize context value to prevent unnecessary re-renders
  const value: ThemeContextType = useMemo(() => ({
    theme: currentTheme,
    themeMode,
    toggleTheme,
    isDark,
  }), [currentTheme, themeMode, toggleTheme, isDark]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
