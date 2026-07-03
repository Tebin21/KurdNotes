import { useCallback } from 'react';
import type { ReactElement } from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useScaleSelect } from '@/animations/useScaleSelect';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

interface LanguageOptionButtonProps {
  label: string;
  isSelected: boolean;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function LanguageOptionButton({
  label,
  isSelected,
  onPress,
}: LanguageOptionButtonProps): ReactElement {
  const animatedStyle = useScaleSelect(isSelected);

  const handlePress = useCallback(() => {
    void Haptics.selectionAsync();
    onPress();
  }, [onPress]);

  return (
    <AnimatedPressable onPress={handlePress} style={[styles.base, animatedStyle]}>
      <Text style={[styles.label, isSelected && styles.labelSelected]}>{label}</Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 2,
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  label: {
    ...typography.heading2,
    color: colors.textPrimary,
  },
  labelSelected: {
    color: colors.primary,
  },
});
