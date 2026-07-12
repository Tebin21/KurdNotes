import type { AccentColorToken } from '@/theme/accentColors';
import type { FolderColorToken } from '@/theme/folderColors';

/**
 * Maps every accent token to the closest folder-color token so a newly
 * created folder can default to the current Theme Accent. Accent and folder
 * palettes are separate token sets (theme/accentColors.ts vs
 * theme/folderColors.ts) that only partially overlap by name, so tokens
 * without a same-named folder color (sky, amber, indigo) fall back to their
 * closest perceptual match.
 */
export const ACCENT_TO_FOLDER_COLOR: Record<AccentColorToken, FolderColorToken> = {
  green: 'green',
  blue: 'blue',
  purple: 'purple',
  orange: 'orange',
  red: 'red',
  teal: 'teal',
  pink: 'pink',
  sky: 'blue',
  amber: 'yellow',
  indigo: 'purple',
};
