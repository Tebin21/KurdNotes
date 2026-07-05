import { colors as lightColors, type ColorToken } from './colors';

/**
 * `secondary` deliberately stays white in dark mode — it's an "on-accent"
 * foreground token (Button primary label, FavoriteBadge star, swatch
 * checkmarks), always painted over the accent color rather than the page
 * background, so it must not flip to near-black with everything else.
 */
export const darkColors = {
  primary: '#3DDB98',
  primaryMuted: '#123825',
  secondary: '#FFFFFF',
  background: '#0E0E10',
  surface: '#1C1C1E',
  surfaceStrong: '#242426',
  textPrimary: '#F2F2F3',
  textSecondary: '#9A9AA1',
  border: '#2C2C2E',
  successGlow: '#3DDB9840',
  disabled: '#3A3A3C',
  danger: '#FF6B6B',
  dangerMuted: '#3A1414',
  overlay: 'rgba(0,0,0,0.6)',
} as const satisfies Record<ColorToken, string>;

export { lightColors };
export type { ColorToken };
