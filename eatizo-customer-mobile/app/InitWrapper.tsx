import { useEffect, useState, ReactNode } from "react";
import { View, AppState } from "react-native";
import { useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "~/src/store/store";
import { setLocation, loadSavedAddresses, setSplashAnimationCompleteState } from "~/src/store/slices/locationSlice";
import { restoreCart } from "~/src/store/slices/cartSlice";
import { setUser, fetchProfileThunk, fetchOrdersThunk } from "~/src/store/slices/userSlice";
import { fetchAddressesThunk } from "~/src/store/slices/locationSlice";
import AnimatedSplash from "~/src/features/home/components/AnimatedSplash";
import { AppUIProvider } from "~/src/context/AppUIProvider";

SplashScreen.preventAutoHideAsync();

export default function InitWrapper({ children }: { children: ReactNode }) {
  const dispatch = useDispatch<AppDispatch>();
  const [isReady, setIsReady] = useState(false);
  const [isSplashAnimationComplete, setSplashAnimationComplete] = useState(false);

  useEffect(() => {
    const loadAppConfig = async () => {
      // Hard timeout of 3.5 seconds to ensure app boots no matter what
      const timeout = setTimeout(() => {
        setIsReady(true);
      }, 3500);

      try {
        const [savedLocationStr, savedAddressesStr, savedUserStr] = await Promise.all([
          AsyncStorage.getItem("bringbite_location"),
          AsyncStorage.getItem("bringbite_saved_addresses"),
          AsyncStorage.getItem("bringbite_user")
        ]);

        if (savedAddressesStr) {
          dispatch(loadSavedAddresses(JSON.parse(savedAddressesStr)));
        }

        if (savedLocationStr) {
          const parsedLoc = JSON.parse(savedLocationStr);
          dispatch(setLocation(parsedLoc));
        }

        if (savedUserStr) {
          const user = JSON.parse(savedUserStr);
          dispatch(setUser(user));
          // Refresh profile and orders in background
          dispatch(fetchProfileThunk() as any);
          dispatch(fetchOrdersThunk() as any);
          dispatch(fetchAddressesThunk() as any);
        }

        dispatch(restoreCart());
      } catch (e) {
        console.warn("Init error:", e);
      } finally {
         clearTimeout(timeout);
         setIsReady(true);
      }
    };

    loadAppConfig();
  }, [dispatch]);

  useEffect(() => {
    if (isReady) {
      // Hide splash when config is ready
      SplashScreen.hideAsync().catch(() => {});
      
      // Secondary fallback: Force close animated splash after 5 seconds
      const forceFinishTimer = setTimeout(() => {
        setSplashAnimationComplete(true);
      }, 5000);
      
      return () => clearTimeout(forceFinishTimer);
    }
  }, [isReady]);

  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      {/* 
          Always render children! 
          This is critical for React Native 0.81 + New Architecture 
          to ensure hooks remain stable from the first render. 
      */}
      <AppUIProvider>
        <View style={{ flex: 1, opacity: isReady ? 1 : 0 }}>
          {children}
        </View>
      </AppUIProvider>

      {!isSplashAnimationComplete && (
        <AnimatedSplash onAnimationFinish={() => {
           setSplashAnimationComplete(true);
           dispatch(setSplashAnimationCompleteState(true));
        }} />
      )}
    </View>
  );
}
