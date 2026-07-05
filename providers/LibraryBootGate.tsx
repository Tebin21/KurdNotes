import { useEffect, useState, type PropsWithChildren, type ReactElement } from 'react';
import { Platform } from 'react-native';
import { useLibraryStore } from '@/store/libraryStore';
import { ensureLibraryDirs } from '@/services/library/fileStorage';
import { reconcileInterruptedJobs } from '@/services/conversion/conversionQueue';

/**
 * Blocks rendering of its children until the library store has hydrated and
 * the on-disk `library/` directory structure exists, so no screen can ever
 * try to read/write PDFs before the filesystem is ready.
 *
 * Skips the actual filesystem work on web: `expo-file-system`'s `Directory`/
 * `Paths` classes have no browser implementation, and this app's PDF storage
 * is a native-only concern — react-native-web is a layout/visual QA
 * environment here, not a functional file-storage target.
 */
export function LibraryBootGate({ children }: PropsWithChildren): ReactElement | null {
  const hasHydrated = useLibraryStore((state) => state.hasHydrated);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!hasHydrated) return;
    if (Platform.OS !== 'web') {
      ensureLibraryDirs();
      reconcileInterruptedJobs();
    }
    setReady(true);
  }, [hasHydrated]);

  if (!ready) {
    return null;
  }

  return <>{children}</>;
}
