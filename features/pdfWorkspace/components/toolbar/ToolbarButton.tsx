import { useEffect } from 'react';
import type { ReactElement } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { Icon, type IconName } from '@/components/ui/Icon';
import { usePressScale } from '@/animations/usePressScale';
import { useTheme } from '@/providers/ThemeProvider';
import { radius } from '@/theme/radius';

interface ToolbarButtonProps {
  icon: IconName;
  accessibilityLabel: string;
  isActive: boolean;
  onPress: () => void;
  size: number;
  iconSize: number;
  disabled?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Near-identical to DashboardTopBar's press-chip timing by design, so every
 *  "chip fade" in the app settles in the same felt register. */
const ACTIVE_CHIP_TIMING = { duration: 150 };

/**
 * One tool glyph in the floating toolbar. Bypasses IconButton (per the same
 * reasoning DashboardTopBar's ToolbarAction already established) because it
 * needs a third "active/selected" visual state — a persistent tinted chip,
 * not just a press-flash — which IconButton's filled/ghost variants don't cover.
 */
export function ToolbarButton({
  icon,
  accessibilityLabel,
  isActive,
  onPress,
  size,
  iconSize,
  disabled = false,
}: ToolbarButtonProps): ReactElement {
  const { colors } = useTheme();
  const activeOpacity = useSharedValue(isActive ? 1 : 0);
  const {
    animatedStyle: scaleStyle,
    onPressIn,
    onPressOut,
    onPress: handlePress,
  } = usePressScale({ onPress });

  useEffect(() => {
    activeOpacity.value = withTiming(isActive ? 1 : 0, ACTIVE_CHIP_TIMING);
  }, [isActive, activeOpacity]);

  const chipStyle = useAnimatedStyle(() => ({ opacity: activeOpacity.value }));

  return (
    <AnimatedPressable
      onPress={disabled ? undefined : handlePress}
      onPressIn={disabled ? undefined : onPressIn}
      onPressOut={disabled ? undefined : onPressOut}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: isActive, disabled }}
      style={[styles.button, { width: size, height: size, opacity: disabled ? 0.35 : 1 }, scaleStyle]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.chip,
          { borderRadius: radius.sm, backgroundColor: colors.primaryMuted },
          chipStyle,
        ]}
      />
      <Icon name={icon} size={iconSize} color={isActive ? colors.primary : colors.textSecondary} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    ...StyleSheet.absoluteFill,
  },
});
