import React from 'react';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { store } from './src/store/store';

// ─── Auth Screens ─────────────────────────────────────────────────────────────
import LoginScreen from './src/features/auth/screens/LoginScreen';
import SplashScreen from './src/features/auth/screens/SplashScreen';
import RegistrationScreen from './src/features/auth/screens/RegistrationScreen';
import BankDetailsScreen from './src/features/auth/screens/BankDetailsScreen';
import DocumentUploadScreen from './src/features/auth/screens/DocumentUploadScreen';

// ─── Main App ─────────────────────────────────────────────────────────────────
import TabNavigator from './src/navigation/TabNavigator';
import ProfileDetailsScreen from './src/features/profile/screens/ProfileDetailsScreen';

// ─── Order Flow Screens ───────────────────────────────────────────────────────
import OrderDetailsScreen from './src/features/orders/screens/OrderDetailsScreen';
import StoreDetailsScreen from './src/features/orders/screens/StoreDetailsScreen';
import ProductVerificationScreen from './src/features/orders/screens/ProductVerificationScreen';
import PickupOTPScreen from './src/features/orders/screens/PickupOTPScreen';
import CustomerDetailsScreen from './src/features/orders/screens/CustomerDetailsScreen';
import CompleteOrderScreen from './src/features/orders/screens/CompleteOrderScreen';
import OrderCompleteSuccessScreen from './src/features/orders/screens/OrderCompleteSuccessScreen';

// ─── Supporting Screens ───────────────────────────────────────────────────────
import TripHistoryScreen from './src/features/trips/screens/TripHistoryScreen';
import TripDetailsScreen from './src/features/trips/screens/TripDetailsScreen';
import NotificationScreen from './src/features/notifications/screens/NotificationScreen';
import SettingsScreen from './src/features/settings/screens/SettingsScreen';
import GigsOverviewScreen from './src/features/gigs/screens/GigsOverviewScreen';

// ─── Context Providers ────────────────────────────────────────────────────────
import { AlertProvider } from './src/context/AlertContext';
import { OnlineStatusProvider } from './src/context/OnlineStatusContext';
import { OrderModalProvider } from './src/context/OrderModalContext';
import { LiveTrackingProvider } from './src/context/LiveTrackingContext';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <Provider store={store}>
      <AlertProvider>
        <OnlineStatusProvider>
          <LiveTrackingProvider>
            <OrderModalProvider>
              <NavigationContainer>
                <StatusBar style="auto" />
                <Stack.Navigator 
                  initialRouteName="Splash"
                  screenOptions={{ 
                    headerShown: false,
                    animation: 'fade' 
                  }}
                >
                  {/* ── Auth Screens ─────────────────────────── */}
                  <Stack.Screen name="Splash" component={SplashScreen} />
                  <Stack.Screen name="Login" component={LoginScreen} />
                  <Stack.Screen name="Registration" component={RegistrationScreen} />
                  <Stack.Screen name="BankDetails" component={BankDetailsScreen} />
                  <Stack.Screen name="DocumentUpload" component={DocumentUploadScreen} />

                  {/* ── Main App (Tabs) ──────────────────────── */}
                  <Stack.Screen name="Main" component={TabNavigator} />

                  {/* ── Profile ──────────────────────────────── */}
                  <Stack.Screen name="ProfileDetails" component={ProfileDetailsScreen} />

                  {/* ── Order Flow (slide-from-right) ────────── */}
                  <Stack.Group screenOptions={{ animation: 'slide_from_right' }}>
                    <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
                    <Stack.Screen name="StoreDetails" component={StoreDetailsScreen} />
                    <Stack.Screen name="ProductVerification" component={ProductVerificationScreen} />
                    <Stack.Screen name="PickupOTP" component={PickupOTPScreen} />
                    <Stack.Screen name="CustomerDetails" component={CustomerDetailsScreen} />
                    <Stack.Screen name="CompleteOrder" component={CompleteOrderScreen} />
                  </Stack.Group>

                  {/* ── Success Screen (fade) ────────────────── */}
                  <Stack.Screen 
                    name="OrderCompleteSuccess" 
                    component={OrderCompleteSuccessScreen}
                    options={{ animation: 'fade' }}
                  />

                  {/* ── Supporting Screens (slide-from-right) ──── */}
                  <Stack.Group screenOptions={{ animation: 'slide_from_right' }}>
                    <Stack.Screen name="TripHistory" component={TripHistoryScreen} />
                    <Stack.Screen name="TripDetails" component={TripDetailsScreen} />
                    <Stack.Screen name="Notifications" component={NotificationScreen} />
                    <Stack.Screen name="Settings" component={SettingsScreen} />
                    <Stack.Screen name="GigsOverview" component={GigsOverviewScreen} />
                  </Stack.Group>
                </Stack.Navigator>
              </NavigationContainer>
            </OrderModalProvider>
          </LiveTrackingProvider>
        </OnlineStatusProvider>
      </AlertProvider>
    </Provider>
  );
}
