import { useWindowDimensions } from 'react-native';
import { BREAKPOINTS, type Breakpoint } from '@/constants/layout';

const BREAKPOINTS_WIDEST_FIRST = (
  Object.entries(BREAKPOINTS) as [Breakpoint, number][]
).sort((a, b) => b[1] - a[1]);

export function useBreakpoint(): Breakpoint {
  const { width } = useWindowDimensions();
  return BREAKPOINTS_WIDEST_FIRST.find(([, minWidth]) => width >= minWidth)?.[0] ?? 'phone';
}
