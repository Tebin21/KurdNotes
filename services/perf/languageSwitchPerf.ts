import { appStorage } from '@/store/storage/mmkv';

/**
 * Dev-only tap-to-ready timing for language switches.
 *
 * Two distinct paths need two distinct techniques:
 *  - Native, RTL-mismatch switches tear down and recreate the whole JS
 *    context (see services/rtl.ts), so "start" and "ready" live in
 *    different JS sessions — bridged via a value written synchronously to
 *    MMKV right before the reload (an async AsyncStorage.setItem would
 *    have no flush guarantee before the context tears down).
 *  - Web (never reloads) and same-direction native switches (already
 *    matching I18nManager's current RTL state, so no reload is triggered)
 *    stay in one JS session — performance.now() works directly there.
 */
const PERF_KEY = 'kurd-notes/perf/lang-switch-started-at';

/** Call in services/rtl.ts immediately before triggering the native reload. */
export function markReloadStart(): void {
  if (!__DEV__) return;
  const startedAt = Date.now();
  appStorage.set(PERF_KEY, startedAt);
  console.log(`[perf] language switch: reload triggered at ${startedAt}`);
}

/**
 * Call once the app is fully ready to render (post-boot-gate), on every
 * boot. No-ops unless a reload-triggered switch marker is pending, so it's
 * safe to leave unconditional across ordinary cold starts.
 */
export function reportSwitchReadyIfPending(): void {
  if (!__DEV__) return;
  const startedAt = appStorage.getNumber(PERF_KEY);
  if (startedAt == null) return;
  appStorage.remove(PERF_KEY);
  console.log(`[perf] language switch (native reload): tap -> ready = ${Date.now() - startedAt}ms`);
}

/** Call at the moment the user taps a language option, before setLanguage(). */
export function markSwitchStart(): number {
  return __DEV__ ? performance.now() : 0;
}

/** Call right after applyLanguage() returns false (no reload was triggered). */
export function reportSwitchDuration(start: number): void {
  if (!__DEV__) return;
  requestAnimationFrame(() => {
    console.log(`[perf] language switch (no reload): ${(performance.now() - start).toFixed(1)}ms`);
  });
}
