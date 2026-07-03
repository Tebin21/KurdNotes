import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/constants/storageKeys';
import { EMPTY_PROFILE, type ProfileData } from '@/types/profile';

interface ProfileState {
  profile: ProfileData;
  updateProfile: (patch: Partial<ProfileData>) => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profile: EMPTY_PROFILE,
      updateProfile: (patch) => set((state) => ({ profile: { ...state.profile, ...patch } })),
    }),
    {
      name: STORAGE_KEYS.PROFILE,
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
