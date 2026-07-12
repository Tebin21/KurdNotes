import { useRef, useState } from 'react';
import {
  useAnnotationDocumentStoreApi,
  useSelectionController,
  useUndoRedoController,
} from '@/features/pdfWorkspace/state/AnnotationDocumentProvider';
import {
  computeObjectBoundingBox,
  objectGeometryPatch,
  translateObjectPatch,
  unionBoundingBoxes,
} from '@/features/pdfWorkspace/utils/geometry';
import type { PageLayoutEntry } from '@/features/pdfWorkspace/utils/pageLayout';
import type { AnnotationObject } from '@/types/annotation';

export interface MarqueeRect {
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface DragSnapshot {
  pageIndex: number;
  startContentX: number;
  startContentY: number;
  objects: AnnotationObject[];
}

interface UseLassoInteractionParams {
  layoutPages: PageLayoutEntry[];
  pageSizes: Array<{ width: number; height: number }> | null;
}

export interface LassoInteraction {
  marqueeRect: MarqueeRect | null;
  onLassoBegin: (pageIndex: number, contentX: number, contentY: number) => void;
  onLassoUpdate: (contentX: number, contentY: number) => void;
  onLassoEnd: () => void;
}

/**
 * JS-thread mediated lasso interaction (marquee select, tap select, move) —
 * same reasoning as the eraser: none of this is latency-critical the way ink
 * rendering is, so it goes through the JS-side document/selection stores
 * directly rather than a UI-thread live layer. A live move drags via
 * patchObjects' direct-mutation path (immediate visual feedback, since
 * AnnotationCanvas re-renders from the same store) and commits exactly one
 * undo step at release via recordAppliedCommand — not one per dragged frame.
 *
 * All working state lives in refs, read fresh on every call, rather than
 * React state closed over by value — the gesture worklet that calls these
 * functions may be holding an older render's closure (its useMemo doesn't
 * depend on these callbacks), so anything read here must be ref-fresh, not
 * closure-fresh. `marqueeRect` state exists purely to trigger a re-render for
 * SelectionOverlay's live marquee visual; the logic itself never reads it.
 */
export function useLassoInteraction({ layoutPages, pageSizes }: UseLassoInteractionParams): LassoInteraction {
  const documentStore = useAnnotationDocumentStoreApi();
  const undoController = useUndoRedoController();
  const selectionController = useSelectionController();

  const [, forceRender] = useState(0);
  const marqueeRectRef = useRef<MarqueeRect | null>(null);
  const marqueeStartRef = useRef<{ pageIndex: number; x: number; y: number } | null>(null);
  const dragRef = useRef<DragSnapshot | null>(null);

  const setMarqueeRect = (rect: MarqueeRect | null) => {
    marqueeRectRef.current = rect;
    forceRender((value) => value + 1);
  };

  const scaleFactorForPage = (pageIndex: number): number | null => {
    const page = layoutPages[pageIndex];
    const nativeWidth = pageSizes?.[pageIndex]?.width;
    if (!page || !nativeWidth) return null;
    return page.width / nativeWidth;
  };

  const onLassoBegin = (pageIndex: number, contentX: number, contentY: number) => {
    const scaleFactor = scaleFactorForPage(pageIndex);
    if (!scaleFactor) return;
    const nativeX = contentX / scaleFactor;
    const nativeY = (contentY - (layoutPages[pageIndex]?.y ?? 0)) / scaleFactor;

    const selection = selectionController.getState();
    const objects = documentStore.getState().getPageObjects(pageIndex);

    // Already-selected object under the touch -> move the whole selection.
    if (selection.pageIndex === pageIndex && selection.objectIds.length > 0) {
      const selectedObjects = objects.filter((object) => selection.objectIds.includes(object.id));
      const box = unionBoundingBoxes(
        selectedObjects.map(computeObjectBoundingBox).filter((entry): entry is NonNullable<typeof entry> => entry !== null)
      );
      if (box && nativeX >= box.minX && nativeX <= box.maxX && nativeY >= box.minY && nativeY <= box.maxY) {
        dragRef.current = { pageIndex, startContentX: contentX, startContentY: contentY, objects: selectedObjects };
        return;
      }
    }

    // An unselected object under the touch -> select + move in one gesture.
    for (let i = objects.length - 1; i >= 0; i -= 1) {
      const object = objects[i];
      const box = computeObjectBoundingBox(object);
      if (box && nativeX >= box.minX && nativeX <= box.maxX && nativeY >= box.minY && nativeY <= box.maxY) {
        selectionController.getState().select(pageIndex, [object.id]);
        dragRef.current = { pageIndex, startContentX: contentX, startContentY: contentY, objects: [object] };
        return;
      }
    }

    // Empty space -> start a marquee, clearing any existing selection.
    selectionController.getState().clear();
    marqueeStartRef.current = { pageIndex, x: contentX, y: contentY };
    setMarqueeRect({ pageIndex, x: contentX, y: contentY, width: 0, height: 0 });
  };

  const onLassoUpdate = (contentX: number, contentY: number) => {
    if (dragRef.current) {
      const { pageIndex, startContentX, startContentY, objects } = dragRef.current;
      const scaleFactor = scaleFactorForPage(pageIndex);
      if (!scaleFactor) return;
      const dNativeX = (contentX - startContentX) / scaleFactor;
      const dNativeY = (contentY - startContentY) / scaleFactor;
      documentStore.getState().patchObjects(
        pageIndex,
        objects.map((object) => ({
          id: object.id,
          patch: translateObjectPatch(object, dNativeX, dNativeY),
        }))
      );
      return;
    }

    const start = marqueeStartRef.current;
    if (!start) return;
    setMarqueeRect({
      pageIndex: start.pageIndex,
      x: Math.min(start.x, contentX),
      y: Math.min(start.y, contentY),
      width: Math.abs(contentX - start.x),
      height: Math.abs(contentY - start.y),
    });
  };

  const onLassoEnd = () => {
    if (dragRef.current) {
      const { pageIndex, objects } = dragRef.current;
      const scaleFactor = scaleFactorForPage(pageIndex);
      dragRef.current = null;
      if (!scaleFactor) return;
      const current = documentStore.getState().getPageObjects(pageIndex);
      const after = objects
        .map((object) => current.find((candidate) => candidate.id === object.id))
        .filter((object): object is AnnotationObject => object !== undefined)
        .map((object) => ({ id: object.id, patch: objectGeometryPatch(object) }));
      const before = objects.map((object) => ({ id: object.id, patch: objectGeometryPatch(object) }));
      undoController.getState().recordAppliedCommand({ type: 'restyleObjects', pageIndex, before, after });
      return;
    }

    const start = marqueeStartRef.current;
    const rect = marqueeRectRef.current;
    marqueeStartRef.current = null;
    setMarqueeRect(null);
    if (!start || !rect || rect.width < 4 || rect.height < 4) return;

    const scaleFactor = scaleFactorForPage(rect.pageIndex);
    if (!scaleFactor) return;
    const page = layoutPages[rect.pageIndex];
    const nativeBox = {
      minX: rect.x / scaleFactor,
      minY: (rect.y - page.y) / scaleFactor,
      maxX: (rect.x + rect.width) / scaleFactor,
      maxY: (rect.y + rect.height - page.y) / scaleFactor,
    };
    const objects = documentStore.getState().getPageObjects(rect.pageIndex);
    const matchedIds = objects
      .filter((object) => {
        const box = computeObjectBoundingBox(object);
        if (!box) return false;
        return (
          box.minX <= nativeBox.maxX &&
          box.maxX >= nativeBox.minX &&
          box.minY <= nativeBox.maxY &&
          box.maxY >= nativeBox.minY
        );
      })
      .map((object) => object.id);

    if (matchedIds.length > 0) {
      selectionController.getState().select(rect.pageIndex, matchedIds);
    }
  };

  return { marqueeRect: marqueeRectRef.current, onLassoBegin, onLassoUpdate, onLassoEnd };
}
