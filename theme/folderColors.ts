import { colors } from './colors';
import type { ResolvedThemeMode } from '@/types/theme';

export const FOLDER_COLOR_TOKENS = [
  'green',
  'blue',
  'purple',
  'orange',
  'red',
  'yellow',
  'gray',
  'pink',
  'teal',
] as const;

export type FolderColorToken = (typeof FOLDER_COLOR_TOKENS)[number];

interface FolderColorDefinition {
  accent: string;
  tint: { light: string; dark: string };
}

/**
 * `accent` is unchanged across modes — it's always a filled shape (icon glyph,
 * swatch fill), never text sitting on the page background. Only `tint` (the
 * soft card-background wash) needs a dark companion.
 */
const folderColorDefinitions: Record<FolderColorToken, FolderColorDefinition> = {
  green: { accent: '#3FAE5C', tint: { light: colors.primaryMuted, dark: '#123825' } },
  blue: { accent: '#3478F6', tint: { light: '#E5F0FF', dark: '#122A4D' } },
  purple: { accent: '#8B5CF6', tint: { light: '#F1E9FE', dark: '#2E2350' } },
  orange: { accent: '#F5900C', tint: { light: '#FFF1E0', dark: '#4A2E0A' } },
  red: { accent: colors.danger, tint: { light: '#FCEAEA', dark: '#401616' } },
  yellow: { accent: '#E0B400', tint: { light: '#FEF7DE', dark: '#3D3007' } },
  gray: { accent: '#8E8E93', tint: { light: '#F1F1F3', dark: '#2C2C2E' } },
  pink: { accent: '#E85D9C', tint: { light: '#FDEAF3', dark: '#441B33' } },
  teal: { accent: '#12A594', tint: { light: '#E1F5F3', dark: '#0E3B36' } },
};

export function resolveFolderColors(
  mode: ResolvedThemeMode
): Record<FolderColorToken, { tint: string; accent: string }> {
  const resolved = {} as Record<FolderColorToken, { tint: string; accent: string }>;
  for (const token of FOLDER_COLOR_TOKENS) {
    const definition = folderColorDefinitions[token];
    resolved[token] = { tint: definition.tint[mode], accent: definition.accent };
  }
  return resolved;
}

/** Static light-mode export kept for any not-yet-migrated caller. */
export const folderColors = resolveFolderColors('light');
