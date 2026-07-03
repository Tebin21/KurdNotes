import { useCallback } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useDragDropContext, type LiftedItem } from '@/features/dashboard/dragDrop/DragDropContext';
import { useLibraryStore } from '@/store/libraryStore';

const LONG_PRESS_DURATION_MS = 350;

interface UseDraggableItemOptions {
  id: string;
  kind: 'folder' | 'file';
  parentId: string | null;
  label: string;
}

/**
 * Long-press-to-lift + pan-to-drop gesture for folder/PDF cards. A single Pan
 * gesture with `activateAfterLongPress` naturally gives us "hold, then drag"
 * without hijacking the surrounding ScrollView's normal scroll gesture.
 */
export function useDraggableItem({ id, kind, parentId, label }: UseDraggableItemOptions) {
  const { ghostX, ghostY, hoveredDropZoneId, dropZoneRects, beginDrag, endDrag } =
    useDragDropContext();

  const handleLift = useCallback(() => {
    void Haptics.selectionAsync();
    const item: LiftedItem = { id, kind, originParentId: parentId, label };
    beginDrag(item);
  }, [id, kind, parentId, label, beginDrag]);

  const commitDrop = useCallback(() => {
    const result = endDrag();
    if (!result) return;
    if (result.kind === 'folder') {
      useLibraryStore.getState().moveFolder(result.itemId, result.targetFolderId);
    } else {
      useLibraryStore.getState().moveFile(result.itemId, result.targetFolderId);
    }
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [endDrag]);

  return Gesture.Pan()
    .activateAfterLongPress(LONG_PRESS_DURATION_MS)
    .onStart(() => {
      runOnJS(handleLift)();
    })
    .onUpdate((event) => {
      ghostX.value = event.absoluteX;
      ghostY.value = event.absoluteY;

      const rects = dropZoneRects.value;
      let matchedId: string | null = null;
      for (const zoneId in rects) {
        const rect = rects[zoneId];
        if (
          event.absoluteX >= rect.x &&
          event.absoluteX <= rect.x + rect.width &&
          event.absoluteY >= rect.y &&
          event.absoluteY <= rect.y + rect.height
        ) {
          matchedId = zoneId;
          break;
        }
      }
      hoveredDropZoneId.value = matchedId;
    })
    .onEnd(() => {
      runOnJS(commitDrop)();
    });
}
