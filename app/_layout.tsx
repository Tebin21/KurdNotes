import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import '@/services/disableScrollIndicators';
import '@/services/i18n';
import { useAppFonts } from '@/hooks/useAppFonts';
import { AppProviders } from '@/providers/AppProviders';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useAppFonts();

  useEffect(() => {
    if (fontError) {
      throw fontError;
    }
  }, [fontError]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <AppProviders>
      <SplashHider />
      <Stack screenOptions={{ headerShown: false }} />
    </AppProviders>
  );
}

/**
 * Mounts only once AppProviders' RtlBootGate has let children through
 * (fonts ready + native RTL direction confirmed) — its mount is the signal
 * that it's finally safe to reveal the app under the native splash screen.
 */
function SplashHider() {
  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);
  return null;
}
