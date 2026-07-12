/**
 * Ink/highlighter colors are mode-invariant (drawn directly onto the page, never
 * theme-tinted) — same rationale as folderColors.ts's `accent` field, just without
 * a `tint` companion since there's no card surface to wash here.
 */

export const PEN_COLOR_TOKENS = ['black', 'blue', 'red', 'green', 'purple'] as const;
export type PenColorToken = (typeof PEN_COLOR_TOKENS)[number];

export const penColors: Record<PenColorToken, string> = {
  black: '#1C1C1E',
  blue: '#2563EB',
  red: '#DC2626',
  green: '#16A34A',
  purple: '#7C3AED',
};

export const DEFAULT_PEN_COLOR = penColors.black;

/** Exactly the five named in the product spec; custom colors layer on top via the color picker. */
export const HIGHLIGHTER_COLOR_TOKENS = ['yellow', 'green', 'blue', 'pink', 'orange'] as const;
export type HighlighterColorToken = (typeof HIGHLIGHTER_COLOR_TOKENS)[number];

export const highlighterColors: Record<HighlighterColorToken, string> = {
  yellow: '#FFD60A',
  green: '#34D399',
  blue: '#60A5FA',
  pink: '#F472B6',
  orange: '#FB923C',
};

export const DEFAULT_HIGHLIGHTER_COLOR = highlighterColors.yellow;
