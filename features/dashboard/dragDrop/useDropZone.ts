import { useEffect, useRef } from 'react';
import type { View } from 'react-native';
import { useAnimatedStyle } from 'react-native-reanimated';
import { useDragDropContext } from '@/features/dashboard/dragDrop/DragDropContext';
import { radius } from '@/theme/radius';
import { useTheme } from '@/providers/ThemeProvider';

interface DropZoneHandle {
  ref: React.RefObject<View | null>;
  animatedStyle: ReturnType<typeof useAnimatedStyle>;
}

/** Registers `folderId` as a droppable target (when `enabled`) and exposes a hover highlight style. */
export function useDropZone(folderId: string, enabled = true): DropZoneHandle {
  const { colors } = useTheme();
  const { registerDropZone, unregisterDropZone, hoveredDropZoneId } = useDragDropContext();
  const ref = useRef<View>(null);

  useEffect(() => {
    if (!enabled) return undefined;
    registerDropZone(folderId, ref);
    return () => unregisterDropZone(folderId);
  }, [folderId, enabled, registerDropZone, unregisterDropZone]);

  const animatedStyle = useAnimatedStyle(() => {
    const isHovered = enabled && hoveredDropZoneId.value === folderId;
    return {
      borderColor: isHovered ? colors.primary : 'transparent',
      borderWidth: isHovered ? 2 : 0,
      borderRadius: radius.xxl,
      transform: [{ scale: isHovered ? 1.03 : 1 }],
    };
  });

  return { ref, animatedStyle };
}
