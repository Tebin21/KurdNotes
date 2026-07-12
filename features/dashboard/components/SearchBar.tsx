import { useCallback } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon';
import { useRTL } from '@/hooks/useRTL';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { rtlTextStyle } from '@/utils/rtl';
import { radius } from '@/theme/radius';
import { typography, resolveFontFamily, resolveDynamicFontFamily } from '@/theme/typography';
import { shadows } from '@/theme/shadows';
import { quickFadeTiming } from '@/animations/springConfig';
import { useTheme } from '@/providers/ThemeProvider';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  /** Lets callers (e.g. DashboardTopBar) share one control height with sibling buttons. */
  height?: number;
}

export function SearchBar({ value, onChangeText, height }: SearchBarProps): ReactElement {
  const { t } = useTranslation();
  const { colors, isKurdish } = useTheme();
  const isRTL = useRTL();
  const tokens = useResponsiveTokens();
  const focusProgress = useSharedValue(0);
  // The typed query can be Kurdish or English regardless of the app's UI
  // language, so it follows the actual text; falls back to the app language
  // (matching the translated placeholder) while empty.
  const inputFontFamily =
    value.length > 0 ? resolveDynamicFontFamily(value, 'regular') : resolveFontFamily('regular', isKurdish);

  const resolvedHeight = height ?? Math.round(48 * tokens.scale);

  const containerStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(focusProgress.value, [0, 1], ['transparent', colors.primary]),
  }));

  const handleFocus = useCallback(() => {
    focusProgress.value = withTiming(1, quickFadeTiming);
  }, [focusProgress]);

  const handleBlur = useCallback(() => {
    focusProgress.value = withTiming(0, quickFadeTiming);
  }, [focusProgress]);

  return (
    <Animated.View
      style={[
        styles.container,
        shadows.soft,
        {
          direction: isRTL ? 'rtl' : 'ltr',
          height: resolvedHeight,
          minWidth: 96,
          gap: tokens.spacing('sm'),
          paddingHorizontal: tokens.spacing('lg'),
          backgroundColor: colors.background,
        },
        containerStyle,
      ]}
    >
      <Icon name="search" size={Math.round(20 * tokens.scale)} color={colors.textSecondary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder={t('dashboard.topBar.searchPlaceholder')}
        accessibilityLabel={t('dashboard.topBar.searchPlaceholder')}
        placeholderTextColor={colors.textSecondary}
        style={[
          styles.input,
          {
            color: colors.textPrimary,
            fontFamily: inputFontFamily,
            fontSize: tokens.fontSize('body'),
            ...rtlTextStyle(isRTL),
          },
        ]}
        returnKeyType="search"
        autoCorrect={false}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.full,
    borderWidth: 1.5,
  },
  input: {
    flex: 1,
    ...typography.body,
    padding: 0,
  },
});
