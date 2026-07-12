import type { ReactElement } from 'react';
import { Canvas } from '@shopify/react-native-skia';
import { StyleSheet } from 'react-native';
import { useAnnotationDocumentStore } from '@/features/pdfWorkspace/state/AnnotationDocumentProvider';
import { renderAnnotationObject } from '@/features/pdfWorkspace/utils/objectRenderers';
import type { AnnotationObject } from '@/types/annotation';

const EMPTY_OBJECTS: AnnotationObject[] = [];

interface AnnotationCanvasProps {
  pageIndex: number;
  /** layout.width / this page's native PDF point-width — converts stored
   *  native-space geometry to the page's current on-screen layout frame. */
  scaleFactor: number;
}

/**
 * Renders committed objects for one page via the renderer registry
 * (objectRenderers.tsx) — re-renders only when this page's own object array
 * changes, never on pan/zoom (that's a pure transform on the parent
 * Animated.View, see useContentTransform.ts) and never when a DIFFERENT
 * page's objects change (the store selector is scoped to this pageIndex).
 */
export function AnnotationCanvas({ pageIndex, scaleFactor }: AnnotationCanvasProps): ReactElement {
  const objects = useAnnotationDocumentStore(
    (state) => state.pagesById[pageIndex]?.objects ?? EMPTY_OBJECTS
  );

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      {objects.map((object, index) => renderAnnotationObject(object, scaleFactor, `${object.id}-${index}`))}
    </Canvas>
  );
}
