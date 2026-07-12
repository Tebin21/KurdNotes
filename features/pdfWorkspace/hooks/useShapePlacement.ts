import { useRef, useState } from 'react';
import { useUndoRedoController } from '@/features/pdfWorkspace/state/AnnotationDocumentProvider';
import { useAnnotationStore } from '@/store/annotationStore';
import { generateId } from '@/utils/id';
import type { PageLayoutEntry } from '@/features/pdfWorkspace/utils/pageLayout';
import type { Frame, ShapeAnnotation } from '@/types/annotation';

const MIN_DRAG_SIZE = 8;

export interface ShapeDragRect {
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ShapePlacement {
  dragRect: ShapeDragRect | null;
  onShapeDragBegin: (pageIndex: number, contentX: number, contentY: number) => void;
  onShapeDragUpdate: (contentX: number, contentY: number) => void;
  onShapeDragEnd: () => void;
}

/**
 * Drag-to-size shape placement — JS-mediated, mirroring
 * useLassoInteraction's marquee pattern (same non-latency-critical
 * reasoning). Freehand-recognized shapes are committed through the normal
 * draw pipeline instead (onCommitStroke in PageStack.tsx), not this hook.
 */
export function useShapePlacement({
  layoutPages,
  pageSizes,
}: {
  layoutPages: PageLayoutEntry[];
  pageSizes: Array<{ width: number; height: number }> | null;
}): ShapePlacement {
  const undoController = useUndoRedoController();
  const shapeStyle = useAnnotationStore((state) => state.toolPreferences.shape);

  const [, forceRender] = useState(0);
  const dragRectRef = useRef<ShapeDragRect | null>(null);
  const dragStartRef = useRef<{ pageIndex: number; x: number; y: number } | null>(null);

  const setDragRect = (rect: ShapeDragRect | null) => {
    dragRectRef.current = rect;
    forceRender((value) => value + 1);
  };

  const scaleFactorForPage = (pageIndex: number): number | null => {
    const page = layoutPages[pageIndex];
    const nativeWidth = pageSizes?.[pageIndex]?.width;
    if (!page || !nativeWidth) return null;
    return page.width / nativeWidth;
  };

  const onShapeDragBegin = (pageIndex: number, contentX: number, contentY: number) => {
    dragStartRef.current = { pageIndex, x: contentX, y: contentY };
    setDragRect({ pageIndex, x: contentX, y: contentY, width: 0, height: 0 });
  };

  const onShapeDragUpdate = (contentX: number, contentY: number) => {
    const start = dragStartRef.current;
    if (!start) return;
    setDragRect({
      pageIndex: start.pageIndex,
      x: Math.min(start.x, contentX),
      y: Math.min(start.y, contentY),
      width: Math.abs(contentX - start.x),
      height: Math.abs(contentY - start.y),
    });
  };

  const onShapeDragEnd = () => {
    const rect = dragRectRef.current;
    dragStartRef.current = null;
    setDragRect(null);
    if (!rect || rect.width < MIN_DRAG_SIZE || rect.height < MIN_DRAG_SIZE) return;

    const scaleFactor = scaleFactorForPage(rect.pageIndex);
    if (!scaleFactor) return;
    const page = layoutPages[rect.pageIndex];
    const frame: Frame = {
      x: rect.x / scaleFactor,
      y: (rect.y - page.y) / scaleFactor,
      width: rect.width / scaleFactor,
      height: rect.height / scaleFactor,
      rotation: 0,
    };

    const now = Date.now();
    const shape: ShapeAnnotation = {
      kind: 'shape',
      id: generateId(),
      groupId: null,
      createdAt: now,
      updatedAt: now,
      shapeType: shapeStyle.shapeType,
      frame,
      strokeColor: shapeStyle.strokeColor,
      strokeWidth: shapeStyle.strokeWidth,
      fillColor: shapeStyle.fillColor,
      fillOpacity: shapeStyle.fillOpacity,
    };
    undoController.getState().commitCommand({ type: 'addObject', pageIndex: rect.pageIndex, object: shape });
  };

  return { dragRect: dragRectRef.current, onShapeDragBegin, onShapeDragUpdate, onShapeDragEnd };
}
