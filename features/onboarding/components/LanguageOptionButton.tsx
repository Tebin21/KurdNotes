import type { ReactElement } from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { useScaleSelect } from '@/animations/useScaleSelect';
import { usePressScale } from '@/animations/usePressScale';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useRTL } from '@/hooks/useRTL';
import { rtlTextStyle } from '@/utils/rtl';
import { radius } from '@/theme/radius';
import { shadows } from '@/theme/shadows';
import { typography, resolveDynamicFontFamily } from '@/theme/typography';
import { useTheme } from '@/providers/ThemeProvider';

interface LanguageOptionButtonProps {
  label: string;
  isSelected: boolean;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Ratio derived from the existing type token (theme/typography.ts), not invented. */
const HEADING2_LINE_HEIGHT_RATIO = typography.heading2.lineHeight / typography.heading2.fontSize;

export function LanguageOptionButton({
  label,
  isSelected,
  onPress,
}: LanguageOptionButtonProps): ReactElement {
  const { colors } = useTheme();
  const tokens = useResponsiveTokens();
  const isRTL = useRTL();
  const selectStyle = useScaleSelect(isSelected, colors);
  const { animatedStyle: pressStyle, onPressIn, onPressOut, onPress: handlePress } = usePressScale({
    onPress,
  });

  const labelFontSize = tokens.fontSize('heading2');
  const labelLineHeight = Math.round(labelFontSize * HEADING2_LINE_HEIGHT_RATIO);

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      style={[styles.wrapper, { marginBottom: tokens.spacing('md') }, pressStyle]}
    >
      <Animated.View
        style={[
          styles.card,
          {
            paddingVertical: tokens.spacing('lg'),
            paddingHorizontal: tokens.spacing('xl'),
          },
          selectStyle,
        ]}
      >
        <Text
          style={[
            styles.label,
            {
              color: isSelected ? colors.primary : colors.textPrimary,
              // Each option shows the language's own name in its own script
              // (e.g. "کوردی" regardless of the currently selected app language).
              fontFamily: resolveDynamicFontFamily(label, 'semiBold'),
              fontSize: labelFontSize,
              lineHeight: labelLineHeight,
              ...rtlTextStyle(isRTL),
            },
          ]}
        >
          {label}
        </Text>
      </Animated.View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {},
  card: {
    borderWidth: 2,
    borderRadius: radius.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.soft,
  },
  label: {},
});
