import type { AnnotationObject, StrokeAnnotation, StrokePoint } from '@/types/annotation';

function distanceToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const abx = bx - ax;
  const aby = by - ay;
  const lengthSq = abx * abx + aby * aby;
  if (lengthSq === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lengthSq));
  return Math.hypot(px - (ax + t * abx), py - (ay + t * aby));
}

function strokeBoundingBox(stroke: StrokeAnnotation) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const point of stroke.points) {
    minX = Math.min(minX, point.x);
    minY = Math.min(minY, point.y);
    maxX = Math.max(maxX, point.x);
    maxY = Math.max(maxY, point.y);
  }
  return { minX, minY, maxX, maxY };
}

/** AABB broad-phase, then precise point-to-segment narrow-phase — a page can
 *  have hundreds of strokes, so cheap rejection matters. All coordinates are
 *  the page's native PDF point-space (where strokes are stored). */
export function isStrokeHitAtPoint(stroke: StrokeAnnotation, x: number, y: number, radius: number): boolean {
  const threshold = radius + stroke.width / 2;
  const box = strokeBoundingBox(stroke);
  if (x < box.minX - threshold || x > box.maxX + threshold || y < box.minY - threshold || y > box.maxY + threshold) {
    return false;
  }
  if (stroke.points.length === 1) {
    return Math.hypot(x - stroke.points[0].x, y - stroke.points[0].y) <= threshold;
  }
  for (let i = 1; i < stroke.points.length; i += 1) {
    const a = stroke.points[i - 1];
    const b = stroke.points[i];
    if (distanceToSegment(x, y, a.x, a.y, b.x, b.y) <= threshold) return true;
  }
  return false;
}

/**
 * Object-mode eraser: any annotation kind. Stroke-mode: ink only. Both modes
 * currently only ever test strokes, since shapes/text/images don't exist
 * yet — non-stroke object-mode hit-testing (bounding-frame based) lands
 * alongside those tools' own build steps, at which point `onlyStrokes` starts
 * having an observable effect; it's plumbed through now so eraser mode
 * selection doesn't need revisiting when that lands.
 */
export function hitTestObjectsAtPoint(
  objects: AnnotationObject[],
  x: number,
  y: number,
  radius: number,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onlyStrokes: boolean
): AnnotationObject[] {
  const hits: AnnotationObject[] = [];
  for (const object of objects) {
    if (object.kind === 'stroke' && isStrokeHitAtPoint(object, x, y, radius)) {
      hits.push(object);
    }
  }
  return hits;
}

/**
 * Partial eraser: splits a stroke's point array wherever it passes within
 * `radius` of (x, y), returning the surviving sub-runs (0, 1, or more). A
 * stroke fully inside the erased zone returns an empty array (equivalent to
 * deleting it); a stroke untouched returns its own single unmodified run.
 */
export function splitStrokePointsAtPoint(
  stroke: StrokeAnnotation,
  x: number,
  y: number,
  radius: number
): StrokePoint[][] {
  const threshold = radius + stroke.width / 2;
  const survivingRuns: StrokePoint[][] = [];
  let current: StrokePoint[] = [];
  for (const point of stroke.points) {
    if (Math.hypot(point.x - x, point.y - y) <= threshold) {
      if (current.length > 1) survivingRuns.push(current);
      current = [];
    } else {
      current.push(point);
    }
  }
  if (current.length > 1) survivingRuns.push(current);
  return survivingRuns;
}
