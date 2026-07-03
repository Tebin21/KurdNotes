import { useCallback, useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Icon } from '@/components/ui/Icon';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography, fontFamily } from '@/theme/typography';
import { quickFadeTiming } from '@/animations/springConfig';
import { useRTL } from '@/hooks/useRTL';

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
    void Haptics.selectionAsync();
    setIsOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleSelect = useCallback(
    (optionValue: T) => {
      void Haptics.selectionAsync();
      onChange(optionValue);
      setIsOpen(false);
    },
    [onChange]
  );

  return (
    <>
      <Pressable style={styles.wrapper} onPress={handleOpen}>
        <Animated.Text style={[styles.label, labelStyle]}>{label}</Animated.Text>
        <View style={styles.row}>
          <Text style={[styles.value, { textAlign: isRTL ? 'right' : 'left' }]}>
            {selected?.label ?? ''}
          </Text>
          <Animated.View style={chevronStyle}>
            <Icon name="chevron-down" size={20} color={colors.textSecondary} />
          </Animated.View>
        </View>
      </Pressable>

      <BottomSheet visible={isOpen} onClose={handleClose}>
        {options.map((option) => {
          const isSelected = option.value === value;
          return (
            <Pressable
              key={option.value}
              onPress={() => handleSelect(option.value)}
              style={styles.optionRow}
            >
              <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
                {option.label}
              </Text>
              {isSelected ? <Icon name="check" size={18} color={colors.primary} /> : null}
            </Pressable>
          );
        })}
      </BottomSheet>
    </>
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
  label: { position: 'absolute', start: spacing.md, fontFamily: fontFamily.medium },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  value: { ...typography.body, color: colors.textPrimary, flex: 1 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  optionLabel: {
    ...typography.body,
    color: colors.textPrimary,
  },
  optionLabelSelected: {
    color: colors.primary,
  },
});
