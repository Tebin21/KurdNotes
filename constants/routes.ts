import type { OnboardingStep } from '@/types/onboarding';

export const ROUTE_BY_STEP: Record<OnboardingStep, string> = {
  welcome: '/welcome',
  language: '/language',
  about: '/about',
  auth: '/auth',
  profile: '/profile',
  success: '/success',
  done: '/dashboard',
};
