import { ONBOARDING_STEPS, type OnboardingStep } from '@/types/onboarding';

export function getNextStep(step: OnboardingStep): OnboardingStep {
  const index = ONBOARDING_STEPS.indexOf(step);
  return ONBOARDING_STEPS[Math.min(index + 1, ONBOARDING_STEPS.length - 1)];
}

/** Higher index = further along; used to avoid ever moving the gate backwards. */
export function stepRank(step: OnboardingStep): number {
  return ONBOARDING_STEPS.indexOf(step);
}
