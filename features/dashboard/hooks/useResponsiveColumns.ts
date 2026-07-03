import { useWindowDimensions } from 'react-native';
import { DASHBOARD_BREAKPOINTS, DASHBOARD_COLUMNS } from '@/constants/layout';

const BREAKPOINTS_WIDEST_FIRST = (
  Object.entries(DASHBOARD_BREAKPOINTS) as [keyof typeof DASHBOARD_BREAKPOINTS, number][]
).sort((a, b) => b[1] - a[1]);

export function useResponsiveColumns(): number {
  const { width } = useWindowDimensions();
  const match = BREAKPOINTS_WIDEST_FIRST.find(([, minWidth]) => width >= minWidth);
  return DASHBOARD_COLUMNS[match?.[0] ?? 'phone'];
}
