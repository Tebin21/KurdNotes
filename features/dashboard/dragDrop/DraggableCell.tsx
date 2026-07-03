import type { PropsWithChildren, ReactElement } from 'react';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useDragDropContext } from '@/features/dashboard/dragDrop/DragDropContext';
import { useDraggableItem } from '@/features/dashboard/dragDrop/useDraggableItem';
import { useDropZone } from '@/features/dashboard/dragDrop/useDropZone';

interface DraggableCellProps extends PropsWithChildren {
  id: string;
  kind: 'folder' | 'file';
  parentId: string | null;
  label: string;
  /** Folders (not files) can also receive dropped items. */
  isDropZone?: boolean;
}

/** Wraps a FolderCard/PdfCard grid cell with lift-and-drag + (for folders) drop-target behavior. */
export function DraggableCell({
  id,
  kind,
  parentId,
  label,
  isDropZone = false,
  children,
}: DraggableCellProps): ReactElement {
  const { liftedItem } = useDragDropContext();
  const panGesture = useDraggableItem({ id, kind, parentId, label });
  const { ref, animatedStyle: dropZoneStyle } = useDropZone(id, isDropZone);

  const liftedStyle = useAnimatedStyle(() => ({
    opacity: liftedItem?.id === id ? 0.3 : 1,
  }));

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View ref={ref} style={[liftedStyle, dropZoneStyle]}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}
