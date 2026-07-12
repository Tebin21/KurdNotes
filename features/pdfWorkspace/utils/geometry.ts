import type { AnnotationObject, Frame, StrokePoint } from '@/types/annotation';

export interface BoundingBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/** All coordinates are a page's native PDF point-space (where annotation
 *  geometry is stored) — the same space stroke points/frames already use. */
export function computeObjectBoundingBox(object: AnnotationObject): BoundingBox | null {
  if (object.kind === 'stroke') {
    if (object.points.length === 0) return null;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const point of object.points) {
      minX = Math.min(minX, point.x);
      minY = Math.min(minY, point.y);
      maxX = Math.max(maxX, point.x);
      maxY = Math.max(maxY, point.y);
    }
    const halfWidth = object.width / 2;
    return { minX: minX - halfWidth, minY: minY - halfWidth, maxX: maxX + halfWidth, maxY: maxY + halfWidth };
  }
  // shape/text/image use `frame` directly once those tools exist.
  const { frame } = object;
  return { minX: frame.x, minY: frame.y, maxX: frame.x + frame.width, maxY: frame.y + frame.height };
}

export function unionBoundingBoxes(boxes: BoundingBox[]): BoundingBox | null {
  if (boxes.length === 0) return null;
  return boxes.reduce((acc, box) => ({
    minX: Math.min(acc.minX, box.minX),
    minY: Math.min(acc.minY, box.minY),
    maxX: Math.max(acc.maxX, box.maxX),
    maxY: Math.max(acc.maxY, box.maxY),
  }));
}

export function translateStrokePoints(points: StrokePoint[], dx: number, dy: number): StrokePoint[] {
  return points.map((point) => ({ ...point, x: point.x + dx, y: point.y + dy }));
}

export function translateFrame(frame: Frame, dx: number, dy: number): Frame {
  return { ...frame, x: frame.x + dx, y: frame.y + dy };
}

/**
 * Move-via-lasso-drag patch for any object kind — stroke geometry lives in
 * `points`, shape/text/image geometry lives in `frame`. Centralized here so
 * useLassoInteraction (drag) and LayerActionsPanel's cloneWithOffset (nudge
 * on duplicate/paste) share one translation rule instead of each hardcoding
 * the kind-by-kind branch separately.
 */
export function translateObjectPatch(object: AnnotationObject, dx: number, dy: number): Partial<AnnotationObject> {
  if (object.kind === 'stroke') {
    return { points: translateStrokePoints(object.points, dx, dy) };
  }
  return { frame: translateFrame(object.frame, dx, dy) };
}

/** The geometry field that identifies an object's current position/shape —
 *  used to snapshot before/after state for undo when a drag ends. */
export function objectGeometryPatch(object: AnnotationObject): Partial<AnnotationObject> {
  if (object.kind === 'stroke') {
    return { points: object.points };
  }
  return { frame: object.frame };
}

/** Uniform scale around a fixed pivot (the opposite corner from whichever
 *  resize handle is being dragged). */
export function scaleStrokePoints(
  points: StrokePoint[],
  pivotX: number,
  pivotY: number,
  scaleFactor: number
): StrokePoint[] {
  return points.map((point) => ({
    ...point,
    x: pivotX + (point.x - pivotX) * scaleFactor,
    y: pivotY + (point.y - pivotY) * scaleFactor,
  }));
}

/** Rotation around a fixed pivot (the selection's bounding-box center). */
export function rotateStrokePoints(
  points: StrokePoint[],
  pivotX: number,
  pivotY: number,
  radians: number
): StrokePoint[] {
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  return points.map((point) => {
    const dx = point.x - pivotX;
    const dy = point.y - pivotY;
    return { ...point, x: pivotX + dx * cos - dy * sin, y: pivotY + dx * sin + dy * cos };
  });
}

export function angleBetween(pivotX: number, pivotY: number, x: number, y: number): number {
  return Math.atan2(y - pivotY, x - pivotX);
}
