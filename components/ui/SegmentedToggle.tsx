import { useCallback } from 'react';
import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Icon, type IconName } from '@/components/ui/Icon';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';
import { pressSpring } from '@/animations/springConfig';

export interface SegmentedToggleOption<T extends string> {
  value: T;
  icon: IconName;
  accessibilityLabel: string;
}

interface SegmentedToggleProps<T extends string> {
  value: T;
  options: readonly [SegmentedToggleOption<T>, SegmentedToggleOption<T>];
  onChange: (value: T) => void;
}

export function SegmentedToggle<T extends string>({
  value,
  options,
  onChange,
}: SegmentedToggleProps<T>): ReactElement {
  return (
    <View style={styles.track}>
      {options.map((option) => (
        <SegmentButton
          key={option.value}
          option={option}
          active={option.value === value}
          onPress={() => onChange(option.value)}
        />
      ))}
    </View>
  );
}

function SegmentButton<T extends string>({
  option,
  active,
  onPress,
}: {
  option: SegmentedToggleOption<T>;
  active: boolean;
  onPress: () => void;
}): ReactElement {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.92, pressSpring);
  }, [scale]);
  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, pressSpring);
  }, [scale]);
  const handlePress = useCallback(() => {
    void Haptics.selectionAsync();
    onPress();
  }, [onPress]);

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        accessibilityLabel={option.accessibilityLabel}
        style={[styles.segment, active && styles.segmentActive]}
      >
        <Icon name={option.icon} size={18} color={active ? colors.primary : colors.textSecondary} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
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
  segmentActive: {
    backgroundColor: colors.background,
  },
});
