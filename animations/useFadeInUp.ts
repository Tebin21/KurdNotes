import { useEffect } from 'react';
import { useSharedValue, useAnimatedStyle, withTiming, withDelay } from 'react-native-reanimated';
import { fadeTiming } from './springConfig';

export function useFadeInUp(distance = 16, delay = 0) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(distance);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, fadeTiming));
    translateY.value = withDelay(delay, withTiming(0, fadeTiming));
    // Runs once on mount by design; the animation should not restart on re-render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));
}
