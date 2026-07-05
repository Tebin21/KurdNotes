export const THEME_MODES = ['light', 'dark', 'system'] as const;
export type ThemeMode = (typeof THEME_MODES)[number];
export const DEFAULT_THEME_MODE: ThemeMode = 'system';

/** The mode actually rendered, after resolving 'system' against the OS scheme. */
export type ResolvedThemeMode = 'light' | 'dark';
