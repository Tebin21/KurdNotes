import type { StateStorage } from 'zustand/middleware';
import { appStorage } from '@/store/storage/mmkv';

/**
 * Zustand `persist` StateStorage adapter over MMKV. All three methods are
 * synchronous, so `persist` hydrates during `create()` (before first
 * render) instead of after an async round-trip.
 */
export const mmkvStorage: StateStorage = {
  getItem: (name) => appStorage.getString(name) ?? null,
  setItem: (name, value) => appStorage.set(name, value),
  removeItem: (name) => appStorage.remove(name),
};
