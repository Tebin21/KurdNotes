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
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography, resolveFontFamily, resolveDynamicFontFamily } from '@/theme/typography';
import { quickFadeTiming } from '@/animations/springConfig';
import { useRTL } from '@/hooks/useRTL';
import { useTheme } from '@/providers/ThemeProvider';

interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
}

export function TextField({
  label,
  value,
  onFocus,
  onBlur,
  accessibilityLabel,
  ...rest
}: TextFieldProps): ReactElement {
  const { colors, isKurdish, fontFamilyForWeight } = useTheme();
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
  const labelFontFamily = fontFamilyForWeight('medium');
  // The typed name (folder/file/profile name) can be Kurdish or English regardless
  // of the app's UI language, so its font follows the actual text, not the app language.
  const inputFontFamily =
    value && value.length > 0
      ? resolveDynamicFontFamily(value, 'regular')
      : resolveFontFamily('regular', isKurdish);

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
    <View style={[styles.wrapper, { borderColor: colors.border, backgroundColor: colors.surface }]}>
      <Animated.Text style={[styles.label, { fontFamily: labelFontFamily }, labelStyle]}>
        {label}
      </Animated.Text>
      <TextInput
        {...rest}
        value={value}
        onFocus={handleFocus}
        onBlur={handleBlur}
        accessibilityLabel={accessibilityLabel ?? label}
        style={[
          styles.input,
          { color: colors.textPrimary, fontFamily: inputFontFamily, textAlign: isRTL ? 'right' : 'left' },
        ]}
        placeholderTextColor={colors.textSecondary}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    marginBottom: spacing.md,
  },
  label: {
    position: 'absolute',
    start: spacing.md,
  },
  input: {
    ...typography.body,
    padding: 0,
  },
});
