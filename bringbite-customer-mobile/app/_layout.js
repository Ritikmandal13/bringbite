import { Stack } from "expo-router";
import { Provider } from "react-redux";
import { store } from "../src/store/store";
import InitWrapper from "./InitWrapper";
import "../global.css";

export default function RootLayout() {
  return (
    <Provider store={store}>
      <InitWrapper>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: "#FDFCFB" },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="location-permission" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
          <Stack.Screen name="manual-search" options={{ presentation: 'card', animation: 'slide_from_right' }} />
          <Stack.Screen name="map-location" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
          <Stack.Screen name="save-address" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="restaurant/[id]" />
          <Stack.Screen name="cart" options={{ presentation: "modal" }} />
        </Stack>
      </InitWrapper>
    </Provider>
  );
}
