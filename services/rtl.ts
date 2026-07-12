import { DevSettings, I18nManager, Platform } from 'react-native';
import { reloadAppAsync } from 'expo';
import type { LanguageCode } from '@/types/language';
import { syncLanguage } from '@/services/i18n';
import { markReloadStart } from '@/services/perf/languageSwitchPerf';

export function getExpectedRTL(language: LanguageCode): boolean {
  return language === 'ku';
}

/**
 * Applies native RTL flags if they don't already match the target language.
 * Returns true when a mismatch was found (and therefore a reload is required
 * for the change to fully take effect across native views).
 */
export function applyRtlIfNeeded(language: LanguageCode): boolean {
  const expected = getExpectedRTL(language);
  if (I18nManager.isRTL === expected) {
    return false;
  }
  I18nManager.allowRTL(expected);
  I18nManager.forceRTL(expected);
  return true;
}

/**
 * Syncs i18next to the given language and applies native RTL direction.
 * Returns true if a reload was triggered (in which case the caller should
 * stop — the app is about to restart — rather than continue navigating).
 */
export function applyLanguage(language: LanguageCode): boolean {
  syncLanguage(language);
  const mismatchFound = applyRtlIfNeeded(language);
  if (!mismatchFound) {
    return false;
  }
  if (Platform.OS === 'web') {
    // react-native-web's I18nManager flag is an in-memory-only polyfill (no
    // native Activity to recreate, nothing persisted across a reload), so
    // forceRTL above already takes effect on the next render. Reloading here
    // would just re-detect the same "mismatch" after every reload — an
    // infinite loop on boot for any user whose saved language is RTL.
    return false;
  }
  markReloadStart();
  if (__DEV__) {
    // reloadAppAsync doesn't recreate the native Activity inside Expo Go/dev
    // clients, so a forced RTL flag never actually takes effect there.
    // DevSettings.reload() is what the dev menu's own "Reload" uses, and
    // does force a real Activity recreation.
    DevSettings.reload(`language-${language}`);
  } else {
    void reloadAppAsync(`language-${language}`);
  }
  return true;
}
