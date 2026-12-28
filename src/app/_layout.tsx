import { Amiri_400Regular } from '@expo-google-fonts/amiri';
import {
  ReadexPro_300Light,
  ReadexPro_400Regular,
  ReadexPro_500Medium,
  ReadexPro_600SemiBold,
} from '@expo-google-fonts/readex-pro';
import { useFonts } from 'expo-font';
import { Stack, type StackCardStyleInterpolator, type StackNavigationOptions } from 'expo-router/js-stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Easing, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useReducedMotion } from 'react-native-reanimated';
import { startStore, useData } from '@/data/store';
import { startSync } from '@/data/sync';
import { LEAVING, QUICK, REVEAL, useHandover } from '@/features/home/handover';
import { startOffline } from '@/features/offline';
import { Button } from '@/ui/Button';
import { ConfirmHost, ToastHost, toastError } from '@/ui/feedback';
import { T } from '@/ui/T';

export { ErrorBoundary } from '@/features/ErrorScreen';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

/** A smooth curve between two values, for a part of the way. Phones can only follow straight lines, so it is made of 24 short ones. */
const curve = (ease: (t: number) => number, from: number, to: number, start = 0, end = 1) => {
  const steps = Array.from({ length: 25 }, (_, i) => i / 24);
  return {
    inputRange: steps.map((t) => start + (end - start) * t),
    outputRange: steps.map((t) => from + (to - from) * ease(t)),
    extrapolate: 'clamp' as const,
  };
};
const COVER = curve(Easing.inOut(Easing.sin), 0, 1, 0.06, 0.62);
const RISE = curve(Easing.out(Easing.cubic), 34, 0);
/** A section fades in and rises over the home screen, which stays visible until it is covered. Going home is the reverse. */
const rise: StackCardStyleInterpolator = ({ current: { progress } }) => ({
  cardStyle: { opacity: progress.interpolate(COVER), transform: [{ translateY: progress.interpolate(RISE) }] },
});
const fade: StackCardStyleInterpolator = ({ current: { progress } }) => ({ cardStyle: { opacity: progress } });
const timing = (duration: number, easing = Easing.linear) => ({ animation: 'timing', config: { duration, easing } }) as const;

const screens = (still: boolean, swiped: boolean): StackNavigationOptions => ({
  headerShown: false,
  headerMode: 'float', // There is no header. This keeps each screen exactly as high as the window.
  animation: 'fade',
  gestureDirection: 'horizontal',
  cardStyleInterpolator: still ? fade : rise,
  transitionSpec: {
    open: timing(swiped ? 0 : still ? QUICK : REVEAL.open),
    close: swiped || still ? timing(swiped ? 0 : QUICK) : timing(REVEAL.close, Easing.bezier(...LEAVING)),
  },
  // The home screen stays drawn behind a section, so its photos are there from the first moment of the way back.
  detachPreviousScreen: false,
  cardOverlayEnabled: false,
  cardShadowEnabled: false,
  cardStyle: { backgroundColor: '#FFFFFF' },
});

export default function RootLayout() {
  const still = useReducedMotion();
  const swiped = useHandover((h) => h.swiped);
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
      <Stack screenOptions={screens(still, swiped)}>
        <Stack.Screen name="index" options={{ title: 'Trying My Best', animationTypeForReplace: 'pop' }} />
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
