import { Stack, useSegments } from "expo-router";
import { Provider } from "react-redux";
import { store } from "../src/store/store";
import InitWrapper from "./InitWrapper";
import { View } from "react-native";
import "../global.css";
import FloatingCartButton from "../src/components/FloatingCartButton";
import CartBottomSheet from "../src/components/CartBottomSheet";
import CartConflictSheet from "../src/components/CartConflictSheet";

export default function RootLayout() {
  const segments = useSegments();
  const isCartPage = segments[0] === 'cart';

  return (
    <Provider store={store}>
      <InitWrapper>
        <View style={{ flex: 1 }}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: "transparent" },
              freezeOnBlur: false,
              detachPreviousScreen: false,
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="location-permission" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
            <Stack.Screen name="manual-search" options={{ presentation: 'card', animation: 'slide_from_right' }} />
            <Stack.Screen name="map-location" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
            <Stack.Screen name="save-address" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="profile" options={{ presentation: 'card', animation: 'slide_from_right' }} />
            <Stack.Screen name="auth" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="restaurant/[id]" />
            <Stack.Screen name="cart" options={{ presentation: 'card', animation: 'slide_from_right' }} />
          </Stack>

          {!isCartPage && (
            <>
              <FloatingCartButton />
              <CartBottomSheet />
              <CartConflictSheet />
            </>
          )}
        </View>
      </InitWrapper>
    </Provider>
  );
}
