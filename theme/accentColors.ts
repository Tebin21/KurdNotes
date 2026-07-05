export const ACCENT_COLOR_TOKENS = [
  'green',
  'blue',
  'purple',
  'orange',
  'red',
  'teal',
  'sky',
  'pink',
  'amber',
  'indigo',
] as const;

export type AccentColorToken = (typeof ACCENT_COLOR_TOKENS)[number];
export const DEFAULT_ACCENT_COLOR: AccentColorToken = 'green';

interface AccentTone {
  base: string;
  muted: string;
}

interface AccentDefinition {
  light: AccentTone;
  dark: AccentTone;
}

/**
 * Hand-tuned per mode rather than derived (e.g. via lightness inversion) —
 * a naive formula reliably produces muddy, off-hue "dark mode" colors.
 * Same approach as Apple's own asset-catalog light/dark color pairs.
 * Kept deliberately soft/desaturated in both modes, never neon-bright.
 */
export const accentColors: Record<AccentColorToken, AccentDefinition> = {
  green: {
    light: { base: '#009E60', muted: '#E6F5EE' },
    dark: { base: '#3DDB98', muted: '#123825' },
  },
  blue: {
    light: { base: '#3478F6', muted: '#E5F0FF' },
    dark: { base: '#6FA8FF', muted: '#122A4D' },
  },
  purple: {
    light: { base: '#8B5CF6', muted: '#F1E9FE' },
    dark: { base: '#B79BFF', muted: '#2E2350' },
  },
  orange: {
    light: { base: '#F5900C', muted: '#FFF1E0' },
    dark: { base: '#FFB74D', muted: '#4A2E0A' },
  },
  red: {
    light: { base: '#D64545', muted: '#FBEAEA' },
    dark: { base: '#FF7A7A', muted: '#401616' },
  },
  teal: {
    light: { base: '#12A594', muted: '#E1F5F3' },
    dark: { base: '#4FD8C7', muted: '#0E3B36' },
  },
  sky: {
    light: { base: '#2FA8E0', muted: '#E3F4FC' },
    dark: { base: '#6FCBF2', muted: '#0F3648' },
  },
  pink: {
    light: { base: '#E85D9C', muted: '#FDEAF3' },
    dark: { base: '#FF8FC0', muted: '#441B33' },
  },
  amber: {
    light: { base: '#D6A400', muted: '#FEF7DE' },
    dark: { base: '#F0CB53', muted: '#3D3007' },
  },
  indigo: {
    light: { base: '#5A66E0', muted: '#EBEDFC' },
    dark: { base: '#8C95F5', muted: '#232A57' },
  },
};
