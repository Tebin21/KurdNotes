import { useEffect, useState, type PropsWithChildren, type ReactElement } from 'react';
import { useLibraryStore } from '@/store/libraryStore';
import { ensureLibraryDirs } from '@/services/library/fileStorage';
import { reconcileInterruptedJobs } from '@/services/conversion/conversionQueue';

/**
 * Blocks rendering of its children until the library store has hydrated and
 * the on-disk `library/` directory structure exists, so no screen can ever
 * try to read/write PDFs before the filesystem is ready.
 */
export function LibraryBootGate({ children }: PropsWithChildren): ReactElement | null {
  const hasHydrated = useLibraryStore((state) => state.hasHydrated);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!hasHydrated) return;
    ensureLibraryDirs();
    reconcileInterruptedJobs();
    setReady(true);
  }, [hasHydrated]);

  if (!ready) {
    return null;
  }

  return <>{children}</>;
}
