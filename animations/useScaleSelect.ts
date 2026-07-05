import { useEffect } from 'react';
import {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';
import { selectSpring, quickFadeTiming } from './springConfig';

interface ScaleSelectColors {
  border: string;
  primary: string;
  primaryMuted: string;
  background: string;
}

export function useScaleSelect(isSelected: boolean, colors: ScaleSelectColors) {
  const progress = useSharedValue(isSelected ? 1 : 0);

  useEffect(() => {
    progress.value = isSelected ? withSpring(1, selectSpring) : withTiming(0, quickFadeTiming);
  }, [isSelected, progress]);

  return useAnimatedStyle(() => {
    const scale = 1 + progress.value * 0.04;
    const borderColor = interpolateColor(progress.value, [0, 1], [colors.border, colors.primary]);
    const backgroundColor = interpolateColor(
      progress.value,
      [0, 1],
      [colors.background, colors.primaryMuted]
    );
    return { transform: [{ scale }], borderColor, backgroundColor };
  });
}
