import { enableScreens, enableFreeze } from 'react-native-screens';

enableScreens(true);
enableFreeze(true);

import { Stack } from "expo-router";
import { Provider } from "react-redux";
import { store } from "~/src/store/store";
import InitWrapper from "./InitWrapper";
import { View } from "react-native";
import "../global.css";
import FloatingCartButton from "~/src/features/cart/components/FloatingCartButton";
import CartBottomSheet from "~/src/features/cart/components/CartBottomSheet";
import CartConflictSheet from "~/src/features/cart/components/CartConflictSheet";
import LocationPermissionBanner from "~/src/features/location/components/LocationPermissionBanner";
import { ThemeProvider, DefaultTheme } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { ErrorBoundary } from "~/src/components/common/ErrorBoundary";

export default function RootLayout() {
  // Fonts removed - using system fonts for now to prevent build crashes
  const fontsLoaded = true;
  const fontError = null;

  const BringBiteTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: '#FFFFFF',
      card: '#FFFFFF',
      border: 'transparent',
      notification: '#E8500A',
      text: '#1C1C2E',
    },
  };

  return (
    <Provider store={store}>
      <InitWrapper>
        <StatusBar style="dark" backgroundColor="#FFFFFF" translucent={true} />
        <View style={{ flex: 1, backgroundColor: '#FFFFFF', overflow: 'visible' }}>
          <ThemeProvider value={BringBiteTheme}>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: '#FFFFFF' },
                animation: 'fade',
                gestureEnabled: true,
                fullScreenGestureEnabled: true,
                freezeOnBlur: true,
              }}
            >
              <Stack.Screen name="(tabs)" />
              <Stack.Screen
                name="location-permission"
                options={{
                  presentation: 'modal',
                  animation: 'slide_from_bottom',
                  gestureDirection: 'vertical'
                }}
              />
              <Stack.Screen name="manual-search" />
              <Stack.Screen name="map-location" />
              <Stack.Screen
                name="save-address"
                options={{
                  presentation: 'modal',
                  animation: 'slide_from_bottom',
                  gestureDirection: 'vertical'
                }}
              />
              <Stack.Screen name="profile" />
              <Stack.Screen
                name="auth"
                options={{
                  animation: 'fade'
                }}
              />
              <Stack.Screen name="restaurant/[id]" />
              <Stack.Screen name="cart" />
            </Stack>
          </ThemeProvider>

          <FloatingCartButton />
          <CartBottomSheet />
          <CartConflictSheet />

          {/* Location Permission Banner — sits above tab bar at screen bottom */}
          <LocationPermissionBanner />
        </View>
      </InitWrapper>
    </Provider>
  );
}
