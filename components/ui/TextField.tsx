import { useCallback, useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import {
  TextInput,
  View,
  StyleSheet,
  type TextInputProps,
  type FocusEvent,
  type BlurEvent,
} from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography, fontFamily } from '@/theme/typography';
import { quickFadeTiming } from '@/animations/springConfig';
import { useRTL } from '@/hooks/useRTL';

interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
}

export function TextField({
  label,
  value,
  onFocus,
  onBlur,
  ...rest
}: TextFieldProps): ReactElement {
  const isRTL = useRTL();
  const [isFocused, setIsFocused] = useState(false);
  const hasValue = Boolean(value && value.length > 0);
  const isFloating = isFocused || hasValue;
  const progress = useSharedValue(isFloating ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(isFloating ? 1 : 0, quickFadeTiming);
  }, [isFloating, progress]);

  const labelStyle = useAnimatedStyle(() => ({
    top: 12 - progress.value * 10,
    fontSize: 16 - progress.value * 4,
    color: isFocused ? colors.primary : colors.textSecondary,
  }));

  const handleFocus = useCallback(
    (event: FocusEvent) => {
      setIsFocused(true);
      onFocus?.(event);
    },
    [onFocus]
  );

  const handleBlur = useCallback(
    (event: BlurEvent) => {
      setIsFocused(false);
      onBlur?.(event);
    },
    [onBlur]
  );

  return (
    <View style={styles.wrapper}>
      <Animated.Text style={[styles.label, labelStyle]}>{label}</Animated.Text>
      <TextInput
        {...rest}
        value={value}
        onFocus={handleFocus}
        onBlur={handleBlur}
        style={[styles.input, { textAlign: isRTL ? 'right' : 'left' }]}
        placeholderTextColor={colors.textSecondary}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
  },
  label: {
    position: 'absolute',
    start: spacing.md,
    fontFamily: fontFamily.medium,
  },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    padding: 0,
  },
});
