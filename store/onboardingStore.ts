import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/constants/storageKeys';
import { stepRank } from '@/constants/onboardingSteps';
import type { AuthChoice, OnboardingStep } from '@/types/onboarding';

interface OnboardingState {
  furthestStep: OnboardingStep;
  authChoice: AuthChoice;
  hasHydrated: boolean;
  advanceTo: (step: OnboardingStep) => void;
  setAuthChoice: (choice: AuthChoice) => void;
  setHasHydrated: (value: boolean) => void;
  /** Sign-out only: unlike `advanceTo`, deliberately allowed to move the gate backwards. */
  resetToAuth: () => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      furthestStep: 'welcome',
      authChoice: null,
      hasHydrated: false,
      // Never move backwards, so a stale screen finishing late can't regress progress.
      advanceTo: (step) =>
        set((state) =>
          stepRank(step) > stepRank(state.furthestStep) ? { furthestStep: step } : state
        ),
      setAuthChoice: (choice) => set({ authChoice: choice }),
      setHasHydrated: (value) => set({ hasHydrated: value }),
      resetToAuth: () => set({ furthestStep: 'auth', authChoice: null }),
    }),
    {
      name: STORAGE_KEYS.ONBOARDING,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ furthestStep: state.furthestStep, authChoice: state.authChoice }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
