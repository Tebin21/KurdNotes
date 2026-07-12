import { useEffect, useState, type PropsWithChildren, type ReactElement } from 'react';
import { Platform } from 'react-native';
import { useSettingsStore } from '@/store/settingsStore';
import { useLibraryStore } from '@/store/libraryStore';
import { hasMigratedFromAsyncStorage, migrateFromAsyncStorage } from '@/store/storage/legacyMigration';
import { applyLanguage } from '@/services/rtl';
import { ensureLibraryDirs } from '@/services/library/fileStorage';
import { reconcileInterruptedJobs } from '@/services/conversion/conversionQueue';
import { reportSwitchReadyIfPending } from '@/services/perf/languageSwitchPerf';

/**
 * Single boot gate blocking rendering of children until: any one-time
 * AsyncStorage->MMKV data migration is done, the native RTL/LTR direction
 * is confirmed to match the persisted language (triggering a reload on
 * mismatch — see services/rtl.ts), and the on-disk library/ directory
 * structure exists — so no screen can ever render in the wrong direction
 * or try to read/write PDFs before the filesystem is ready.
 *
 * Replaces the former RtlBootGate + LibraryBootGate pair, which nested
 * sequentially (the second didn't even mount until the first finished),
 * costing an extra serialized render pass on every boot.
 */
export function BootGate({ children }: PropsWithChildren): ReactElement | null {
  const [migrating, setMigrating] = useState(() => !hasMigratedFromAsyncStorage());
  const settingsHydrated = useSettingsStore((state) => state.hasHydrated);
  const libraryHydrated = useLibraryStore((state) => state.hasHydrated);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (migrating) {
      void (async () => {
        await migrateFromAsyncStorage();
        await Promise.all([
          useSettingsStore.persist.rehydrate(),
          useLibraryStore.persist.rehydrate(),
        ]);
        setMigrating(false);
      })();
      return;
    }

    if (!settingsHydrated || !libraryHydrated) return;

    const reloadTriggered = applyLanguage(useSettingsStore.getState().language);
    if (reloadTriggered) return;

    if (Platform.OS !== 'web') {
      ensureLibraryDirs();
      reconcileInterruptedJobs();
    }
    reportSwitchReadyIfPending();
    setReady(true);
  }, [migrating, settingsHydrated, libraryHydrated]);

  if (!ready) {
    return null;
  }

  return <>{children}</>;
}
