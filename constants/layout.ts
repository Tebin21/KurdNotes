export const MAX_CONTENT_WIDTH = 680;

/** Wider content cap used by the dashboard's multi-column grid screens. */
export const DASHBOARD_MAX_CONTENT_WIDTH = 1400;

/** Min viewport width (px) at which each column count kicks in. */
export const DASHBOARD_BREAKPOINTS = {
  phone: 0,
  phoneLg: 400,
  tablet: 700,
  tabletLg: 1000,
  desktop: 1300,
} as const;

export const DASHBOARD_COLUMNS: Record<keyof typeof DASHBOARD_BREAKPOINTS, number> = {
  phone: 2,
  phoneLg: 3,
  tablet: 4,
  tabletLg: 5,
  desktop: 6,
};
