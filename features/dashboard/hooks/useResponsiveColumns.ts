import { DASHBOARD_COLUMNS } from '@/constants/layout';
import { useBreakpoint } from '@/hooks/useBreakpoint';

export function useResponsiveColumns(): number {
  return DASHBOARD_COLUMNS[useBreakpoint()];
}
