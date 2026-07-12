import type { ReactElement, ReactNode } from 'react';
import { Group, Image as SkiaImage, Path, RoundedRect, Shadow, Skia, useImage } from '@shopify/react-native-skia';
import { buildShapePath } from '@/features/pdfWorkspace/utils/shapeGeometry';
import type {
  AnnotationObject,
  StrokeAnnotation,
  ShapeAnnotation,
  TextBoxAnnotation,
  ImageAnnotation,
} from '@/types/annotation';

function buildStrokePath(stroke: StrokeAnnotation, scaleFactor: number) {
  const path = Skia.Path.Make();
  const points = stroke.points;
  if (points.length === 0) return path;
  path.moveTo(points[0].x * scaleFactor, points[0].y * scaleFactor);
  for (let i = 1; i < points.length; i += 1) {
    path.lineTo(points[i].x * scaleFactor, points[i].y * scaleFactor);
  }
  return path;
}

function renderStroke(object: StrokeAnnotation, scaleFactor: number, key: string): ReactNode {
  return (
    <Path
      key={key}
      path={buildStrokePath(object, scaleFactor)}
      color={object.color}
      style="stroke"
      strokeWidth={object.width * scaleFactor}
      strokeCap="round"
      strokeJoin="round"
      opacity={object.opacity}
      blendMode={object.blendMode}
    />
  );
}

function renderShape(object: ShapeAnnotation, scaleFactor: number, key: string): ReactNode {
  const path = buildShapePath(
    object.shapeType,
    object.frame,
    scaleFactor,
    object.vertices,
    object.cornerRadius,
    object.pointCount
  );
  return (
    <Group key={key}>
      {object.fillColor ? (
        <Path path={path} color={object.fillColor} style="fill" opacity={object.fillOpacity} />
      ) : null}
      <Path
        path={path}
        color={object.strokeColor}
        style="stroke"
        strokeWidth={object.strokeWidth * scaleFactor}
        strokeCap="round"
        strokeJoin="round"
      />
    </Group>
  );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function renderTextBox(_object: TextBoxAnnotation, _scaleFactor: number, _key: string): ReactNode {
  return null; // real implementation lands in the text-tool build step
}

/**
 * A real component (not a plain function like the stroke/shape renderers
 * above) because loading the bitmap needs `useImage`, a hook. Crop is
 * intentionally not applied here — `cropRect` is captured on the type
 * (§2 of the plan) so a future crop UI needs no data-model change, but
 * actually sampling a sub-region is out of scope this pass, the same
 * documented-limitation shape as lasso resize/rotate (see PageStack.tsx).
 */
function ImageObjectRenderer({ object, scaleFactor }: { object: ImageAnnotation; scaleFactor: number }): ReactElement | null {
  const image = useImage(object.uri);
  if (!image) return null;

  const x = object.frame.x * scaleFactor;
  const y = object.frame.y * scaleFactor;
  const width = object.frame.width * scaleFactor;
  const height = object.frame.height * scaleFactor;
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  const cornerRadius = object.cornerRadius * scaleFactor;
  const frameRRect = Skia.RRectXY(Skia.XYWHRect(x, y, width, height), cornerRadius, cornerRadius);

  const transform = [
    { rotate: object.frame.rotation },
    { scaleX: object.flipHorizontal ? -1 : 1 },
    { scaleY: object.flipVertical ? -1 : 1 },
  ];

  return (
    <Group transform={transform} origin={{ x: centerX, y: centerY }} opacity={object.opacity}>
      {object.shadow ? (
        <RoundedRect rect={frameRRect} color="black">
          <Shadow
            dx={object.shadow.offsetX * scaleFactor}
            dy={object.shadow.offsetY * scaleFactor}
            blur={object.shadow.radius * scaleFactor}
            color={`rgba(0,0,0,${object.shadow.opacity})`}
            shadowOnly
          />
        </RoundedRect>
      ) : null}
      <Group clip={frameRRect}>
        <SkiaImage image={image} x={x} y={y} width={width} height={height} fit="cover" />
      </Group>
      {object.borderWidth > 0 ? (
        <RoundedRect
          rect={frameRRect}
          style="stroke"
          strokeWidth={object.borderWidth * scaleFactor}
          color={object.borderColor}
        />
      ) : null}
    </Group>
  );
}

function renderImage(object: ImageAnnotation, scaleFactor: number, key: string): ReactNode {
  return <ImageObjectRenderer key={key} object={object} scaleFactor={scaleFactor} />;
}

/**
 * The renderer registry (see toolRegistry.ts for its sibling on the tool
 * side). AnnotationCanvas dispatches through this map — it never branches on
 * `kind` itself. Adding a future annotation kind (e.g. a voice-note marker)
 * is one new entry here; TypeScript's exhaustiveness checking on
 * AnnotationObject['kind'] makes forgetting one a compile error, not a
 * silent runtime gap.
 */
export const OBJECT_RENDERERS: {
  [K in AnnotationObject['kind']]: (
    object: Extract<AnnotationObject, { kind: K }>,
    scaleFactor: number,
    key: string
  ) => ReactNode;
} = {
  stroke: renderStroke,
  shape: renderShape,
  text: renderTextBox,
  image: renderImage,
};

/** object.kind indexes the map to the renderer built for exactly that kind —
 *  safe by construction, even though TS can't verify the narrowing through a
 *  dynamic index on its own. */
export function renderAnnotationObject(object: AnnotationObject, scaleFactor: number, key: string): ReactNode {
  const renderer = OBJECT_RENDERERS[object.kind] as (
    obj: AnnotationObject,
    scaleFactor: number,
    key: string
  ) => ReactNode;
  return renderer(object, scaleFactor, key);
}
