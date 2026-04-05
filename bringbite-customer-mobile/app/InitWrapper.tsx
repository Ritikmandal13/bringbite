import { useEffect, useState, ReactNode } from "react";
import { View, Text, AppState, Linking } from "react-native";
import { useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "~/src/store/store";
import { setLocation, loadSavedAddresses, setSplashAnimationCompleteState } from "~/src/store/slices/locationSlice";
import { restoreCart } from "~/src/store/slices/cartSlice";
import AnimatedSplash from "~/src/features/home/components/AnimatedSplash";

SplashScreen.preventAutoHideAsync();

export default function InitWrapper({ children }: { children: ReactNode }) {
  const router = useRouter();
  const segments = useSegments();
  const dispatch = useDispatch<AppDispatch>();
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  const locationState = useSelector((state: RootState) => state.location);

  useEffect(() => {
    async function loadAppConfig() {
      try {
        const savedLocationStr = await AsyncStorage.getItem("bringbite_location");
        if (savedLocationStr) {
          const parsedLoc = JSON.parse(savedLocationStr);
          dispatch(setLocation(parsedLoc));
        }
        
        // Load all saved addresses
        const savedAddressesStr = await AsyncStorage.getItem("bringbite_saved_addresses");
        if (savedAddressesStr) {
          const parsedAddresses = JSON.parse(savedAddressesStr);
          dispatch(loadSavedAddresses(parsedAddresses));
        }

        // Restore cart state
        dispatch(restoreCart());
      } catch (e) {
        console.warn("Init error:", e);
        setHasError(true);
      } finally {
        setIsReady(true);
      }
    }

    loadAppConfig();
  }, [dispatch]);

  const [isSplashAnimationComplete, setSplashAnimationComplete] = useState(false);

  useEffect(() => {
    if (!isReady) return;
    SplashScreen.hideAsync().catch(() => {});
  }, [isReady]);

  if (!isReady) return null;

  return (
    <>
      <View style={{ flex: 1 }}>{children}</View>
      {!isSplashAnimationComplete && !hasError && (
        <AnimatedSplash onAnimationFinish={() => {
           setSplashAnimationComplete(true);
           dispatch(setSplashAnimationCompleteState(true));
        }} />
      )}
    </>
  );
}
