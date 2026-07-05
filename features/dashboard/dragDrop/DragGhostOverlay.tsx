import type { ReactElement } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useDragDropContext } from '@/features/dashboard/dragDrop/DragDropContext';
import { radius } from '@/theme/radius';
import { shadows } from '@/theme/shadows';
import { spacing } from '@/theme/spacing';
import { typography, resolveDynamicFontFamily } from '@/theme/typography';
import { useTheme } from '@/providers/ThemeProvider';

const GHOST_WIDTH = 140;

/** Renders the label of the currently-lifted item, following the finger during a drag. */
export function DragGhostOverlay(): ReactElement | null {
  const { colors } = useTheme();
  const { liftedItem, ghostX, ghostY } = useDragDropContext();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: ghostX.value - GHOST_WIDTH / 2 }, { translateY: ghostY.value - 24 }],
  }));

  if (!liftedItem) {
    return null;
  }

  return (
    <Animated.View
      style={[styles.ghost, { backgroundColor: colors.background }, animatedStyle]}
      pointerEvents="none"
    >
      <Text
        style={[
          styles.label,
          { color: colors.textPrimary, fontFamily: resolveDynamicFontFamily(liftedItem.label, 'regular') },
        ]}
        numberOfLines={1}
      >
        {liftedItem.label}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  ghost: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: GHOST_WIDTH,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    zIndex: 999,
    ...shadows.elevated,
  },
  label: {
    ...typography.bodySmall,
    textAlign: 'center',
  },
});
