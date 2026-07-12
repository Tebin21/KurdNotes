import type { PropsWithChildren, ReactElement } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { queryClient } from '@/providers/queryClient';
import { BootGate } from '@/providers/BootGate';
import { ThemeProvider, useTheme } from '@/providers/ThemeProvider';

export function AppProviders({ children }: PropsWithChildren): ReactElement {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AppStatusBar />
          <QueryClientProvider client={queryClient}>
            <BootGate>{children}</BootGate>
          </QueryClientProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/**
 * Bound explicitly to the resolved theme mode rather than `style="auto"` —
 * a user can override the OS scheme via the in-app Light/Dark preference,
 * which `"auto"` (OS-scheme-only) would ignore.
 */
function AppStatusBar(): ReactElement {
  const { mode } = useTheme();
  return <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />;
}
