import { useEffect } from 'react';
import {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { glowLoopTiming } from './springConfig';

export function useCelebrationGlow() {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(
      withSequence(withTiming(1, glowLoopTiming), withTiming(0, glowLoopTiming)),
      -1,
      false
    );
  }, [progress]);

  return useAnimatedStyle(() => ({
    opacity: 0.4 + progress.value * 0.6,
    transform: [{ scale: 1 + progress.value * 0.08 }],
  }));
}
