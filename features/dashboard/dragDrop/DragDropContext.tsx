import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { PropsWithChildren, ReactElement, RefObject } from 'react';
import type { View } from 'react-native';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';

export interface LiftedItem {
  id: string;
  kind: 'folder' | 'file';
  originParentId: string | null;
  label: string;
}

export interface DropZoneRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DropResult {
  itemId: string;
  kind: 'folder' | 'file';
  targetFolderId: string;
}

interface DragDropContextValue {
  liftedItem: LiftedItem | null;
  ghostX: SharedValue<number>;
  ghostY: SharedValue<number>;
  hoveredDropZoneId: SharedValue<string | null>;
  dropZoneRects: SharedValue<Record<string, DropZoneRect>>;
  registerDropZone: (id: string, ref: RefObject<View | null>) => void;
  unregisterDropZone: (id: string) => void;
  beginDrag: (item: LiftedItem) => void;
  endDrag: () => DropResult | null;
}

const DragDropReactContext = createContext<DragDropContextValue | null>(null);

/**
 * Mounted once at the (app) layout level so it persists across folder
 * navigation and can render a drag ghost above every screen. Coarse status
 * (`liftedItem`) is plain React state; per-frame drag data lives in
 * Reanimated SharedValues so tracking + drop-zone highlighting never trigger
 * a JS re-render while dragging.
 */
export function DragDropProvider({ children }: PropsWithChildren): ReactElement {
  const [liftedItem, setLiftedItem] = useState<LiftedItem | null>(null);
  const ghostX = useSharedValue(0);
  const ghostY = useSharedValue(0);
  const hoveredDropZoneId = useSharedValue<string | null>(null);
  const dropZoneRects = useSharedValue<Record<string, DropZoneRect>>({});
  const dropZoneRefs = useRef(new Map<string, RefObject<View | null>>());

  const registerDropZone = useCallback((id: string, ref: RefObject<View | null>) => {
    dropZoneRefs.current.set(id, ref);
  }, []);

  const unregisterDropZone = useCallback((id: string) => {
    dropZoneRefs.current.delete(id);
  }, []);

  const beginDrag = useCallback(
    (item: LiftedItem) => {
      setLiftedItem(item);
      const rects: Record<string, DropZoneRect> = {};
      const refs = Array.from(dropZoneRefs.current.entries());
      let remaining = refs.length;
      if (remaining === 0) {
        dropZoneRects.value = {};
        return;
      }
      refs.forEach(([id, ref]) => {
        ref.current?.measureInWindow((x, y, width, height) => {
          rects[id] = { x, y, width, height };
          remaining -= 1;
          if (remaining === 0) {
            dropZoneRects.value = rects;
          }
        });
      });
    },
    [dropZoneRects]
  );

  const endDrag = useCallback((): DropResult | null => {
    const item = liftedItem;
    const targetFolderId = hoveredDropZoneId.value;
    setLiftedItem(null);
    hoveredDropZoneId.value = null;
    dropZoneRects.value = {};
    if (
      !item ||
      !targetFolderId ||
      targetFolderId === item.id ||
      targetFolderId === item.originParentId
    ) {
      return null;
    }
    return { itemId: item.id, kind: item.kind, targetFolderId };
  }, [liftedItem, hoveredDropZoneId, dropZoneRects]);

  const value = useMemo<DragDropContextValue>(
    () => ({
      liftedItem,
      ghostX,
      ghostY,
      hoveredDropZoneId,
      dropZoneRects,
      registerDropZone,
      unregisterDropZone,
      beginDrag,
      endDrag,
    }),
    [
      liftedItem,
      ghostX,
      ghostY,
      hoveredDropZoneId,
      dropZoneRects,
      registerDropZone,
      unregisterDropZone,
      beginDrag,
      endDrag,
    ]
  );

  return <DragDropReactContext.Provider value={value}>{children}</DragDropReactContext.Provider>;
}

export function useDragDropContext(): DragDropContextValue {
  const context = useContext(DragDropReactContext);
  if (!context) {
    throw new Error('useDragDropContext must be used within a DragDropProvider');
  }
  return context;
}
