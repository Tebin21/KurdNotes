import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/constants/storageKeys';
import { appStorage } from '@/store/storage/mmkv';

const MIGRATION_FLAG_KEY = 'kurd-notes/migrated-to-mmkv-v1';

/** Sync check — safe to call on every boot without side effects. */
export function hasMigratedFromAsyncStorage(): boolean {
  return appStorage.getBoolean(MIGRATION_FLAG_KEY) ?? false;
}

/**
 * One-time copy of persisted settings/library JSON from AsyncStorage into
 * MMKV, verbatim (zustand's `createJSONStorage` produces the same string
 * shape either way, so no transform is needed). Only ever does real work on
 * the first boot after this migration ships — every boot after that,
 * `hasMigratedFromAsyncStorage()` short-circuits the caller before this
 * runs, including every language-switch reload.
 */
export async function migrateFromAsyncStorage(): Promise<void> {
  if (hasMigratedFromAsyncStorage()) return;

  const [settingsValue, libraryValue] = await Promise.all([
    AsyncStorage.getItem(STORAGE_KEYS.SETTINGS),
    AsyncStorage.getItem(STORAGE_KEYS.LIBRARY),
  ]);

  if (settingsValue != null) {
    appStorage.set(STORAGE_KEYS.SETTINGS, settingsValue);
  }
  if (libraryValue != null) {
    appStorage.set(STORAGE_KEYS.LIBRARY, libraryValue);
  }

  appStorage.set(MIGRATION_FLAG_KEY, true);
}
