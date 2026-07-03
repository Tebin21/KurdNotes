import type { ReactElement } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useDragDropContext } from '@/features/dashboard/dragDrop/DragDropContext';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';
import { shadows } from '@/theme/shadows';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

const GHOST_WIDTH = 140;

/** Renders the label of the currently-lifted item, following the finger during a drag. */
export function DragGhostOverlay(): ReactElement | null {
  const { liftedItem, ghostX, ghostY } = useDragDropContext();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: ghostX.value - GHOST_WIDTH / 2 }, { translateY: ghostY.value - 24 }],
  }));

  if (!liftedItem) {
    return null;
  }

  return (
    <Animated.View style={[styles.ghost, animatedStyle]} pointerEvents="none">
      <Text style={styles.label} numberOfLines={1}>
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
    backgroundColor: colors.background,
    zIndex: 999,
    ...shadows.elevated,
  },
  label: {
    ...typography.bodySmall,
    color: colors.textPrimary,
    textAlign: 'center',
  },
});
