import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Icon, type IconName } from '@/components/ui/Icon';
import { useRTL } from '@/hooks/useRTL';
import { iconSize } from '@/theme/iconSize';
import { radius } from '@/theme/radius';
import { usePressScale } from '@/animations/usePressScale';
import { useTheme } from '@/providers/ThemeProvider';
import type { ThemeColors } from '@/providers/ThemeProvider';

export interface SegmentedToggleOption<T extends string> {
  value: T;
  icon: IconName;
  accessibilityLabel: string;
}

interface SegmentedToggleProps<T extends string> {
  value: T;
  options: readonly SegmentedToggleOption<T>[];
  onChange: (value: T) => void;
}

export function SegmentedToggle<T extends string>({
  value,
  options,
  onChange,
}: SegmentedToggleProps<T>): ReactElement {
  const { colors } = useTheme();
  const isRTL = useRTL();
  return (
    <View style={[styles.track, { direction: isRTL ? 'rtl' : 'ltr', backgroundColor: colors.surface }]}>
      {options.map((option) => (
        <SegmentButton
          key={option.value}
          option={option}
          active={option.value === value}
          colors={colors}
          onPress={() => onChange(option.value)}
        />
      ))}
    </View>
  );
}

function SegmentButton<T extends string>({
  option,
  active,
  colors,
  onPress,
}: {
  option: SegmentedToggleOption<T>;
  active: boolean;
  colors: ThemeColors;
  onPress: () => void;
}): ReactElement {
  const { animatedStyle, onPressIn, onPressOut, onPress: handlePress } = usePressScale({ onPress });

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={handlePress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        accessibilityLabel={option.accessibilityLabel}
        hitSlop={4}
        style={[styles.segment, active && { backgroundColor: colors.background }]}
      >
        <Icon name={option.icon} size={iconSize.md} color={active ? colors.primary : colors.textSecondary} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    borderRadius: radius.full,
    padding: 4,
    gap: 4,
  },
  segment: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
