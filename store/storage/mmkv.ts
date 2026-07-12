import { createMMKV } from 'react-native-mmkv';

/**
 * Single shared instance backing settings/library persistence. `createMMKV()`
 * resolves to native MMKV on iOS/Android and a LocalStorage-backed
 * implementation on web, so this file needs no per-platform variant.
 */
export const appStorage = createMMKV();
