export const ONBOARDING_STEPS = [
  'welcome',
  'language',
  'about',
  'auth',
  'profile',
  'success',
  'done',
] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

export type AuthChoice = 'google' | 'apple' | 'skipped' | null;
