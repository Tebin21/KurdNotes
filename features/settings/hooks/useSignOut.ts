import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useProfileStore } from '@/store/profileStore';
import { useOnboardingStore } from '@/store/onboardingStore';
import { EMPTY_PROFILE } from '@/types/profile';

/**
 * Soft reset only — there is no real backend session. Clears the display
 * name/profile and rewinds the onboarding gate back to the Sign In screen.
 * Deliberately does NOT touch `settingsStore` (language/theme/accent are
 * device preferences) or `libraryStore` (folders/files are never deleted by
 * signing out).
 */
export function useSignOut(): () => void {
  const router = useRouter();

  return useCallback(() => {
    useProfileStore.getState().updateProfile(EMPTY_PROFILE);
    useOnboardingStore.getState().resetToAuth();
    router.replace('/');
  }, [router]);
}
