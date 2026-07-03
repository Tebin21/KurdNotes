import { useOnboardingStore } from '@/store/onboardingStore';
import { ROUTE_BY_STEP } from '@/constants/routes';

export function useOnboardingGate(): { ready: boolean; route: string } {
  const hasHydrated = useOnboardingStore((state) => state.hasHydrated);
  const furthestStep = useOnboardingStore((state) => state.furthestStep);
  return { ready: hasHydrated, route: ROUTE_BY_STEP[furthestStep] };
}
