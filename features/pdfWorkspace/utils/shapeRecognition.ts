import type { Frame, ShapeType, StrokePoint } from '@/types/annotation';

export interface RecognizedShape {
  shapeType: ShapeType;
  frame: Frame;
}

/** Shoelace formula — signed polygon area, used to compare how much of its
 *  own bounding box a closed freehand path actually encloses (a circle
 *  fills ~78%, a rectangle ~100%, a triangle ~50%). */
function enclosedArea(points: StrokePoint[]): number {
  let sum = 0;
  for (let i = 0; i < points.length; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum) / 2;
}

function boundingFrame(points: StrokePoint[]): Frame {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const point of points) {
    minX = Math.min(minX, point.x);
    minY = Math.min(minY, point.y);
    maxX = Math.max(maxX, point.x);
    maxY = Math.max(maxY, point.y);
  }
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY, rotation: 0 };
}

/** Perpendicular distance from a point to the line through (ax,ay)-(bx,by). */
function distanceToLine(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const length = Math.hypot(bx - ax, by - ay);
  if (length === 0) return Math.hypot(px - ax, py - ay);
  return Math.abs((by - ay) * px - (bx - ax) * py + bx * ay - by * ax) / length;
}

const CLOSE_PATH_RATIO = 0.28;
const MIN_POINTS = 6;
const MIN_SIZE = 12;

/**
 * Classifies a freehand stroke against the shapes real note apps recognize
 * most often — circle, rectangle, triangle, and a straight line — rather
 * than attempting all 12 registered shape types. This is the honest scope
 * for a heuristic (not template-matching) recognizer built without device
 * testing to tune against; drawing any of the other 8 shape types normally
 * (via the shape picker + drag-to-size) is unaffected. Returns null when the
 * stroke doesn't confidently match any of these, leaving it as plain ink.
 */
export function recognizeFreehandShape(points: StrokePoint[]): RecognizedShape | null {
  if (points.length < MIN_POINTS) return null;
  const frame = boundingFrame(points);
  if (frame.width < MIN_SIZE || frame.height < MIN_SIZE) return null;

  const first = points[0];
  const last = points[points.length - 1];
  const diagonal = Math.hypot(frame.width, frame.height);
  const endpointGap = Math.hypot(last.x - first.x, last.y - first.y);
  const isClosed = endpointGap < diagonal * CLOSE_PATH_RATIO;

  if (!isClosed) {
    // Open path: recognize a straight line if points don't stray far from
    // the line connecting the two ends.
    let maxDeviation = 0;
    for (const point of points) {
      maxDeviation = Math.max(maxDeviation, distanceToLine(point.x, point.y, first.x, first.y, last.x, last.y));
    }
    if (maxDeviation < diagonal * 0.08) {
      return { shapeType: 'arrow', frame };
    }
    return null;
  }

  const bboxArea = frame.width * frame.height;
  if (bboxArea === 0) return null;
  const fillRatio = enclosedArea(points) / bboxArea;

  if (fillRatio > 0.72) {
    const aspect = frame.width / frame.height;
    return { shapeType: aspect > 1.2 || aspect < 0.83 ? 'ellipse' : 'circle', frame };
  }
  if (fillRatio > 0.6) {
    return { shapeType: 'rectangle', frame };
  }
  if (fillRatio > 0.35) {
    return { shapeType: 'triangle', frame };
  }
  return null;
}
