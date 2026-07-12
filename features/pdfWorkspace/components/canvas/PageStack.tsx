import { useEffect, useMemo } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useSharedValue } from 'react-native-reanimated';
import { PageSlot } from '@/features/pdfWorkspace/components/canvas/PageSlot';
import { SelectionOverlay } from '@/features/pdfWorkspace/components/canvas/SelectionOverlay';
import { TextBoxEditorOverlay } from '@/features/pdfWorkspace/components/canvas/TextBoxEditorOverlay';
import { usePageLayout } from '@/features/pdfWorkspace/hooks/usePageLayout';
import { useContentTransform } from '@/features/pdfWorkspace/hooks/useContentTransform';
import { useVisiblePageRange } from '@/features/pdfWorkspace/hooks/useVisiblePageRange';
import { usePdfWorkspaceGestures } from '@/features/pdfWorkspace/hooks/usePdfWorkspaceGestures';
import { useLassoInteraction } from '@/features/pdfWorkspace/hooks/useLassoInteraction';
import { useTextEditing } from '@/features/pdfWorkspace/hooks/useTextEditing';
import { useShapePlacement } from '@/features/pdfWorkspace/hooks/useShapePlacement';
import { useImagePlacement } from '@/features/pdfWorkspace/hooks/useImagePlacement';
import {
  useAnnotationDocumentStoreApi,
  useUndoRedoController,
} from '@/features/pdfWorkspace/state/AnnotationDocumentProvider';
import { computeActiveToolBehavior } from '@/features/pdfWorkspace/utils/activeToolBehavior';
import { hitTestObjectsAtPoint, splitStrokePointsAtPoint } from '@/features/pdfWorkspace/utils/hitTesting';
import { recognizeFreehandShape } from '@/features/pdfWorkspace/utils/shapeRecognition';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useAnnotationStore } from '@/store/annotationStore';
import type { PdfPageRasterizer } from '@/services/pdfWorkspace/pdfPageRasterizer';
import type { ShapeAnnotation, StrokeAnnotation } from '@/types/annotation';
import { generateId } from '@/utils/id';
import { DASHBOARD_MAX_CONTENT_WIDTH } from '@/constants/layout';

interface PageStackProps {
  fileId: string;
  pdfUri: string;
  pageSizes: Array<{ width: number; height: number }> | null;
  rasterizer: PdfPageRasterizer;
}

const DEFAULT_LIVE_STROKE_STYLE = {
  color: '#000000',
  width: 0,
  opacity: 1,
  blendMode: 'srcOver' as const,
};

/**
 * Owns the transformed content column and decides, via useVisiblePageRange,
 * which page indices actually mount a PageSlot (± overscan) — this is what
 * keeps a 1000+ page document from mounting 1000 Image components at once.
 * Deliberately not a FlatList: gesture-handler/Reanimated-owned pinch-zoom
 * doesn't compose with FlatList's own JS-thread scroll model. Also owns the
 * final gesture composition (pinch + tool-aware one-finger + double-tap) and
 * the bridge from a committed stroke or erase hit back into the scoped
 * document store, mediated through the undo controller so every mutation is
 * automatically undoable.
 */
export function PageStack({ fileId, pdfUri, pageSizes, rasterizer }: PageStackProps): ReactElement {
  const tokens = useResponsiveTokens();
  const { width: windowWidth } = useWindowDimensions();
  const gutter = tokens.spacing('md');
  const contentWidth = Math.min(windowWidth - gutter * 2, DASHBOARD_MAX_CONTENT_WIDTH);

  const layout = usePageLayout(pageSizes, contentWidth);
  const transform = useContentTransform(layout.contentWidth, layout.totalHeight, windowWidth);
  const visibleRange = useVisiblePageRange(
    layout.pages,
    transform.translateY,
    transform.scale,
    transform.viewportHeight
  );

  const documentStore = useAnnotationDocumentStoreApi();
  const undoController = useUndoRedoController();
  const activeTool = useAnnotationStore((state) => state.toolPreferences.activeTool);
  const toolPreferences = useAnnotationStore((state) => state.toolPreferences);
  const activeToolBehavior = useMemo(
    () => computeActiveToolBehavior(activeTool, toolPreferences),
    [activeTool, toolPreferences]
  );

  const pagesSV = useSharedValue(layout.pages);
  const pageNativeWidthsSV = useSharedValue((pageSizes ?? []).map((size) => size.width));
  const activeToolBehaviorSV = useSharedValue(activeToolBehavior);

  useEffect(() => {
    pagesSV.value = layout.pages;
  }, [layout.pages, pagesSV]);
  useEffect(() => {
    pageNativeWidthsSV.value = (pageSizes ?? []).map((size) => size.width);
  }, [pageSizes, pageNativeWidthsSV]);
  useEffect(() => {
    activeToolBehaviorSV.value = activeToolBehavior;
  }, [activeToolBehavior, activeToolBehaviorSV]);

  const onCommitStroke = useMemo(
    () =>
      (pageIndex: number, input: {
        tool: StrokeAnnotation['tool'];
        points: StrokeAnnotation['points'];
        color: string;
        width: number;
        opacity: number;
        stabilization: number;
        blendMode: StrokeAnnotation['blendMode'];
      }) => {
        const now = Date.now();

        // Freehand shape recognition rides the same draw pipeline as pen
        // strokes (see activeToolBehavior.ts) — only at commit time do we
        // decide whether this particular stroke becomes a clean vector shape
        // instead of ink, so drawing feels identical either way.
        if (activeTool === 'shape' && toolPreferences.shape.freehandRecognition) {
          const recognized = recognizeFreehandShape(input.points);
          if (recognized) {
            const shape: ShapeAnnotation = {
              kind: 'shape',
              id: generateId(),
              groupId: null,
              createdAt: now,
              updatedAt: now,
              shapeType: recognized.shapeType,
              frame: recognized.frame,
              strokeColor: input.color,
              strokeWidth: input.width,
              fillColor: toolPreferences.shape.fillColor,
              fillOpacity: toolPreferences.shape.fillOpacity,
              recognizedFrom: input.points,
            };
            undoController.getState().commitCommand({ type: 'addObject', pageIndex, object: shape });
            return;
          }
        }

        const stroke: StrokeAnnotation = {
          kind: 'stroke',
          id: generateId(),
          groupId: null,
          createdAt: now,
          updatedAt: now,
          ...input,
        };
        undoController.getState().commitCommand({ type: 'addObject', pageIndex, object: stroke });
      },
    [undoController, activeTool, toolPreferences.shape]
  );

  const onEraseAtPoint = useMemo(
    () =>
      (pageIndex: number, nativeX: number, nativeY: number) => {
        const page = layout.pages[pageIndex];
        const nativeWidth = pageSizes?.[pageIndex]?.width;
        if (!page || !nativeWidth) return;
        const scaleFactor = page.width / nativeWidth;
        const eraserRadius = toolPreferences.eraser.size / scaleFactor / 2;
        const objects = documentStore.getState().getPageObjects(pageIndex);

        if (toolPreferences.eraser.mode === 'partial') {
          for (const object of objects) {
            if (object.kind !== 'stroke') continue;
            const runs = splitStrokePointsAtPoint(object, nativeX, nativeY, eraserRadius);
            const totalPoints = runs.reduce((sum, run) => sum + run.length, 0);
            if (runs.length === 1 && totalPoints === object.points.length) continue; // untouched
            const now = Date.now();
            const pieces: StrokeAnnotation[] = runs.map((points) => ({
              ...object,
              id: generateId(),
              points,
              createdAt: now,
              updatedAt: now,
            }));
            undoController.getState().commitCommand({
              type: 'splitStroke',
              pageIndex,
              before: object,
              after: pieces,
            });
          }
          return;
        }

        const hits = hitTestObjectsAtPoint(
          objects,
          nativeX,
          nativeY,
          eraserRadius,
          toolPreferences.eraser.mode === 'stroke'
        );
        if (hits.length > 0) {
          undoController.getState().commitCommand({ type: 'removeObjects', pageIndex, objects: hits });
        }
      },
    [documentStore, undoController, layout.pages, pageSizes, toolPreferences.eraser]
  );

  const lasso = useLassoInteraction({ layoutPages: layout.pages, pageSizes });
  const textEditing = useTextEditing({ layoutPages: layout.pages, pageSizes });
  const shapePlacement = useShapePlacement({ layoutPages: layout.pages, pageSizes });
  const imagePlacement = useImagePlacement({ fileId, layoutPages: layout.pages, pageSizes });

  const gestures = usePdfWorkspaceGestures({
    scale: transform.scale,
    translateX: transform.translateX,
    translateY: transform.translateY,
    pagesSV,
    pageNativeWidthsSV,
    activeToolBehaviorSV,
    snapToBounds: transform.snapToBounds,
    onCommitStroke,
    onEraseAtPoint,
    onLassoBegin: lasso.onLassoBegin,
    onLassoUpdate: lasso.onLassoUpdate,
    onLassoEnd: lasso.onLassoEnd,
    onTextTap: textEditing.onTextTap,
    onImageTap: imagePlacement.onImageTap,
    onShapeDragBegin: shapePlacement.onShapeDragBegin,
    onShapeDragUpdate: shapePlacement.onShapeDragUpdate,
    onShapeDragEnd: shapePlacement.onShapeDragEnd,
  });

  const composedGesture = useMemo(
    () =>
      Gesture.Race(
        Gesture.Simultaneous(transform.pinchGesture, gestures.oneFingerGesture),
        transform.doubleTapGesture
      ),
    [transform.pinchGesture, transform.doubleTapGesture, gestures.oneFingerGesture]
  );

  const visiblePages = useMemo(() => {
    if (visibleRange.lastIndex < visibleRange.firstIndex) return [];
    return layout.pages.slice(visibleRange.firstIndex, visibleRange.lastIndex + 1);
  }, [layout.pages, visibleRange]);

  const liveStrokeStyle = useMemo(
    () =>
      activeToolBehavior.mode === 'draw'
        ? {
            color: activeToolBehavior.color,
            width: activeToolBehavior.width,
            opacity: activeToolBehavior.opacity,
            blendMode: activeToolBehavior.blendMode,
          }
        : DEFAULT_LIVE_STROKE_STYLE,
    [activeToolBehavior]
  );

  return (
    <View style={styles.container} onLayout={transform.onContainerLayout}>
      <GestureDetector gesture={composedGesture}>
        <Animated.View
          style={[
            styles.content,
            transform.animatedStyle,
            { width: layout.contentWidth, height: layout.totalHeight },
          ]}
        >
          {visiblePages.map((page) => (
            <PageSlot
              key={page.pageIndex}
              fileId={fileId}
              pdfUri={pdfUri}
              layout={page}
              nativeWidth={pageSizes?.[page.pageIndex]?.width ?? page.width}
              rasterizer={rasterizer}
              liveStrokePageIndex={gestures.liveStrokePageIndex}
              liveStrokePoints={gestures.liveStrokePoints}
              liveStrokeStyle={liveStrokeStyle}
              editingTextObjectId={
                textEditing.editingTextBox?.pageIndex === page.pageIndex
                  ? textEditing.editingTextBox.objectId
                  : null
              }
            />
          ))}
          <SelectionOverlay
            layoutPages={layout.pages}
            pageSizes={pageSizes}
            marqueeRect={lasso.marqueeRect}
            shapeDragRect={shapePlacement.dragRect}
          />
          {textEditing.editingTextBox ? (
            <TextBoxEditorOverlay
              editingTextBox={textEditing.editingTextBox}
              layoutPages={layout.pages}
              pageSizes={pageSizes}
              onCommit={textEditing.commitText}
            />
          ) : null}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  content: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
