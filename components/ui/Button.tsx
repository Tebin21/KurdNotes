import type { ReactElement } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { shadows } from '@/theme/shadows';
import { typography } from '@/theme/typography';
import { usePressScale } from '@/animations/usePressScale';
import { useRTL } from '@/hooks/useRTL';
import { rtlTextStyle } from '@/utils/rtl';
import { useTheme } from '@/providers/ThemeProvider';
import type { ThemeColors } from '@/providers/ThemeProvider';

export type ButtonVariant = 'primary' | 'secondary' | 'disabled' | 'text' | 'google' | 'apple';

/** Apple's Sign in with Apple button color is brand-mandated, not a reusable design-system color. */
const APPLE_BUTTON_BLACK = '#000000';

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  icon?: ReactElement;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  style,
  labelStyle,
}: ButtonProps): ReactElement {
  const { colors, fontFamilyForToken } = useTheme();
  const isRTL = useRTL();
  const isDisabled = variant === 'disabled';
  const { animatedStyle, onPressIn, onPressOut, onPress: handlePress } = usePressScale({
    disabled: isDisabled,
    onPress,
  });

  const variantStyles = getVariantStyles(colors);
  const variantLabelStyles = getVariantLabelStyles(colors);

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      android_ripple={isDisabled ? undefined : { color: 'rgba(0,0,0,0.08)', foreground: true }}
      style={[
        styles.base,
        { direction: isRTL ? 'rtl' : 'ltr' },
        variantStyles[variant],
        animatedStyle,
        style,
      ]}
    >
      {icon}
      <Text
        style={[
          styles.label,
          { fontFamily: fontFamilyForToken('button'), ...rtlTextStyle(isRTL) },
          variantLabelStyles[variant],
          labelStyle,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    gap: spacing.sm,
    borderRadius: radius.lg,
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typography.button,
  },
});

// Filled, tap-target buttons (primary/google/apple) read as raised surfaces and get the
// canonical soft shadow; bordered/flat variants (secondary/disabled/text) stay shadow-less.
function getVariantStyles(colors: ThemeColors): Record<ButtonVariant, StyleProp<ViewStyle>> {
  return {
    primary: { backgroundColor: colors.primary, ...shadows.soft },
    secondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    disabled: { backgroundColor: colors.disabled },
    text: { backgroundColor: 'transparent' },
    google: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      ...shadows.soft,
    },
    apple: { backgroundColor: APPLE_BUTTON_BLACK, borderRadius: radius.lg, ...shadows.soft },
  };
}

function getVariantLabelStyles(colors: ThemeColors): Record<ButtonVariant, StyleProp<TextStyle>> {
  return {
    primary: { color: colors.secondary },
    secondary: { color: colors.textPrimary },
    disabled: { color: colors.textSecondary },
    text: { color: colors.primary },
    google: { color: colors.textPrimary },
    // Always white — sits on the brand-mandated black Apple button, not the page background.
    apple: { color: colors.secondary },
  };
}
