import { colors } from './colors';

export const folderColors = {
  green: { tint: colors.primaryMuted, accent: colors.primary },
  blue: { tint: '#E5F0FF', accent: '#3478F6' },
  purple: { tint: '#F1E9FE', accent: '#8B5CF6' },
  orange: { tint: '#FFF1E0', accent: '#F5900C' },
  red: { tint: '#FCEAEA', accent: colors.danger },
  yellow: { tint: '#FEF7DE', accent: '#E0B400' },
  gray: { tint: '#F1F1F3', accent: '#8E8E93' },
  pink: { tint: '#FDEAF3', accent: '#E85D9C' },
  teal: { tint: '#E1F5F3', accent: '#12A594' },
} as const;

export type FolderColorToken = keyof typeof folderColors;
