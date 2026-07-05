import { useCallback } from 'react';
import { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { pressSpring, PRESS_SCALE_VALUE } from '@/animations/springConfig';

interface UsePressScaleOptions {
  disabled?: boolean;
  /** Fires `Haptics.selectionAsync()` on press. Default true. */
  haptics?: boolean;
  onPress?: () => void;
  scaleTo?: number;
}

/**
 * The app's single press-feedback primitive: scale only (never position), so
 * presses never jump/shift layout. Backs both `PressableScale` and the
 * hand-built `AnimatedPressable`s in Button/IconButton/FolderCard/PdfCard/
 * SegmentedToggle that need bespoke surrounding JSX.
 */
export function usePressScale({
  disabled = false,
  haptics = true,
  onPress,
  scaleTo = PRESS_SCALE_VALUE,
}: UsePressScaleOptions = {}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const onPressIn = useCallback(() => {
    if (disabled) return;
    scale.value = withSpring(scaleTo, pressSpring);
  }, [disabled, scale, scaleTo]);

  const onPressOut = useCallback(() => {
    if (disabled) return;
    scale.value = withSpring(1, pressSpring);
  }, [disabled, scale]);

  const handlePress = useCallback(() => {
    if (disabled) return;
    if (haptics) void Haptics.selectionAsync();
    onPress?.();
  }, [disabled, haptics, onPress]);

  return { animatedStyle, onPressIn, onPressOut, onPress: handlePress };
}
