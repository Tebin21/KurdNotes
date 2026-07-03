export const colors = {
  primary: '#009E60',
  primaryMuted: '#E6F5EE',
  secondary: '#FFFFFF',
  background: '#FFFFFF',
  surface: '#F5F5F7',
  textPrimary: '#1A1A1A',
  textSecondary: '#6B6B6B',
  border: '#E5E5EA',
  successGlow: '#00C97733',
  disabled: '#C7C7CC',
  danger: '#D64545',
  dangerMuted: '#FBEAEA',
  overlay: 'rgba(0,0,0,0.4)',
} as const;

export type ColorToken = keyof typeof colors;
