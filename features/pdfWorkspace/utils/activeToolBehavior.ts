import type { EraserMode, PenSubtype, ShapeType, StrokeAnnotation, ToolId } from '@/types/annotation';

const PEN_SUBTYPE_TO_TOOL: Record<PenSubtype, StrokeAnnotation['tool']> = {
  ballpoint: 'penBallpoint',
  fountain: 'penFountain',
  marker: 'penMarker',
};

interface ToolPreferencesLike {
  pen: {
    subtype: PenSubtype;
    colorByPreset: Record<PenSubtype, string>;
    widthByPreset: Record<PenSubtype, number>;
    opacity: number;
    stabilization: number;
  };
  highlighter: { color: string; opacity: number; width: number };
  eraser: { mode: EraserMode; size: number };
  shape: {
    shapeType: ShapeType;
    strokeColor: string;
    strokeWidth: number;
    fillColor: string | null;
    fillOpacity: number;
    freehandRecognition: boolean;
  };
}

export type ActiveToolBehavior =
  | { mode: 'pan' }
  | {
      mode: 'draw';
      drawTool: StrokeAnnotation['tool'];
      color: string;
      width: number;
      opacity: number;
      stabilization: number;
      blendMode: StrokeAnnotation['blendMode'];
    }
  | { mode: 'erase'; eraserMode: EraserMode; eraserSize: number }
  | { mode: 'lasso' }
  | { mode: 'text' }
  /** Drag-to-size shape placement — freehand recognition mode reuses 'draw'
   *  instead (see the shape branch below), same reasoning as pixel erasing. */
  | { mode: 'shapeDrag' }
  /** Tap (not drag) to place a new image — mirrors 'text', since where to put
   *  it is a single point, not a size. */
  | { mode: 'imagePlace' };

const PAN: ActiveToolBehavior = { mode: 'pan' };

/** Derives the one-finger gesture's behavior from whichever tool is active. */
export function computeActiveToolBehavior(
  activeTool: ToolId,
  toolPreferences: ToolPreferencesLike
): ActiveToolBehavior {
  if (activeTool === 'pen') {
    const { subtype } = toolPreferences.pen;
    return {
      mode: 'draw',
      drawTool: PEN_SUBTYPE_TO_TOOL[subtype],
      color: toolPreferences.pen.colorByPreset[subtype],
      width: toolPreferences.pen.widthByPreset[subtype],
      opacity: toolPreferences.pen.opacity,
      stabilization: toolPreferences.pen.stabilization,
      blendMode: 'srcOver',
    };
  }
  if (activeTool === 'highlighter') {
    return {
      mode: 'draw',
      drawTool: 'highlighter',
      color: toolPreferences.highlighter.color,
      width: toolPreferences.highlighter.width,
      opacity: toolPreferences.highlighter.opacity,
      stabilization: 0,
      blendMode: 'multiply',
    };
  }
  if (activeTool === 'eraser') {
    if (toolPreferences.eraser.mode === 'pixel') {
      // Pixel erasing is drawing: a live Skia stroke with BlendMode.Clear,
      // reusing the entire UI-thread draw pipeline (real-time trail under the
      // finger) rather than the JS-throttled hit-testing the other three
      // modes need. Color is irrelevant under Clear — never actually painted.
      return {
        mode: 'draw',
        drawTool: 'eraserPixel',
        color: '#000000',
        width: toolPreferences.eraser.size,
        opacity: 1,
        stabilization: 0,
        blendMode: 'clear',
      };
    }
    return { mode: 'erase', eraserMode: toolPreferences.eraser.mode, eraserSize: toolPreferences.eraser.size };
  }
  if (activeTool === 'lasso') {
    return { mode: 'lasso' };
  }
  if (activeTool === 'text') {
    return { mode: 'text' };
  }
  if (activeTool === 'shape') {
    if (toolPreferences.shape.freehandRecognition) {
      // Freehand recognition is drawing: a live Skia stroke via the normal
      // pen pipeline, analyzed for a shape match on commit (see PageStack.tsx)
      // rather than a distinct gesture mode.
      return {
        mode: 'draw',
        drawTool: 'penBallpoint',
        color: toolPreferences.shape.strokeColor,
        width: toolPreferences.shape.strokeWidth,
        opacity: 1,
        stabilization: 0.2,
        blendMode: 'srcOver',
      };
    }
    return { mode: 'shapeDrag' };
  }
  if (activeTool === 'image') {
    return { mode: 'imagePlace' };
  }
  return PAN;
}
