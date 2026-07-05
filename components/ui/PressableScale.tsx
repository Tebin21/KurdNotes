import type { ReactElement, ReactNode } from 'react';
import { Pressable, type Insets, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { usePressScale } from '@/animations/usePressScale';

interface PressableScaleProps {
  children: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  haptics?: boolean;
  style?: StyleProp<ViewStyle>;
  androidRippleColor?: string;
  accessibilityRole?: 'button' | 'link';
  accessibilityLabel?: string;
  accessibilityState?: { selected?: boolean; disabled?: boolean };
  /** Expands the invisible tap-catching area without changing visible layout — use for compact text/icon controls under the 44pt touch-target minimum. */
  hitSlop?: Insets | number;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Drop-in replacement for a bare `Pressable` that just needs consistent
 * press feedback (scale + haptic) with no bespoke internal layout. Components
 * with their own absolutely-positioned siblings/badges (FolderCard, PdfCard,
 * IconButton) instead call `usePressScale` directly on their existing
 * `AnimatedPressable` — see `animations/usePressScale.ts`.
 */
export function PressableScale({
  children,
  onPress,
  disabled = false,
  haptics = true,
  style,
  androidRippleColor,
  accessibilityRole = 'button',
  accessibilityLabel,
  accessibilityState,
  hitSlop,
}: PressableScaleProps): ReactElement {
  const { animatedStyle, onPressIn, onPressOut, onPress: handlePress } = usePressScale({
    disabled,
    haptics,
    onPress,
  });

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      disabled={disabled}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState}
      android_ripple={androidRippleColor ? { color: androidRippleColor } : undefined}
      hitSlop={hitSlop}
      style={[animatedStyle, style]}
    >
      {children}
    </AnimatedPressable>
  );
}
