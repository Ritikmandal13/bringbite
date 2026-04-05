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
    <ErrorBoundary>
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
                <Stack.Screen name="(main)/(tabs)" />
                <Stack.Screen 
                  name="(auth)/location-permission" 
                  options={{ 
                    presentation: 'modal', 
                    animation: 'slide_from_bottom', 
                    gestureDirection: 'vertical' 
                  }} 
                />
                <Stack.Screen name="(main)/search/manual" />
                <Stack.Screen name="(main)/search/map" />
                <Stack.Screen 
                  name="(main)/addresses/save" 
                  options={{ 
                    presentation: 'modal', 
                    animation: 'slide_from_bottom', 
                    gestureDirection: 'vertical' 
                  }} 
                />
                <Stack.Screen name="(main)/profile/index" />
                <Stack.Screen name="(main)/profile/edit" />
                <Stack.Screen name="(main)/orders/index" />
                <Stack.Screen name="(main)/orders/[id]" />
                <Stack.Screen name="(main)/search/index" />
                <Stack.Screen name="(main)/cart/index" />
                <Stack.Screen name="(main)/favorites/index" />
                <Stack.Screen name="(main)/addresses/index" />
                <Stack.Screen 
                  name="(auth)/auth" 
                  options={{ 
                    animation: 'fade' 
                  }} 
                />
                <Stack.Screen name="(main)/restaurant/[id]" />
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
    </ErrorBoundary>
  );
}
