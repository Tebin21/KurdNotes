import { useMemo } from 'react';
import { SCALE_BY_BREAKPOINT, type Breakpoint } from '@/constants/layout';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import type { SpacingToken } from '@/theme/spacing';
import type { TypographyToken } from '@/theme/typography';
import { useBreakpoint } from '@/hooks/useBreakpoint';

export interface ResponsiveTokens {
  breakpoint: Breakpoint;
  /** Raw multiplier for ad-hoc values, e.g. `Math.round(160 * tokens.scale)`. */
  scale: number;
  spacing: (token: SpacingToken) => number;
  /** Scales at half the rate of `scale` — OS-level Dynamic Type already
   * handles true accessibility text scaling, so this is a device-class
   * nudge on top, not a duplicate of that system. */
  fontSize: (token: TypographyToken) => number;
}

export function useResponsiveTokens(): ResponsiveTokens {
  const breakpoint = useBreakpoint();

  return useMemo(() => {
    const scale = SCALE_BY_BREAKPOINT[breakpoint];
    const fontScale = 1 + (scale - 1) * 0.5;
    return {
      breakpoint,
      scale,
      spacing: (token) => Math.round(spacing[token] * scale),
      fontSize: (token) => Math.round(typography[token].fontSize * fontScale),
    };
  }, [breakpoint]);
}
