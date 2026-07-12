import { useMemo } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  useAnnotationDocumentStore,
  useSelectionStore,
} from '@/features/pdfWorkspace/state/AnnotationDocumentProvider';
import { computeObjectBoundingBox, unionBoundingBoxes } from '@/features/pdfWorkspace/utils/geometry';
import type { MarqueeRect } from '@/features/pdfWorkspace/hooks/useLassoInteraction';
import type { ShapeDragRect } from '@/features/pdfWorkspace/hooks/useShapePlacement';
import type { PageLayoutEntry } from '@/features/pdfWorkspace/utils/pageLayout';
import { useTheme } from '@/providers/ThemeProvider';
import { radius } from '@/theme/radius';
import type { AnnotationObject } from '@/types/annotation';

const EMPTY_OBJECTS: AnnotationObject[] = [];

interface SelectionOverlayProps {
  layoutPages: PageLayoutEntry[];
  pageSizes: Array<{ width: number; height: number }> | null;
  marqueeRect: MarqueeRect | null;
  /** Live preview while drag-to-sizing a new shape — visually the same
   *  "dashed rect" language as the lasso marquee, so both read as "you're
   *  actively defining a region" rather than needing a distinct visual. */
  shapeDragRect: ShapeDragRect | null;
}

/**
 * Renders inside the same transformed content view as the page stack, so it
 * inherits pan/zoom for free — content-space coordinates, no manual
 * transform math. Shows the live marquee/shape-drag rect while dragging, or
 * the current selection's bounding box once something is selected. Resize/
 * rotate handles aren't implemented this pass (see PageStack.tsx's note on
 * this scope decision) — this is a visual outline plus the actions panel,
 * not yet a transform gizmo.
 */
export function SelectionOverlay({
  layoutPages,
  pageSizes,
  marqueeRect,
  shapeDragRect,
}: SelectionOverlayProps): ReactElement | null {
  const { colors } = useTheme();
  const selectedPageIndex = useSelectionStore((state) => state.pageIndex);
  const selectedObjectIds = useSelectionStore((state) => state.objectIds);
  // Selecting only the raw per-page array (a stable reference from the store,
  // or the shared EMPTY_OBJECTS constant) — never a freshly `.filter()`'d
  // array — keeps this selector referentially stable across calls when
  // nothing actually changed. A selector that returns a new array literal
  // every render makes Zustand/useSyncExternalStore think the state changed
  // on every render, which schedules another render, forever ("Maximum
  // update depth exceeded"). The actual filtering happens in the memo below.
  const objects = useAnnotationDocumentStore((state) =>
    selectedPageIndex === null ? EMPTY_OBJECTS : (state.pagesById[selectedPageIndex]?.objects ?? EMPTY_OBJECTS)
  );
  const selectedObjects = useMemo(
    () => objects.filter((object) => selectedObjectIds.includes(object.id)),
    [objects, selectedObjectIds]
  );

  const activeRect = marqueeRect ?? shapeDragRect;
  if (activeRect) {
    return (
      <View
        pointerEvents="none"
        style={[
          styles.marquee,
          {
            borderColor: colors.primary,
            backgroundColor: colors.primaryMuted,
            left: activeRect.x,
            top: activeRect.y,
            width: activeRect.width,
            height: activeRect.height,
          },
        ]}
      />
    );
  }

  if (selectedPageIndex === null || selectedObjects.length === 0) return null;
  const page = layoutPages[selectedPageIndex];
  const nativeWidth = pageSizes?.[selectedPageIndex]?.width;
  if (!page || !nativeWidth) return null;
  const scaleFactor = page.width / nativeWidth;

  const box = unionBoundingBoxes(
    selectedObjects
      .map(computeObjectBoundingBox)
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
  );
  if (!box) return null;

  const margin = 6;
  const left = box.minX * scaleFactor - margin;
  const top = page.y + box.minY * scaleFactor - margin;
  const width = (box.maxX - box.minX) * scaleFactor + margin * 2;
  const height = (box.maxY - box.minY) * scaleFactor + margin * 2;

  return (
    <View
      pointerEvents="none"
      style={[
        styles.selectionBox,
        { borderColor: colors.primary, left, top, width, height, borderRadius: radius.sm },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  marquee: {
    position: 'absolute',
    borderWidth: 1,
    borderStyle: 'dashed',
    opacity: 0.9,
  },
  selectionBox: {
    position: 'absolute',
    borderWidth: 2,
  },
});
