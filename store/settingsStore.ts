import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { STORAGE_KEYS } from '@/constants/storageKeys';
import { mmkvStorage } from '@/store/storage/mmkvStorage';
import { DEFAULT_LANGUAGE, type LanguageCode } from '@/types/language';
import { DEFAULT_THEME_MODE, type ThemeMode } from '@/types/theme';
import { DEFAULT_ACCENT_COLOR, type AccentColorToken } from '@/theme/accentColors';

interface SettingsState {
  language: LanguageCode;
  themeMode: ThemeMode;
  accentColor: AccentColorToken;
  hasHydrated: boolean;
  setLanguage: (language: LanguageCode) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setAccentColor: (accent: AccentColorToken) => void;
  setHasHydrated: (value: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: DEFAULT_LANGUAGE,
      themeMode: DEFAULT_THEME_MODE,
      accentColor: DEFAULT_ACCENT_COLOR,
      hasHydrated: false,
      setLanguage: (language) => set({ language }),
      setThemeMode: (themeMode) => set({ themeMode }),
      setAccentColor: (accentColor) => set({ accentColor }),
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: STORAGE_KEYS.SETTINGS,
      storage: createJSONStorage(() => mmkvStorage),
      partialize: (state) => ({
        language: state.language,
        themeMode: state.themeMode,
        accentColor: state.accentColor,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
