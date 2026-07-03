import { useCallback } from 'react';
import type { ReactElement } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { pressSpring } from '@/animations/springConfig';

export type ButtonVariant = 'primary' | 'secondary' | 'disabled' | 'text';

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  style?: StyleProp<ViewStyle>;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({ label, onPress, variant = 'primary', style }: ButtonProps): ReactElement {
  const scale = useSharedValue(1);
  const isDisabled = variant === 'disabled';

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    if (isDisabled) return;
    scale.value = withSpring(0.97, pressSpring);
  }, [isDisabled, scale]);

  const handlePressOut = useCallback(() => {
    if (isDisabled) return;
    scale.value = withSpring(1, pressSpring);
  }, [isDisabled, scale]);

  const handlePress = useCallback(() => {
    if (isDisabled) return;
    void Haptics.selectionAsync();
    onPress?.();
  }, [isDisabled, onPress]);

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      style={[styles.base, styles[variant], animatedStyle, style]}
    >
      <Text style={[styles.label, variantLabelStyles[variant]]}>{label}</Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  disabled: {
    backgroundColor: colors.disabled,
  },
  text: {
    backgroundColor: 'transparent',
  },
  label: {
    ...typography.button,
  },
});

const variantLabelStyles: Record<ButtonVariant, StyleProp<TextStyle>> = {
  primary: { color: colors.secondary },
  secondary: { color: colors.textPrimary },
  disabled: { color: colors.textSecondary },
  text: { color: colors.primary },
};
