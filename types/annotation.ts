/**
 * Full tool vocabulary — deliberately wider than what ships this pass. Reserved ids
 * (voice/laser/zoomWindow/magnifier/ruler) are real types now so every exhaustive
 * switch/registry over ToolId already accounts for them; they're simply absent from
 * the toolbar's shipped list (see features/pdfWorkspace/toolRegistry.ts).
 */
export type ToolId =
  | 'pen'
  | 'highlighter'
  | 'eraser'
  | 'lasso'
  | 'text'
  | 'shape'
  | 'image'
  | 'voice'
  | 'laser'
  | 'zoomWindow'
  | 'magnifier'
  | 'ruler';

export type PenSubtype = 'ballpoint' | 'fountain' | 'marker';
export type EraserMode = 'object' | 'stroke' | 'pixel' | 'partial';

export const SHAPE_TYPES = [
  'rectangle',
  'roundedRectangle',
  'circle',
  'ellipse',
  'triangle',
  'diamond',
  'arrow',
  'polygon',
  'star',
  'heart',
  'cloud',
  'speechBubble',
] as const;
export type ShapeType = (typeof SHAPE_TYPES)[number];

/**
 * Page-content space, never screen px — geometry stays valid independent of the
 * live pinch-zoom transform.
 */
export interface StrokePoint {
  x: number;
  y: number;
  /** 0..1; the real value where the platform reports one, else velocity-simulated. */
  pressure: number;
  /** ms since stroke start. Unused this pass — captured now so replay (deferred) is cheap later. */
  t: number;
}

interface AnnotationBase {
  id: string;
  groupId: string | null;
  createdAt: number;
  updatedAt: number;
}

/**
 * Pen, highlighter, and the pixel-eraser all share this shape rather than each
 * having a bespoke interface — they're geometrically identical (points/color/width),
 * differing only in blend mode and default presets, so one shape means one
 * hit-testing path and one undo command type instead of three near-duplicates.
 */
export interface StrokeAnnotation extends AnnotationBase {
  kind: 'stroke';
  tool: 'penBallpoint' | 'penFountain' | 'penMarker' | 'highlighter' | 'eraserPixel';
  points: StrokePoint[];
  color: string;
  width: number;
  opacity: number;
  /** 0..1 capture-time smoothing amount. */
  stabilization: number;
  /** pen=srcOver, highlighter=multiply (preserves page text underneath), eraserPixel=clear. */
  blendMode: 'srcOver' | 'multiply' | 'clear';
}

export interface Frame {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

/** Normalized 0..1, local to a Frame. */
export interface Point01 {
  x: number;
  y: number;
}

export interface ShapeAnnotation extends AnnotationBase {
  kind: 'shape';
  shapeType: ShapeType;
  frame: Frame;
  /** Polygon + recognized-freehand shapes only. */
  vertices?: Point01[];
  cornerRadius?: number;
  /** Star / polygon. */
  pointCount?: number;
  strokeColor: string;
  strokeWidth: number;
  fillColor: string | null;
  fillOpacity: number;
  /** Raw freehand input, provenance only — never rendered. */
  recognizedFrom?: StrokePoint[];
}

export interface TextRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  color?: string;
}

export interface TextBoxAnnotation extends AnnotationBase {
  kind: 'text';
  frame: Frame;
  runs: TextRun[];
  /** 'auto' = resolveDynamicFontFamily(content), same as NoteEditorScreen/TextField. */
  fontFamily: 'auto' | 'latin' | 'kurdish';
  fontSize: number;
  /** Logical, RTL-safe. */
  alignment: 'start' | 'center' | 'end';
  lineSpacing: number;
  listStyle: 'none' | 'bullet' | 'number';
  color: string;
  backgroundColor: string | null;
}

export interface ImageAnnotation extends AnnotationBase {
  kind: 'image';
  frame: Frame;
  /** Copied into library/annotations/{fileId}/images/{id}.jpg — never a transient OS-picker uri. */
  uri: string;
  /** Normalized 0..1 in source image. */
  cropRect: { x: number; y: number; width: number; height: number };
  flipHorizontal: boolean;
  flipVertical: boolean;
  opacity: number;
  borderWidth: number;
  borderColor: string;
  cornerRadius: number;
  shadow: { opacity: number; radius: number; offsetX: number; offsetY: number } | null;
}

/**
 * Deliberately just these four kinds this pass. Adding a future kind (e.g. a
 * voice-note marker) is additive here plus one new entry in
 * features/pdfWorkspace/utils/objectRenderers.ts — every consumer that
 * exhaustively switches on `kind` gets a compile error until it's handled,
 * which is the actual mechanism that makes extension safe.
 */
export type AnnotationObject = StrokeAnnotation | ShapeAnnotation | TextBoxAnnotation | ImageAnnotation;

/** Unit of disk persistence — one file per page that actually has content. */
export interface AnnotationPage {
  /** 0-based, matches PdfPageRasterizer indexing. */
  pageIndex: number;
  /** Array order = z-order. */
  objects: AnnotationObject[];
  updatedAt: number;
}

/** Small, always-resident index — lives in store/annotationStore.ts (MMKV). */
export interface AnnotationManifest {
  /** === FileEntity.id; the only join key used anywhere in this system. */
  fileId: string;
  schemaVersion: 1;
  pdfPageCount: number | null;
  /** Cached from pdfMetadataService on first open, so re-opening a file skips
   *  re-parsing the whole PDF just to lay out the page list. Point units, not px. */
  pageSizes: Array<{ width: number; height: number }> | null;
  pageIndicesWithContent: number[];
  createdAt: number;
  updatedAt: number;
  /**
   * Reserved for deferred study features (bookmarks/reading-progress). Optional
   * fields on a persisted store are forward-safe by construction — rehydrate
   * merges onto default state, so existing persisted manifests without these
   * keys just get undefined, no migration required when a future UI starts
   * writing them.
   */
  bookmarkedPageIndices?: number[];
  lastReadPageIndex?: number;
}

export type PageEditCommand =
  | { type: 'addObject'; pageIndex: number; object: AnnotationObject }
  | { type: 'removeObjects'; pageIndex: number; objects: AnnotationObject[] }
  | {
      type: 'transformObjects';
      pageIndex: number;
      before: { id: string; frame: Frame }[];
      after: { id: string; frame: Frame }[];
    }
  | {
      type: 'restyleObjects';
      pageIndex: number;
      before: { id: string; patch: Partial<AnnotationObject> }[];
      after: { id: string; patch: Partial<AnnotationObject> }[];
    }
  | { type: 'editText'; pageIndex: number; objectId: string; before: TextRun[]; after: TextRun[] }
  | { type: 'splitStroke'; pageIndex: number; before: StrokeAnnotation; after: StrokeAnnotation[] }
  | { type: 'reorderObjects'; pageIndex: number; before: string[]; after: string[] }
  | {
      type: 'groupObjects';
      pageIndex: number;
      objectIds: string[];
      groupId: string;
      previousGroupIds: (string | null)[];
    }
  | {
      type: 'ungroupObjects';
      pageIndex: number;
      objectIds: string[];
      previousGroupIds: (string | null)[];
    };
