import * as React from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { Provider } from 'react-redux';
import { StatusBar } from 'expo-status-bar';
import { store } from '@/store/store';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { restoreSession } from '@/store/slices/authSlice';

function AuthGuard() {
  const router = useRouter();
  const segments = useSegments();
  const dispatch = useAppDispatch();
  const { token, loading } = useAppSelector((s) => s.auth);
  const [ready, setReady] = React.useState(false);

  // Restore session on mount, then mark ready
  React.useEffect(() => {
    dispatch(restoreSession()).finally(() => setReady(true));
  }, []);

  // Route guard — only runs after layout is mounted and session restored
  React.useEffect(() => {
    if (!ready) return;
    const inAuth = segments[0] === '(auth)';
    if (!token && !inAuth) {
      router.replace('/(auth)/login');
    } else if (token && inAuth) {
      router.replace('/(tabs)');
    }
  }, [ready, token, segments]);

  return null;
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="switch-outlet" options={{ headerShown: false }} />
          <Stack.Screen name="settings" options={{ headerShown: true, title: 'Settings', headerBackTitle: 'Back' }} />
          <Stack.Screen name="notifications" options={{ headerShown: true, title: 'Notifications', headerBackTitle: 'Back' }} />
          <Stack.Screen name="order/[id]" options={{ headerShown: true, title: 'Order Details', headerBackTitle: 'Back' }} />
          <Stack.Screen name="menu/add" options={{ headerShown: true, title: 'Add Menu Item', headerBackTitle: 'Back' }} />
          <Stack.Screen name="menu/[id]" options={{ headerShown: true, title: 'Edit Item', headerBackTitle: 'Back' }} />
        </Stack>
        <AuthGuard />
      </>
    </Provider>
  );
}
