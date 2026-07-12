import { Skia, type SkPath } from '@shopify/react-native-skia';
import type { Frame, Point01, ShapeType } from '@/types/annotation';

interface ScaledFrame {
  x: number;
  y: number;
  width: number;
  height: number;
}

function scaleFrame(frame: Frame, scaleFactor: number): ScaledFrame {
  return {
    x: frame.x * scaleFactor,
    y: frame.y * scaleFactor,
    width: frame.width * scaleFactor,
    height: frame.height * scaleFactor,
  };
}

function starPoints(cx: number, cy: number, outerRadius: number, innerRadius: number, points: number): { x: number; y: number }[] {
  const result: { x: number; y: number }[] = [];
  const step = Math.PI / points;
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = i * step - Math.PI / 2;
    result.push({ x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) });
  }
  return result;
}

function polygonPoints(cx: number, cy: number, radius: number, sides: number): { x: number; y: number }[] {
  const result: { x: number; y: number }[] = [];
  const step = (Math.PI * 2) / sides;
  for (let i = 0; i < sides; i += 1) {
    const angle = i * step - Math.PI / 2;
    result.push({ x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) });
  }
  return result;
}

function pathFromPoints(points: { x: number; y: number }[]): SkPath {
  const path = Skia.Path.Make();
  if (points.length === 0) return path;
  path.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) {
    path.lineTo(points[i].x, points[i].y);
  }
  path.close();
  return path;
}

/**
 * Vector geometry per shape type, in the page's current on-screen layout
 * scale (matches how objectRenderers.tsx already scales stroke geometry) —
 * every shape shares one Frame + optional local-space vertices (Point01),
 * per types/annotation.ts's design note: resize/rotate only ever needs to
 * touch the frame, never per-vertex math, uniformly across shape types.
 */
export function buildShapePath(
  shapeType: ShapeType,
  frame: Frame,
  scaleFactor: number,
  vertices: Point01[] | undefined,
  cornerRadius: number | undefined,
  pointCount: number | undefined
): SkPath {
  const f = scaleFrame(frame, scaleFactor);
  const cx = f.x + f.width / 2;
  const cy = f.y + f.height / 2;
  const path = Skia.Path.Make();

  switch (shapeType) {
    case 'rectangle':
      path.addRect({ x: f.x, y: f.y, width: f.width, height: f.height });
      return path;
    case 'roundedRectangle':
      path.addRRect(
        Skia.RRectXY({ x: f.x, y: f.y, width: f.width, height: f.height }, (cornerRadius ?? 8) * scaleFactor, (cornerRadius ?? 8) * scaleFactor)
      );
      return path;
    case 'circle': {
      const radius = Math.min(f.width, f.height) / 2;
      path.addCircle(cx, cy, radius);
      return path;
    }
    case 'ellipse':
      path.addOval({ x: f.x, y: f.y, width: f.width, height: f.height });
      return path;
    case 'triangle':
      return pathFromPoints([
        { x: cx, y: f.y },
        { x: f.x + f.width, y: f.y + f.height },
        { x: f.x, y: f.y + f.height },
      ]);
    case 'diamond':
      return pathFromPoints([
        { x: cx, y: f.y },
        { x: f.x + f.width, y: cy },
        { x: cx, y: f.y + f.height },
        { x: f.x, y: cy },
      ]);
    case 'arrow': {
      const shaftY = cy;
      const headWidth = Math.min(f.width * 0.35, f.height);
      path.moveTo(f.x, shaftY - f.height * 0.15);
      path.lineTo(f.x + f.width - headWidth, shaftY - f.height * 0.15);
      path.lineTo(f.x + f.width - headWidth, f.y);
      path.lineTo(f.x + f.width, shaftY);
      path.lineTo(f.x + f.width - headWidth, f.y + f.height);
      path.lineTo(f.x + f.width - headWidth, shaftY + f.height * 0.15);
      path.lineTo(f.x, shaftY + f.height * 0.15);
      path.close();
      return path;
    }
    case 'polygon': {
      if (vertices && vertices.length >= 3) {
        return pathFromPoints(vertices.map((v) => ({ x: f.x + v.x * f.width, y: f.y + v.y * f.height })));
      }
      return pathFromPoints(polygonPoints(cx, cy, Math.min(f.width, f.height) / 2, pointCount ?? 6));
    }
    case 'star':
      return pathFromPoints(
        starPoints(cx, cy, Math.min(f.width, f.height) / 2, Math.min(f.width, f.height) / 4.5, pointCount ?? 5)
      );
    case 'heart': {
      const w = f.width;
      const h = f.height;
      path.moveTo(f.x + w / 2, f.y + h * 0.28);
      path.cubicTo(f.x + w * 0.1, f.y - h * 0.1, f.x - w * 0.05, f.y + h * 0.45, f.x + w / 2, f.y + h);
      path.cubicTo(f.x + w * 1.05, f.y + h * 0.45, f.x + w * 0.9, f.y - h * 0.1, f.x + w / 2, f.y + h * 0.28);
      path.close();
      return path;
    }
    case 'cloud': {
      const bumpCount = 4;
      const bumpRadius = f.height / 2.2;
      const baseY = f.y + f.height * 0.7;
      path.moveTo(f.x + bumpRadius * 0.6, baseY);
      for (let i = 0; i < bumpCount; i += 1) {
        const bumpX = f.x + (f.width / bumpCount) * (i + 0.5);
        const bumpY = i % 2 === 0 ? baseY - bumpRadius * 0.6 : baseY - bumpRadius;
        path.addCircle(bumpX, bumpY, bumpRadius * 0.65);
      }
      path.addRRect(Skia.RRectXY({ x: f.x + bumpRadius * 0.4, y: baseY - bumpRadius * 0.3, width: f.width - bumpRadius * 0.8, height: f.height * 0.35 }, f.height * 0.15, f.height * 0.15));
      return path;
    }
    case 'speechBubble': {
      const bodyHeight = f.height * 0.78;
      path.addRRect(Skia.RRectXY({ x: f.x, y: f.y, width: f.width, height: bodyHeight }, 10 * scaleFactor, 10 * scaleFactor));
      const tailPath = pathFromPoints([
        { x: f.x + f.width * 0.2, y: f.y + bodyHeight - 1 },
        { x: f.x + f.width * 0.35, y: f.y + bodyHeight - 1 },
        { x: f.x + f.width * 0.18, y: f.y + f.height },
      ]);
      path.addPath(tailPath);
      return path;
    }
  }
}
