/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useMemo, useEffect, useState, useCallback } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import AppNavigator from './src/navigation/AppNavigator';
import { navigationRef } from './src/Utils/NavigationService';
import { ThemeProvider, useTheme } from './src/Contexts/ThemeContext';
import { LoadingProvider, useLoading } from './src/Contexts/LoadingContext';
import { OnlineStatusProvider } from './src/Contexts/OnlineStatusContext';
import { OrderModalProvider } from './src/Contexts/OrderModalContext';
import { ToastProvider, useToast } from './src/Contexts/ToastContext';
import { LiveTrackingProvider } from './src/Contexts/LiveTrackingContext';
import { LanguageProvider } from './src/Contexts/LanguageContext';
import { Provider } from 'react-redux';
import { store } from './src/store';
import './src/i18n'; // Initialize i18next
import { useAppSelector, useAppDispatch } from './src/store/hooks';
import { loadUserFromStorage } from './src/store/slices/authSlice';
import { FullScreenLoader } from './src/Components/Common/Loader/Loader';
import { useGlobalLiveTracking } from './src/Hooks/useGlobalLiveTracking';
import './src/Config/firebaseConfig'; // Import Firebase configuration
import auth from '@react-native-firebase/auth';
import FCMService from './src/Services/FCMService';
import { ToastService } from './src/Utils/ToastService';
import SettingsService from './src/Services/SettingsService';

// Authentication Flow Component
const AuthFlow: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, isLoading } = useAppSelector((state) => state.auth);
  const { isLoading: appLoading } = useLoading();

  // Load user from storage on app start
  useEffect(() => {
    dispatch(loadUserFromStorage());
  }, [dispatch]); 

  const initialRoute = isAuthenticated ? 'Dashboard' : 'Splash'; 

  return <AppNavigator initialRoute={initialRoute} />;
};

// App Content Component that uses the theme
const AppContent: React.FC = () => {
  const { theme, isDark } = useTheme();
  const { isLoading: appLoading } = useLoading();
  const { showToast } = useToast();
  
  // Initialize ToastService for non-React files
  useEffect(() => {
    ToastService.init(showToast);
  }, [showToast]);
  
  // Initialize global live tracking
  useGlobalLiveTracking();

  // Initialize FCM Service
  useEffect(() => {
    FCMService.initialize();
    
    return () => {
      FCMService.destroy();
    };
  }, []);

  // Initialize default settings on app start
  useEffect(() => {
    SettingsService.initializeDefaults();
  }, []);

  // Memoize navigation theme to prevent unnecessary re-renders
  const navigationTheme = useMemo(() => ({
    dark: isDark,
    colors: {
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.onSurface,
      border: theme.colors.outline,
      notification: theme.colors.primary,
    },
    fonts: {
      regular: {
        fontFamily: 'System',
        fontWeight: '400' as const,
      },
      medium: {
        fontFamily: 'System',
        fontWeight: '500' as const,
      },
      bold: {
        fontFamily: 'System',
        fontWeight: '700' as const,
      },
      heavy: {
        fontFamily: 'System',
        fontWeight: '900' as const,
      },
    },
  }), [theme.colors, isDark]);

  return (
      <PaperProvider theme={theme}>
      <NavigationContainer ref={navigationRef} theme={navigationTheme}>
        <StatusBar 
          barStyle={isDark ? 'light-content' : 'dark-content'} 
          backgroundColor={theme.colors.primary}
        />
        <AuthFlow />
        <FullScreenLoader 
          visible={appLoading}
        />
      </NavigationContainer>
    </PaperProvider>
  );
};

function App() {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState();
  const [firebaseInitialized, setFirebaseInitialized] = useState(false);

  // Check Firebase initialization
  useEffect(() => {
    try {
      // This will throw an error if Firebase is not initialized
      auth().app;
      setFirebaseInitialized(true); 
    } catch (error) {
      // Even if Firebase fails, continue to show splash screen
      setFirebaseInitialized(true);
    }
  }, []);

  // Handle user state changes
  const onAuthStateChanged = useCallback((user: any) => {
    setUser(user);
    if (initializing) setInitializing(false);
  }, [initializing]);

  useEffect(() => {
    if (firebaseInitialized) {
      const subscriber = auth().onAuthStateChanged(onAuthStateChanged);
      return subscriber; // unsubscribe on unmount
    } else {
      // If Firebase not initialized, still allow app to proceed after a short delay
      const timer = setTimeout(() => {
        setInitializing(false);
      }, 100);
      return () => clearTimeout(timer);
  }
  }, [firebaseInitialized, onAuthStateChanged]);

  // Always show the app content (splash screen will be shown first via navigation)
  // Remove the loaders that were showing before splash screen
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemeProvider>
          <LanguageProvider>
            <LoadingProvider>
              <ToastProvider>
                <OnlineStatusProvider>
                  <OrderModalProvider>
                    <LiveTrackingProvider>
                      <AppContent />
                    </LiveTrackingProvider>
                  </OrderModalProvider>
                </OnlineStatusProvider>
              </ToastProvider>
            </LoadingProvider>
          </LanguageProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
