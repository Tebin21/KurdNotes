export const iconSize = {
  sm: 16,
  md: 18,
  lg: 22,
  xl: 24,
  xxl: 28,
} as const;

export type IconSizeToken = keyof typeof iconSize;
