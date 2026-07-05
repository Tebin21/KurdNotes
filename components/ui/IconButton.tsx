import { useCallback } from 'react';
import type { ReactElement } from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { Icon, type IconName } from '@/components/ui/Icon';
import { shadows } from '@/theme/shadows';
import { usePressScale } from '@/animations/usePressScale';
import { useTheme } from '@/providers/ThemeProvider';

export type IconButtonVariant = 'filled' | 'ghost';

interface IconButtonProps {
  name: IconName;
  onPress?: () => void;
  variant?: IconButtonVariant;
  size?: number;
  iconSize?: number;
  iconColor?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Matches the scale spring's ~180ms actual settle, so the opacity and scale channels move in lockstep. */
const PRESS_OPACITY_TIMING = { duration: 180 };
const PRESS_OPACITY = 0.75;

/** Apple/Google's recommended minimum touch-target dimension. */
const MIN_TOUCH_TARGET = 44;

/**
 * Small touch targets (28-44px) lose felt feedback at the app-wide 0.98 scale,
 * so this adds a secondary opacity dip on top — the shared scale amount stays
 * within the 0.98-0.99 spec, and "opacity" is one of the explicitly allowed
 * additional cues, rather than special-casing a larger scale here.
 */
export function IconButton({
  name,
  onPress,
  variant = 'filled',
  size = 44,
  iconSize = 20,
  iconColor,
  style,
  accessibilityLabel,
}: IconButtonProps): ReactElement {
  const { colors } = useTheme();
  const resolvedIconColor = iconColor ?? colors.textPrimary;
  const opacity = useSharedValue(1);
  const {
    animatedStyle: scaleStyle,
    onPressIn: onScalePressIn,
    onPressOut: onScalePressOut,
    onPress: handlePress,
  } = usePressScale({ onPress });

  const opacityStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  const handlePressIn = useCallback(() => {
    onScalePressIn();
    opacity.value = withTiming(PRESS_OPACITY, PRESS_OPACITY_TIMING);
  }, [onScalePressIn, opacity]);

  const handlePressOut = useCallback(() => {
    onScalePressOut();
    opacity.value = withTiming(1, PRESS_OPACITY_TIMING);
  }, [onScalePressOut, opacity]);

  const variantStyle =
    variant === 'filled'
      ? { backgroundColor: colors.surfaceStrong, ...shadows.card }
      : { backgroundColor: 'transparent' };

  // Expands the tappable area toward the 44pt minimum for sizes below it, without
  // changing the visual chip size — matches SegmentedToggle's identical hitSlop pattern.
  const hitSlopInset = Math.max(0, (MIN_TOUCH_TARGET - size) / 2);
  const hitSlop = hitSlopInset > 0 ? hitSlopInset : undefined;

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={hitSlop}
      android_ripple={{ color: colors.border, borderless: false, foreground: true }}
      style={[
        styles.base,
        { width: size, height: size, borderRadius: size / 2 },
        variantStyle,
        scaleStyle,
        opacityStyle,
        style,
      ]}
    >
      <Icon name={name} size={iconSize} color={resolvedIconColor} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
