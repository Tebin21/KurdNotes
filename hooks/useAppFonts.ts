import { useFonts } from 'expo-font';

export function useAppFonts(): [boolean, Error | null] {
  return useFonts({
    'BaticaSans-Regular': require('@/assets/fonts/baticasans-regular.otf'),
    'BaticaSans-Bold': require('@/assets/fonts/baticasans-bold.ttf'),
    'Jana-Regular': require('@/assets/fonts/jana.ttf'),
    'Jana-Bold': require('@/assets/fonts/jana-bold.ttf'),
  });
}
