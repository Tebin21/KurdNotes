import type { SpacingToken } from '@/theme/spacing';

export const MAX_CONTENT_WIDTH = 680;

/** Wider content cap used by the dashboard's multi-column grid screens. */
export const DASHBOARD_MAX_CONTENT_WIDTH = 1400;

/** Min viewport width (px) at which each breakpoint bucket kicks in. */
export const BREAKPOINTS = {
  phone: 0,
  phoneLg: 400,
  tablet: 700,
  tabletLg: 1000,
  desktop: 1300,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;

/** Back-compat alias — kept so existing dashboard-grid call sites don't need touching. */
export const DASHBOARD_BREAKPOINTS = BREAKPOINTS;

export const DASHBOARD_COLUMNS: Record<Breakpoint, number> = {
  phone: 2,
  phoneLg: 3,
  tablet: 4,
  tabletLg: 5,
  desktop: 6,
};

/**
 * App-wide responsive scale multiplier per breakpoint, consumed by
 * `hooks/useResponsiveTokens.ts`. Always >=1 — nothing ever shrinks below
 * today's phone sizing, only grows modestly on larger screens. One table
 * covers the full device matrix: iPhone SE stays pixel-identical to today;
 * larger phones get a small bump; tablets and foldables/desktop-web scale
 * up further so spacing/icons/type don't look sparse on the extra room.
 */
export const SCALE_BY_BREAKPOINT: Record<Breakpoint, number> = {
  phone: 1,
  phoneLg: 1.04,
  tablet: 1.12,
  tabletLg: 1.2,
  desktop: 1.28,
};

/**
 * Horizontal screen inset for fullBleed (dashboard) screens — grows with
 * breakpoint width so side margins read as an intentional frame instead of
 * a phone-tuned constant, without introducing new pixel values.
 */
export const DASHBOARD_HORIZONTAL_PADDING: Record<Breakpoint, SpacingToken> = {
  phone: 'md',
  phoneLg: 'md',
  tablet: 'lg',
  tabletLg: 'lg',
  desktop: 'xl',
};
