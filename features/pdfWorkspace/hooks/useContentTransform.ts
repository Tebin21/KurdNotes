import { useEffect, useMemo } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { Gesture, type GestureType } from 'react-native-gesture-handler';
import {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { selectSpring } from '@/animations/springConfig';

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 6;
const DOUBLE_TAP_ZOOM = 2.5;

export interface ContentTransform {
  scale: SharedValue<number>;
  translateX: SharedValue<number>;
  translateY: SharedValue<number>;
  /** Measured container size — exposed so useVisiblePageRange can derive the
   *  viewport window without re-measuring independently. */
  viewportHeight: SharedValue<number>;
  /** Pinch-to-zoom (2 fingers) — naturally absorbs any 2-finger drag too, via
   *  its own focal-point tracking. Composed by usePdfWorkspaceGestures
   *  alongside a tool-aware one-finger gesture it owns itself. */
  pinchGesture: GestureType;
  doubleTapGesture: GestureType;
  /** Re-clamps translateX/Y into valid scroll bounds, springing back if the
   *  one-finger gesture (owned elsewhere once drawing exists) panned past an
   *  edge. Exposed so that gesture can call it on release, same as pinch does. */
  snapToBounds: () => void;
  animatedStyle: ReturnType<typeof useAnimatedStyle>;
  onContainerLayout: (event: LayoutChangeEvent) => void;
}

function clampWorklet(value: number, min: number, max: number): number {
  'worklet';
  return Math.min(max, Math.max(min, value));
}

/**
 * Owns the live pan/zoom transform state (scale/translateX/translateY) and the
 * gestures that are ALWAYS navigation, regardless of active tool: pinch-zoom
 * and double-tap-to-zoom. The one-finger gesture is tool-aware (draw vs. pan)
 * and lives in usePdfWorkspaceGestures instead, since "is this finger drawing
 * or scrolling" isn't a transform concern — but it reads/writes the same
 * translateX/translateY/scale shared values this hook returns, and calls
 * snapToBounds() on release exactly like pinch does here.
 */
export function useContentTransform(
  contentWidth: number,
  totalHeight: number,
  /** From useWindowDimensions(), available synchronously on first render — lets
   *  the very first frame render already-centered instead of flashing flush-left
   *  until the container's native onLayout measurement round-trips back. */
  initialViewportWidth: number
): ContentTransform {
  const scale = useSharedValue(1);
  const translateX = useSharedValue((initialViewportWidth - contentWidth) / 2);
  const translateY = useSharedValue(0);

  const contentWidthSV = useSharedValue(contentWidth);
  const totalHeightSV = useSharedValue(totalHeight);
  const viewportWidth = useSharedValue(initialViewportWidth);
  const viewportHeight = useSharedValue(0);

  useEffect(() => {
    contentWidthSV.value = contentWidth;
    totalHeightSV.value = totalHeight;
  }, [contentWidth, totalHeight, contentWidthSV, totalHeightSV]);

  const pinchStartScale = useSharedValue(1);
  const pinchStartX = useSharedValue(0);
  const pinchStartY = useSharedValue(0);
  const pinchStartFocalX = useSharedValue(0);
  const pinchStartFocalY = useSharedValue(0);

  const snapToBounds = useMemo(() => {
    return () => {
      'worklet';
      const contentW = contentWidthSV.value * scale.value;
      const contentH = totalHeightSV.value * scale.value;
      const vw = viewportWidth.value;
      const vh = viewportHeight.value;

      const targetX =
        contentW <= vw
          ? (vw - contentW) / 2
          : clampWorklet(translateX.value, vw - contentW, 0);
      const targetY = contentH <= vh ? 0 : clampWorklet(translateY.value, vh - contentH, 0);

      if (targetX !== translateX.value) {
        translateX.value = withSpring(targetX, selectSpring);
      }
      if (targetY !== translateY.value) {
        translateY.value = withSpring(targetY, selectSpring);
      }
    };
  }, [contentWidthSV, totalHeightSV, viewportWidth, viewportHeight, translateX, translateY, scale]);

  const pinchGesture = useMemo(
    () =>
      Gesture.Pinch()
        .onStart((e) => {
          pinchStartScale.value = scale.value;
          pinchStartX.value = translateX.value;
          pinchStartY.value = translateY.value;
          pinchStartFocalX.value = e.focalX;
          pinchStartFocalY.value = e.focalY;
        })
        .onUpdate((e) => {
          const nextScale = clampWorklet(pinchStartScale.value * e.scale, MIN_ZOOM, MAX_ZOOM);
          // Content-space point under the focal point at gesture start...
          const contentX = (pinchStartFocalX.value - pinchStartX.value) / pinchStartScale.value;
          const contentY = (pinchStartFocalY.value - pinchStartY.value) / pinchStartScale.value;
          // ...solved so the CURRENT focal point maps back to that same content point,
          // which is what makes the pinch feel anchored under the fingers rather than
          // zooming around a fixed origin. Also naturally absorbs any 2-finger drag,
          // since the focal point itself moves as both fingers translate together.
          translateX.value = e.focalX - contentX * nextScale;
          translateY.value = e.focalY - contentY * nextScale;
          scale.value = nextScale;
        })
        .onEnd(() => {
          snapToBounds();
        }),
    [
      pinchStartScale,
      pinchStartX,
      pinchStartY,
      pinchStartFocalX,
      pinchStartFocalY,
      translateX,
      translateY,
      scale,
      snapToBounds,
    ]
  );

  const doubleTapGesture = useMemo(
    () =>
      Gesture.Tap()
        .numberOfTaps(2)
        .onEnd((e) => {
          const isZoomedIn = scale.value > MIN_ZOOM + 0.01;
          const nextScale = isZoomedIn ? MIN_ZOOM : DOUBLE_TAP_ZOOM;
          if (isZoomedIn) {
            scale.value = withSpring(nextScale, selectSpring);
            translateX.value = withSpring(
              (viewportWidth.value - contentWidthSV.value * nextScale) / 2,
              selectSpring
            );
            translateY.value = withSpring(0, selectSpring);
            return;
          }
          const contentX = (e.x - translateX.value) / scale.value;
          const contentY = (e.y - translateY.value) / scale.value;
          scale.value = withSpring(nextScale, selectSpring);
          translateX.value = withSpring(e.x - contentX * nextScale, selectSpring);
          translateY.value = withSpring(e.y - contentY * nextScale, selectSpring);
        }),
    [scale, translateX, translateY, viewportWidth, contentWidthSV]
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  const onContainerLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    viewportWidth.value = width;
    viewportHeight.value = height;
    // Re-center against the true measured width once it's known, but only while
    // the user hasn't zoomed — avoids fighting a manual pan/zoom position on
    // later layout passes (e.g. rotation).
    if (scale.value === MIN_ZOOM) {
      translateX.value = (width - contentWidthSV.value) / 2;
    }
  };

  return {
    scale,
    translateX,
    translateY,
    viewportHeight,
    pinchGesture,
    doubleTapGesture,
    snapToBounds,
    animatedStyle,
    onContainerLayout,
  };
}
