import type { ReactElement } from 'react';
import { Canvas, Path, Skia, type SkPath } from '@shopify/react-native-skia';
import { StyleSheet } from 'react-native';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import type { StrokePoint } from '@/types/annotation';

interface LiveStrokeLayerProps {
  pageIndex: number;
  /** Which page (if any) currently owns the in-progress stroke. */
  liveStrokePageIndex: SharedValue<number | null>;
  /** Page-local layout-space points (already in this page's own on-screen
   *  frame, no further scale factor needed — unlike AnnotationCanvas, which
   *  renders stored native-space geometry and does need one). */
  liveStrokePoints: SharedValue<StrokePoint[]>;
  color: string;
  width: number;
  opacity: number;
  blendMode: 'srcOver' | 'multiply' | 'clear';
}

/**
 * The in-progress stroke, driven entirely by a SharedValue the drawing
 * gesture's onUpdate worklet appends to directly — UI-thread only, zero JS
 * round-trip per point, zero React re-render while drawing. One instance
 * mounts per visible PageSlot (bounded canvas size, same reasoning as
 * AnnotationCanvas); every instance except the one matching the active page
 * produces an empty path, which costs effectively nothing to draw.
 */
export function LiveStrokeLayer({
  pageIndex,
  liveStrokePageIndex,
  liveStrokePoints,
  color,
  width,
  opacity,
  blendMode,
}: LiveStrokeLayerProps): ReactElement {
  const path = useDerivedValue<SkPath>(() => {
    const skPath = Skia.Path.Make();
    if (liveStrokePageIndex.value !== pageIndex) return skPath;
    const points = liveStrokePoints.value;
    if (points.length === 0) return skPath;
    skPath.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i += 1) {
      skPath.lineTo(points[i].x, points[i].y);
    }
    return skPath;
  });

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      <Path
        path={path}
        color={color}
        style="stroke"
        strokeWidth={width}
        strokeCap="round"
        strokeJoin="round"
        opacity={opacity}
        blendMode={blendMode}
      />
    </Canvas>
  );
}
