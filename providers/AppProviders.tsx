import type { PropsWithChildren, ReactElement } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/providers/queryClient';
import { RtlBootGate } from '@/providers/RtlBootGate';

export function AppProviders({ children }: PropsWithChildren): ReactElement {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <RtlBootGate>{children}</RtlBootGate>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
