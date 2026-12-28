import { Amiri_400Regular } from '@expo-google-fonts/amiri';
import {
  ReadexPro_300Light,
  ReadexPro_400Regular,
  ReadexPro_500Medium,
  ReadexPro_600SemiBold,
} from '@expo-google-fonts/readex-pro';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { startStore, useData } from '@/data/store';
import { startSync } from '@/data/sync';
import { startOffline } from '@/features/offline';
import { Button } from '@/ui/Button';
import { ConfirmHost, ToastHost, toastError } from '@/ui/feedback';
import { T } from '@/ui/T';

export { ErrorBoundary } from '@/features/ErrorScreen';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    ReadexPro_300Light,
    ReadexPro_400Regular,
    ReadexPro_500Medium,
    ReadexPro_600SemiBold,
    Amiri_400Regular,
  });
  const status = useData((s) => s.status);
  const saveError = useData((s) => s.saveError);
  const ready = (fontsLoaded || fontError) && status !== 'loading';

  useEffect(() => {
    void startStore().then(startSync);
    startOffline();
  }, []);
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);
  useEffect(() => {
    if (saveError) toastError(saveError);
  }, [saveError]);

  if (!ready) return <Waiting />;
  if (status === 'error') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 14, backgroundColor: '#FFFFFF' }}>
        <T v="h2" center>
          Your records could not be opened
        </T>
        <T center style={{ maxWidth: 380 }}>
          Nothing has been deleted. Close other tabs or apps that are using Trying My Best, then try again.
        </T>
        <Button label="Try again" onPress={() => void startStore()} />
      </View>
    );
  }
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: '#FFFFFF' } }}>
        <Stack.Screen name="index" options={{ title: 'Trying My Best' }} />
        <Stack.Screen name="+not-found" options={{ title: 'Trying My Best' }} />
      </Stack>
      <ToastHost />
      <ConfirmHost />
    </GestureHandlerRootView>
  );
}

/** Usually this takes a blink, so the spinner only appears when it takes longer. The opening then starts on a clean page. */
function Waiting() {
  const [long, setLong] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setLong(true), 600);
    return () => clearTimeout(timer);
  }, []);
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' }}>
      {long ? <ActivityIndicator color="#000000" aria-label="Loading your records" /> : null}
    </View>
  );
}
