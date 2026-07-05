import { createContext, useContext, useMemo } from 'react';
import type { PropsWithChildren, ReactElement } from 'react';
import { useColorScheme } from 'react-native';
import { useSettingsStore } from '@/store/settingsStore';
import { lightColors, darkColors, type ColorToken } from '@/theme/palettes';
import { accentColors, type AccentColorToken } from '@/theme/accentColors';
import { resolveFolderColors, type FolderColorToken } from '@/theme/folderColors';
import {
  resolveFontFamily,
  resolveTypographyFontFamily,
  type FontWeightToken,
  type TypographyToken,
} from '@/theme/typography';
import type { ResolvedThemeMode, ThemeMode } from '@/types/theme';

export type ThemeColors = Record<ColorToken, string>;

interface ThemeContextValue {
  mode: ResolvedThemeMode;
  themeMode: ThemeMode;
  accentColor: AccentColorToken;
  colors: ThemeColors;
  folderColors: Record<FolderColorToken, { tint: string; accent: string }>;
  /** True when the app's selected language is Kurdish. */
  isKurdish: boolean;
  /** Font family for a typography token (screen/section/card/dialog titles, body, etc.), language-aware. */
  fontFamilyForToken: (token: TypographyToken) => string;
  /** Font family for a raw weight (e.g. standalone label/helper-text styles), language-aware. */
  fontFamilyForWeight: (weight: FontWeightToken) => string;
  setThemeMode: (mode: ThemeMode) => void;
  setAccentColor: (accent: AccentColorToken) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: PropsWithChildren): ReactElement {
  const systemScheme = useColorScheme();
  const themeMode = useSettingsStore((state) => state.themeMode);
  const accentColor = useSettingsStore((state) => state.accentColor);
  const language = useSettingsStore((state) => state.language);
  const setThemeMode = useSettingsStore((state) => state.setThemeMode);
  const setAccentColor = useSettingsStore((state) => state.setAccentColor);

  const mode: ResolvedThemeMode =
    themeMode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : themeMode;
  const isKurdish = language === 'ku';

  const value = useMemo<ThemeContextValue>(() => {
    const base = mode === 'dark' ? darkColors : lightColors;
    const accent = accentColors[accentColor][mode];
    return {
      mode,
      themeMode,
      accentColor,
      colors: { ...base, primary: accent.base, primaryMuted: accent.muted },
      folderColors: resolveFolderColors(mode),
      isKurdish,
      fontFamilyForToken: (token: TypographyToken) => resolveTypographyFontFamily(token, isKurdish),
      fontFamilyForWeight: (weight: FontWeightToken) => resolveFontFamily(weight, isKurdish),
      setThemeMode,
      setAccentColor,
    };
  }, [mode, themeMode, accentColor, isKurdish, setThemeMode, setAccentColor]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
