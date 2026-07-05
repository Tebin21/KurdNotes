import { Platform } from 'react-native';

export const shadows = {
  /** Legacy resting-card shadow. Superseded by `soft` as the canonical card shadow — kept only for special cases decided on their own merits. */
  card: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.07,
      shadowRadius: 10,
    },
    android: { elevation: 2 },
    default: { boxShadow: '0px 3px 10px rgba(0, 0, 0, 0.07)' },
  }),
  /** Canonical resting-surface shadow — used by `Card` and every component built on it (row cards, grid tiles, buttons). */
  soft: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 6,
    },
    android: { elevation: 1 },
    default: { boxShadow: '0px 1px 6px rgba(0, 0, 0, 0.05)' },
  }),
  /** Reserved for interactive press/elevation states that should read as lifted above the resting `soft` shadow. */
  raised: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.09,
      shadowRadius: 12,
    },
    android: { elevation: 3 },
    default: { boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.09)' },
  }),
  /** Reserved for overlays/drag ghosts that must read above all resting content. */
  elevated: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.1,
      shadowRadius: 16,
    },
    android: { elevation: 6 },
    default: { boxShadow: '0px 8px 16px rgba(0, 0, 0, 0.1)' },
  }),
} as const;
