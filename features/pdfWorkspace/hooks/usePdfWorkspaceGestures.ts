import { useMemo } from 'react';
import { Gesture, type GestureType } from 'react-native-gesture-handler';
import { runOnJS, useSharedValue, type SharedValue } from 'react-native-reanimated';
import {
  contentToPageNative,
  findPageAtContentY,
  screenToContent,
} from '@/features/pdfWorkspace/utils/coordinateSpace';
import { smoothPoint, estimatePressureFromVelocity } from '@/features/pdfWorkspace/utils/strokeGeometry';
import type { ActiveToolBehavior } from '@/features/pdfWorkspace/utils/activeToolBehavior';
import type { PageLayoutEntry } from '@/features/pdfWorkspace/utils/pageLayout';
import type { StrokeAnnotation, StrokePoint } from '@/types/annotation';

export interface CommittedStrokeInput {
  tool: StrokeAnnotation['tool'];
  points: StrokePoint[];
  color: string;
  width: number;
  opacity: number;
  stabilization: number;
  blendMode: StrokeAnnotation['blendMode'];
}

/** Minimum content-space movement between erase/lasso hit-tests — neither
 *  needs sub-pixel precision on exactly when something happens, and this
 *  keeps the JS bridge from being hammered on every native touch event. */
const ERASE_THROTTLE_DISTANCE = 4;
const LASSO_THROTTLE_DISTANCE = 3;
/** Movement below this, over the whole gesture, still counts as a tap for
 *  the text tool (placing/opening a text box) rather than a pan. */
const TEXT_TAP_MAX_DISTANCE = 8;

interface UsePdfWorkspaceGesturesParams {
  scale: SharedValue<number>;
  translateX: SharedValue<number>;
  translateY: SharedValue<number>;
  pagesSV: SharedValue<PageLayoutEntry[]>;
  pageNativeWidthsSV: SharedValue<number[]>;
  activeToolBehaviorSV: SharedValue<ActiveToolBehavior>;
  snapToBounds: () => void;
  onCommitStroke: (pageIndex: number, input: CommittedStrokeInput) => void;
  /** JS-thread hit-test + delete/split at a point in that page's native
   *  space — erasing isn't latency-critical the way ink rendering is, so it
   *  runs through the JS-side document store directly rather than a
   *  UI-thread live layer. */
  onEraseAtPoint: (pageIndex: number, nativeX: number, nativeY: number) => void;
  /** Same JS-throttled reasoning as erase — marquee-select, tap-select, and
   *  move are all mediated through the JS-side selection/document stores,
   *  which is where hit-testing against committed objects naturally lives. */
  onLassoBegin: (pageIndex: number, contentX: number, contentY: number) => void;
  onLassoUpdate: (contentX: number, contentY: number) => void;
  onLassoEnd: () => void;
  /** A tap (not a drag) with the text tool active — placing a new text box
   *  or opening an existing one is a JS-side concern (hit-testing committed
   *  objects), same reasoning as lasso/erase. */
  onTextTap: (pageIndex: number, contentX: number, contentY: number) => void;
  /** A tap with the image tool active — launches the picker and places the
   *  result at the tapped point; JS-side for the same reason as text. */
  onImageTap: (pageIndex: number, contentX: number, contentY: number) => void;
  /** Drag-to-size shape placement (non-freehand shape tool) — mirrors the
   *  lasso marquee's begin/update/end shape, JS-mediated for the same reason. */
  onShapeDragBegin: (pageIndex: number, contentX: number, contentY: number) => void;
  onShapeDragUpdate: (contentX: number, contentY: number) => void;
  onShapeDragEnd: () => void;
}

export interface PdfWorkspaceGestures {
  /** The tool-aware one-finger gesture — draws, erases, lasso-selects, or
   *  pans, decided fresh at the start of every touch from the current tool. */
  oneFingerGesture: GestureType;
  liveStrokePageIndex: SharedValue<number | null>;
  liveStrokePoints: SharedValue<StrokePoint[]>;
}

/**
 * Owns the one-finger gesture's identities: draw a stroke, erase
 * (object/stroke/partial hit-testing — pixel-mode erasing reuses the draw
 * path directly, see activeToolBehavior.ts), lasso-select/move, place/open a
 * text box (tap-only — a real drag with the text tool active still does
 * nothing, rather than surprising the user by panning), drag-to-size a shape,
 * tap to place an image, or pan the viewport. Extends useDraggableItem.ts's
 * established convention (SharedValue-per-frame data, runOnJS-to-commit)
 * rather than a new pattern.
 */
export function usePdfWorkspaceGestures({
  scale,
  translateX,
  translateY,
  pagesSV,
  pageNativeWidthsSV,
  activeToolBehaviorSV,
  snapToBounds,
  onCommitStroke,
  onEraseAtPoint,
  onLassoBegin,
  onLassoUpdate,
  onLassoEnd,
  onTextTap,
  onImageTap,
  onShapeDragBegin,
  onShapeDragUpdate,
  onShapeDragEnd,
}: UsePdfWorkspaceGesturesParams): PdfWorkspaceGestures {
  const panStartX = useSharedValue(0);
  const panStartY = useSharedValue(0);
  const isDrawingSV = useSharedValue(false);
  const isErasingSV = useSharedValue(false);
  const erasingPageIndexSV = useSharedValue<number | null>(null);
  const lastEraseContentPointSV = useSharedValue<{ x: number; y: number } | null>(null);
  const isLassoingSV = useSharedValue(false);
  const lastLassoContentPointSV = useSharedValue<{ x: number; y: number } | null>(null);
  const isTextTappingSV = useSharedValue(false);
  const textTapStartSV = useSharedValue<{ pageIndex: number; x: number; y: number } | null>(null);
  const isImageTappingSV = useSharedValue(false);
  const imageTapStartSV = useSharedValue<{ pageIndex: number; x: number; y: number } | null>(null);
  const isShapeDraggingSV = useSharedValue(false);
  const lastShapeDragContentPointSV = useSharedValue<{ x: number; y: number } | null>(null);
  const strokeStartTimeSV = useSharedValue(0);
  const liveStrokePageIndex = useSharedValue<number | null>(null);
  const liveStrokePoints = useSharedValue<StrokePoint[]>([]);

  const commitStroke = (pageIndex: number, input: CommittedStrokeInput) => {
    onCommitStroke(pageIndex, input);
  };
  const eraseAtPoint = (pageIndex: number, nativeX: number, nativeY: number) => {
    onEraseAtPoint(pageIndex, nativeX, nativeY);
  };
  const lassoBegin = (pageIndex: number, contentX: number, contentY: number) => {
    onLassoBegin(pageIndex, contentX, contentY);
  };
  const lassoUpdate = (contentX: number, contentY: number) => {
    onLassoUpdate(contentX, contentY);
  };
  const lassoEnd = () => {
    onLassoEnd();
  };
  const textTap = (pageIndex: number, contentX: number, contentY: number) => {
    onTextTap(pageIndex, contentX, contentY);
  };
  const imageTap = (pageIndex: number, contentX: number, contentY: number) => {
    onImageTap(pageIndex, contentX, contentY);
  };
  const shapeDragBegin = (pageIndex: number, contentX: number, contentY: number) => {
    onShapeDragBegin(pageIndex, contentX, contentY);
  };
  const shapeDragUpdate = (contentX: number, contentY: number) => {
    onShapeDragUpdate(contentX, contentY);
  };
  const shapeDragEnd = () => {
    onShapeDragEnd();
  };

  const oneFingerGesture = useMemo(
    () =>
      Gesture.Pan()
        .minPointers(1)
        .maxPointers(1)
        .onBegin((e) => {
          const behavior = activeToolBehaviorSV.value;
          const content = screenToContent(e.x, e.y, translateX.value, translateY.value, scale.value);

          if (behavior.mode === 'lasso') {
            const page = findPageAtContentY(pagesSV.value, content.y);
            if (!page) {
              isDrawingSV.value = false;
              isErasingSV.value = false;
              isLassoingSV.value = false;
              panStartX.value = translateX.value;
              panStartY.value = translateY.value;
              return;
            }
            isLassoingSV.value = true;
            lastLassoContentPointSV.value = content;
            runOnJS(lassoBegin)(page.pageIndex, content.x, content.y);
            return;
          }

          if (behavior.mode === 'text') {
            const page = findPageAtContentY(pagesSV.value, content.y);
            if (!page) {
              isTextTappingSV.value = false;
              panStartX.value = translateX.value;
              panStartY.value = translateY.value;
              return;
            }
            isTextTappingSV.value = true;
            textTapStartSV.value = { pageIndex: page.pageIndex, x: content.x, y: content.y };
            return;
          }

          if (behavior.mode === 'imagePlace') {
            const page = findPageAtContentY(pagesSV.value, content.y);
            if (!page) {
              isImageTappingSV.value = false;
              panStartX.value = translateX.value;
              panStartY.value = translateY.value;
              return;
            }
            isImageTappingSV.value = true;
            imageTapStartSV.value = { pageIndex: page.pageIndex, x: content.x, y: content.y };
            return;
          }

          if (behavior.mode === 'shapeDrag') {
            const page = findPageAtContentY(pagesSV.value, content.y);
            if (!page) {
              isShapeDraggingSV.value = false;
              panStartX.value = translateX.value;
              panStartY.value = translateY.value;
              return;
            }
            isShapeDraggingSV.value = true;
            lastShapeDragContentPointSV.value = content;
            runOnJS(shapeDragBegin)(page.pageIndex, content.x, content.y);
            return;
          }

          if (behavior.mode === 'erase') {
            const page = findPageAtContentY(pagesSV.value, content.y);
            if (!page) {
              isDrawingSV.value = false;
              isErasingSV.value = false;
              panStartX.value = translateX.value;
              panStartY.value = translateY.value;
              return;
            }
            isErasingSV.value = true;
            erasingPageIndexSV.value = page.pageIndex;
            lastEraseContentPointSV.value = content;
            const nativeWidth = pageNativeWidthsSV.value[page.pageIndex];
            if (nativeWidth) {
              const native = contentToPageNative(content.x, content.y, page, nativeWidth);
              runOnJS(eraseAtPoint)(page.pageIndex, native.x, native.y);
            }
            return;
          }

          const page = behavior.mode === 'draw' ? findPageAtContentY(pagesSV.value, content.y) : null;
          if (!page) {
            isDrawingSV.value = false;
            isErasingSV.value = false;
            isLassoingSV.value = false;
            panStartX.value = translateX.value;
            panStartY.value = translateY.value;
            return;
          }

          isDrawingSV.value = true;
          isErasingSV.value = false;
          strokeStartTimeSV.value = Date.now();
          liveStrokePageIndex.value = page.pageIndex;
          liveStrokePoints.value = [
            { x: content.x, y: content.y - page.y, pressure: 0.6, t: 0 },
          ];
        })
        .onUpdate((e) => {
          if (isTextTappingSV.value || isImageTappingSV.value) {
            // Deliberately inert while we wait to see if this resolves as a
            // tap (onEnd) — a text/image-tool drag doesn't pan the viewport.
            return;
          }

          if (isLassoingSV.value) {
            const content = screenToContent(e.x, e.y, translateX.value, translateY.value, scale.value);
            const last = lastLassoContentPointSV.value;
            const moved = last ? Math.hypot(content.x - last.x, content.y - last.y) : Infinity;
            if (moved < LASSO_THROTTLE_DISTANCE) return;
            lastLassoContentPointSV.value = content;
            runOnJS(lassoUpdate)(content.x, content.y);
            return;
          }

          if (isShapeDraggingSV.value) {
            const content = screenToContent(e.x, e.y, translateX.value, translateY.value, scale.value);
            const last = lastShapeDragContentPointSV.value;
            const moved = last ? Math.hypot(content.x - last.x, content.y - last.y) : Infinity;
            if (moved < LASSO_THROTTLE_DISTANCE) return;
            lastShapeDragContentPointSV.value = content;
            runOnJS(shapeDragUpdate)(content.x, content.y);
            return;
          }

          if (isErasingSV.value) {
            const pageIndex = erasingPageIndexSV.value;
            if (pageIndex === null) return;
            const page = pagesSV.value[pageIndex];
            if (!page) return;
            const content = screenToContent(e.x, e.y, translateX.value, translateY.value, scale.value);
            const last = lastEraseContentPointSV.value;
            const moved = last ? Math.hypot(content.x - last.x, content.y - last.y) : Infinity;
            if (moved < ERASE_THROTTLE_DISTANCE) return;
            lastEraseContentPointSV.value = content;
            const nativeWidth = pageNativeWidthsSV.value[pageIndex];
            if (!nativeWidth) return;
            const native = contentToPageNative(content.x, content.y, page, nativeWidth);
            runOnJS(eraseAtPoint)(pageIndex, native.x, native.y);
            return;
          }

          if (!isDrawingSV.value) {
            translateX.value = panStartX.value + e.translationX;
            translateY.value = panStartY.value + e.translationY;
            return;
          }

          const pageIndex = liveStrokePageIndex.value;
          if (pageIndex === null) return;
          const page = pagesSV.value[pageIndex];
          if (!page) return;

          const content = screenToContent(e.x, e.y, translateX.value, translateY.value, scale.value);
          const rawPoint = { x: content.x, y: content.y - page.y };
          const points = liveStrokePoints.value;
          const lastPoint = points.length > 0 ? points[points.length - 1] : null;
          const behavior = activeToolBehaviorSV.value;
          const stabilization = behavior.mode === 'draw' ? behavior.stabilization : 0;
          const smoothed = smoothPoint(lastPoint, rawPoint, stabilization);

          const dt = Date.now() - strokeStartTimeSV.value;
          const dx = lastPoint ? smoothed.x - lastPoint.x : 0;
          const dy = lastPoint ? smoothed.y - lastPoint.y : 0;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const sinceLastPoint = lastPoint ? dt - lastPoint.t : dt;
          const pressure = e.stylusData?.pressure ?? estimatePressureFromVelocity(distance, sinceLastPoint);

          liveStrokePoints.value = [...points, { x: smoothed.x, y: smoothed.y, pressure, t: dt }];
        })
        .onEnd((e) => {
          if (isTextTappingSV.value) {
            isTextTappingSV.value = false;
            const start = textTapStartSV.value;
            textTapStartSV.value = null;
            const moved = Math.hypot(e.translationX, e.translationY);
            if (start && moved < TEXT_TAP_MAX_DISTANCE) {
              runOnJS(textTap)(start.pageIndex, start.x, start.y);
            }
            return;
          }

          if (isImageTappingSV.value) {
            isImageTappingSV.value = false;
            const start = imageTapStartSV.value;
            imageTapStartSV.value = null;
            const moved = Math.hypot(e.translationX, e.translationY);
            if (start && moved < TEXT_TAP_MAX_DISTANCE) {
              runOnJS(imageTap)(start.pageIndex, start.x, start.y);
            }
            return;
          }

          if (isLassoingSV.value) {
            isLassoingSV.value = false;
            lastLassoContentPointSV.value = null;
            runOnJS(lassoEnd)();
            return;
          }

          if (isShapeDraggingSV.value) {
            isShapeDraggingSV.value = false;
            lastShapeDragContentPointSV.value = null;
            runOnJS(shapeDragEnd)();
            return;
          }

          if (isErasingSV.value) {
            isErasingSV.value = false;
            erasingPageIndexSV.value = null;
            lastEraseContentPointSV.value = null;
            return;
          }

          if (!isDrawingSV.value) {
            snapToBounds();
            return;
          }

          const pageIndex = liveStrokePageIndex.value;
          const points = liveStrokePoints.value;
          isDrawingSV.value = false;
          liveStrokePageIndex.value = null;
          liveStrokePoints.value = [];

          if (pageIndex === null || points.length < 2) return;
          const page = pagesSV.value[pageIndex];
          const nativeWidth = pageNativeWidthsSV.value[pageIndex];
          if (!page || !nativeWidth) return;

          const scaleFactor = page.width / nativeWidth;
          const nativePoints: StrokePoint[] = points.map((point) => ({
            x: point.x / scaleFactor,
            y: point.y / scaleFactor,
            pressure: point.pressure,
            t: point.t,
          }));

          const behavior = activeToolBehaviorSV.value;
          if (behavior.mode !== 'draw') return;
          runOnJS(commitStroke)(pageIndex, {
            tool: behavior.drawTool,
            points: nativePoints,
            color: behavior.color,
            width: behavior.width,
            opacity: behavior.opacity,
            stabilization: behavior.stabilization,
            blendMode: behavior.blendMode,
          });
        }),
    [
      scale,
      translateX,
      translateY,
      pagesSV,
      pageNativeWidthsSV,
      activeToolBehaviorSV,
      panStartX,
      panStartY,
      isDrawingSV,
      isErasingSV,
      erasingPageIndexSV,
      lastEraseContentPointSV,
      isLassoingSV,
      lastLassoContentPointSV,
      isTextTappingSV,
      textTapStartSV,
      isImageTappingSV,
      imageTapStartSV,
      isShapeDraggingSV,
      lastShapeDragContentPointSV,
      strokeStartTimeSV,
      liveStrokePageIndex,
      liveStrokePoints,
      snapToBounds,
    ]
  );

  return { oneFingerGesture, liveStrokePageIndex, liveStrokePoints };
}
