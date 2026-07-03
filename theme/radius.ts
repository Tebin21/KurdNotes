export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 24,
  full: 999,
} as const;

export type RadiusToken = keyof typeof radius;
