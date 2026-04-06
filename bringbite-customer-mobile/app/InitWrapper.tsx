import { useEffect, useState, ReactNode } from "react";
import { View, AppState } from "react-native";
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
        const savedLocationStr = await AsyncStorage.getItem("bringbite_location");
        if (savedLocationStr) {
          const parsedLoc = JSON.parse(savedLocationStr);
          dispatch(setLocation(parsedLoc));
        }
        
        const savedAddressesStr = await AsyncStorage.getItem("bringbite_saved_addresses");
        if (savedAddressesStr) {
          dispatch(loadSavedAddresses(JSON.parse(savedAddressesStr)));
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
      <View style={{ flex: 1, opacity: isReady ? 1 : 0 }}>
        {children}
      </View>

      {!isSplashAnimationComplete && (
        <AnimatedSplash onAnimationFinish={() => {
           setSplashAnimationComplete(true);
           dispatch(setSplashAnimationCompleteState(true));
        }} />
      )}
    </View>
  );
}
