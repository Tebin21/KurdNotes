import { useEffect, useState, type PropsWithChildren, type ReactElement } from 'react';
import { useSettingsStore } from '@/store/settingsStore';
import { applyLanguage } from '@/services/rtl';

/**
 * Blocks rendering of its children until the native RTL/LTR direction is
 * confirmed to match the persisted language. On a mismatch it triggers an
 * app reload while the native splash screen is still visible, so the user
 * never sees a frame in the wrong direction.
 */
export function RtlBootGate({ children }: PropsWithChildren): ReactElement | null {
  const hasHydrated = useSettingsStore((state) => state.hasHydrated);
  const language = useSettingsStore((state) => state.language);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!hasHydrated) return;

    const reloadTriggered = applyLanguage(language);
    if (!reloadTriggered) {
      setReady(true);
    }
  }, [hasHydrated, language]);

  if (!ready) {
    return null;
  }

  return <>{children}</>;
}
