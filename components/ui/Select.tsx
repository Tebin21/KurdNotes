import { useCallback, useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { Text, View, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { CenteredModal } from '@/components/ui/CenteredModal';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { iconSize } from '@/theme/iconSize';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography, fontFamily } from '@/theme/typography';
import { quickFadeTiming } from '@/animations/springConfig';
import { useRTL } from '@/hooks/useRTL';
import { rtlTextStyle } from '@/utils/rtl';
import { useTheme } from '@/providers/ThemeProvider';

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

interface SelectProps<T extends string> {
  label: string;
  value: T | null;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
}

export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: SelectProps<T>): ReactElement {
  const { colors, fontFamilyForToken, fontFamilyForWeight } = useTheme();
  const isRTL = useRTL();
  const [isOpen, setIsOpen] = useState(false);
  const hasValue = value !== null;
  const isFloating = isOpen || hasValue;
  const progress = useSharedValue(isFloating ? 1 : 0);
  const selected = options.find((option) => option.value === value) ?? null;

  useEffect(() => {
    progress.value = withTiming(isFloating ? 1 : 0, quickFadeTiming);
  }, [isFloating, progress]);

  const labelStyle = useAnimatedStyle(() => ({
    top: 12 - progress.value * 10,
    fontSize: 16 - progress.value * 4,
    color: isOpen ? colors.primary : colors.textSecondary,
  }));

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${progress.value * 180}deg` }],
  }));

  const handleOpen = useCallback(() => {
    setIsOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleSelect = useCallback(
    (optionValue: T) => {
      onChange(optionValue);
      setIsOpen(false);
    },
    [onChange]
  );

  return (
    <>
      <PressableScale
        style={[styles.wrapper, { borderColor: colors.border, backgroundColor: colors.surface }]}
        onPress={handleOpen}
        accessibilityLabel={selected ? `${label}: ${selected.label}` : label}
      >
        <Animated.Text
          style={[
            styles.label,
            { fontFamily: fontFamilyForWeight('medium'), ...rtlTextStyle(isRTL) },
            labelStyle,
          ]}
        >
          {label}
        </Animated.Text>
        <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
          <Text
            style={[
              styles.value,
              {
                color: colors.textPrimary,
                fontFamily: fontFamilyForToken('body'),
                ...rtlTextStyle(isRTL),
              },
            ]}
          >
            {selected?.label ?? ''}
          </Text>
          <Animated.View style={chevronStyle}>
            <Icon name="chevron-down" size={20} color={colors.textSecondary} />
          </Animated.View>
        </View>
      </PressableScale>

      <CenteredModal visible={isOpen} onClose={handleClose}>
        {options.map((option) => {
          const isSelected = option.value === value;
          return (
            <PressableScale
              key={option.value}
              onPress={() => handleSelect(option.value)}
              style={[styles.optionRow, { direction: isRTL ? 'rtl' : 'ltr' }]}
            >
              <Text
                style={[
                  styles.optionLabel,
                  {
                    color: isSelected ? colors.primary : colors.textPrimary,
                    fontFamily: fontFamilyForToken('body'),
                    ...rtlTextStyle(isRTL),
                  },
                ]}
              >
                {option.label}
              </Text>
              {isSelected ? <Icon name="check" size={iconSize.md} color={colors.primary} /> : null}
            </PressableScale>
          );
        })}
      </CenteredModal>
    </>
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
  label: { position: 'absolute', start: spacing.md, fontFamily: fontFamily.medium },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  value: { ...typography.body, flex: 1 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  optionLabel: {
    ...typography.body,
  },
});
