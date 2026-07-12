import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { STORAGE_KEYS } from '@/constants/storageKeys';
import { mmkvStorage } from '@/store/storage/mmkvStorage';
import { DEFAULT_PEN_COLOR, DEFAULT_HIGHLIGHTER_COLOR } from '@/theme/annotationColors';
import type {
  AnnotationManifest,
  ToolId,
  PenSubtype,
  EraserMode,
  ShapeType,
} from '@/types/annotation';

const RECENT_COLORS_LIMIT = 8;
const RECENT_PEN_PRESETS_LIMIT = 8;

interface PenPreset {
  subtype: PenSubtype;
  color: string;
  width: number;
}

interface TextStylePreferences {
  fontSize: number;
  color: string;
  backgroundColor: string | null;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  alignment: 'start' | 'center' | 'end';
  listStyle: 'none' | 'bullet' | 'number';
}

interface ShapeStylePreferences {
  shapeType: ShapeType;
  strokeColor: string;
  strokeWidth: number;
  fillColor: string | null;
  fillOpacity: number;
  /** Freehand-drawn shapes snap to the nearest recognized type instead of
   *  placing the selected shapeType directly — see shapeRecognition.ts. */
  freehandRecognition: boolean;
}

interface ToolPreferences {
  activeTool: ToolId;
  pen: {
    subtype: PenSubtype;
    colorByPreset: Record<PenSubtype, string>;
    widthByPreset: Record<PenSubtype, number>;
    opacity: number;
    stabilization: number;
  };
  highlighter: { color: string; opacity: number; width: number };
  eraser: { mode: EraserMode; size: number };
  text: TextStylePreferences;
  shape: ShapeStylePreferences;
  favoritePenPresets: PenPreset[];
  recentPenPresets: PenPreset[];
  favoriteColors: string[];
  recentColors: string[];
  favoriteHighlighterColors: string[];
  favoriteShapes: ShapeType[];
  /** Tablet docking preference — phones always use the horizontal floating bar. */
  toolbarPlacement: 'auto' | 'bottomHorizontal' | 'sideVertical';
}

const DEFAULT_TOOL_PREFERENCES: ToolPreferences = {
  activeTool: 'pen',
  pen: {
    subtype: 'ballpoint',
    colorByPreset: { ballpoint: DEFAULT_PEN_COLOR, fountain: DEFAULT_PEN_COLOR, marker: DEFAULT_PEN_COLOR },
    widthByPreset: { ballpoint: 2.5, fountain: 3.5, marker: 8 },
    opacity: 1,
    stabilization: 0.3,
  },
  highlighter: { color: DEFAULT_HIGHLIGHTER_COLOR, opacity: 0.35, width: 14 },
  eraser: { mode: 'object', size: 20 },
  text: {
    fontSize: 16,
    color: DEFAULT_PEN_COLOR,
    backgroundColor: null,
    bold: false,
    italic: false,
    underline: false,
    alignment: 'start',
    listStyle: 'none',
  },
  shape: {
    shapeType: 'rectangle',
    strokeColor: DEFAULT_PEN_COLOR,
    strokeWidth: 2.5,
    fillColor: null,
    fillOpacity: 0.3,
    freehandRecognition: false,
  },
  favoritePenPresets: [],
  recentPenPresets: [],
  favoriteColors: [],
  recentColors: [],
  favoriteHighlighterColors: [],
  favoriteShapes: [],
  toolbarPlacement: 'auto',
};

function pushCapped<T>(list: T[], item: T, limit: number, isEqual: (a: T, b: T) => boolean): T[] {
  return [item, ...list.filter((existing) => !isEqual(existing, item))].slice(0, limit);
}

function isSamePenPreset(a: PenPreset, b: PenPreset): boolean {
  return a.subtype === b.subtype && a.color === b.color && a.width === b.width;
}

interface AnnotationState {
  metaByFileId: Record<string, AnnotationManifest>;
  toolPreferences: ToolPreferences;
  hasHydrated: boolean;

  getManifest: (fileId: string) => AnnotationManifest | null;
  /** Creates a manifest with defaults on first access; returns the existing one otherwise. */
  ensureManifest: (fileId: string) => AnnotationManifest;
  updateManifest: (
    fileId: string,
    patch: Partial<Omit<AnnotationManifest, 'fileId' | 'schemaVersion'>>
  ) => void;
  deleteManifest: (fileId: string) => void;

  setActiveTool: (tool: ToolId) => void;
  setPenSubtype: (subtype: PenSubtype) => void;
  setPenColor: (color: string) => void;
  setPenWidth: (width: number) => void;
  setPenOpacity: (opacity: number) => void;
  setPenStabilization: (stabilization: number) => void;
  setHighlighterColor: (color: string) => void;
  setHighlighterOpacity: (opacity: number) => void;
  setHighlighterWidth: (width: number) => void;
  setEraserMode: (mode: EraserMode) => void;
  setEraserSize: (size: number) => void;
  setTextStyle: (patch: Partial<TextStylePreferences>) => void;
  setShapeStyle: (patch: Partial<ShapeStylePreferences>) => void;
  toggleFavoritePenPreset: (preset: PenPreset) => void;
  pushRecentPenPreset: (preset: PenPreset) => void;
  toggleFavoriteColor: (color: string) => void;
  pushRecentColor: (color: string) => void;
  toggleFavoriteHighlighterColor: (color: string) => void;
  toggleFavoriteShape: (shape: ShapeType) => void;
  setToolbarPlacement: (placement: ToolPreferences['toolbarPlacement']) => void;

  setHasHydrated: (value: boolean) => void;
}

export const useAnnotationStore = create<AnnotationState>()(
  persist(
    (set, get) => ({
      metaByFileId: {},
      toolPreferences: DEFAULT_TOOL_PREFERENCES,
      hasHydrated: false,

      getManifest: (fileId) => get().metaByFileId[fileId] ?? null,

      ensureManifest: (fileId) => {
        const existing = get().metaByFileId[fileId];
        if (existing) return existing;
        const now = Date.now();
        const manifest: AnnotationManifest = {
          fileId,
          schemaVersion: 1,
          pdfPageCount: null,
          pageSizes: null,
          pageIndicesWithContent: [],
          createdAt: now,
          updatedAt: now,
        };
        set((prev) => ({ metaByFileId: { ...prev.metaByFileId, [fileId]: manifest } }));
        return manifest;
      },

      updateManifest: (fileId, patch) => {
        set((prev) => {
          const existing = prev.metaByFileId[fileId];
          if (!existing) return prev;
          return {
            metaByFileId: {
              ...prev.metaByFileId,
              [fileId]: { ...existing, ...patch, updatedAt: Date.now() },
            },
          };
        });
      },

      deleteManifest: (fileId) => {
        set((prev) => {
          if (!(fileId in prev.metaByFileId)) return prev;
          const next = { ...prev.metaByFileId };
          delete next[fileId];
          return { metaByFileId: next };
        });
      },

      setActiveTool: (tool) => {
        set((prev) => ({ toolPreferences: { ...prev.toolPreferences, activeTool: tool } }));
      },

      setPenSubtype: (subtype) => {
        set((prev) => ({ toolPreferences: { ...prev.toolPreferences, pen: { ...prev.toolPreferences.pen, subtype } } }));
      },

      setPenColor: (color) => {
        set((prev) => {
          const { pen } = prev.toolPreferences;
          return {
            toolPreferences: {
              ...prev.toolPreferences,
              pen: { ...pen, colorByPreset: { ...pen.colorByPreset, [pen.subtype]: color } },
            },
          };
        });
      },

      setPenWidth: (width) => {
        set((prev) => {
          const { pen } = prev.toolPreferences;
          return {
            toolPreferences: {
              ...prev.toolPreferences,
              pen: { ...pen, widthByPreset: { ...pen.widthByPreset, [pen.subtype]: width } },
            },
          };
        });
      },

      setPenOpacity: (opacity) => {
        set((prev) => ({
          toolPreferences: { ...prev.toolPreferences, pen: { ...prev.toolPreferences.pen, opacity } },
        }));
      },

      setPenStabilization: (stabilization) => {
        set((prev) => ({
          toolPreferences: {
            ...prev.toolPreferences,
            pen: { ...prev.toolPreferences.pen, stabilization },
          },
        }));
      },

      setHighlighterColor: (color) => {
        set((prev) => ({
          toolPreferences: {
            ...prev.toolPreferences,
            highlighter: { ...prev.toolPreferences.highlighter, color },
          },
        }));
      },

      setHighlighterOpacity: (opacity) => {
        set((prev) => ({
          toolPreferences: {
            ...prev.toolPreferences,
            highlighter: { ...prev.toolPreferences.highlighter, opacity },
          },
        }));
      },

      setHighlighterWidth: (width) => {
        set((prev) => ({
          toolPreferences: {
            ...prev.toolPreferences,
            highlighter: { ...prev.toolPreferences.highlighter, width },
          },
        }));
      },

      setEraserMode: (mode) => {
        set((prev) => ({
          toolPreferences: { ...prev.toolPreferences, eraser: { ...prev.toolPreferences.eraser, mode } },
        }));
      },

      setEraserSize: (size) => {
        set((prev) => ({
          toolPreferences: { ...prev.toolPreferences, eraser: { ...prev.toolPreferences.eraser, size } },
        }));
      },

      setTextStyle: (patch) => {
        set((prev) => ({
          toolPreferences: { ...prev.toolPreferences, text: { ...prev.toolPreferences.text, ...patch } },
        }));
      },

      setShapeStyle: (patch) => {
        set((prev) => ({
          toolPreferences: { ...prev.toolPreferences, shape: { ...prev.toolPreferences.shape, ...patch } },
        }));
      },

      toggleFavoritePenPreset: (preset) => {
        set((prev) => {
          const { favoritePenPresets } = prev.toolPreferences;
          const exists = favoritePenPresets.some((p) => isSamePenPreset(p, preset));
          return {
            toolPreferences: {
              ...prev.toolPreferences,
              favoritePenPresets: exists
                ? favoritePenPresets.filter((p) => !isSamePenPreset(p, preset))
                : [...favoritePenPresets, preset],
            },
          };
        });
      },

      pushRecentPenPreset: (preset) => {
        set((prev) => ({
          toolPreferences: {
            ...prev.toolPreferences,
            recentPenPresets: pushCapped(
              prev.toolPreferences.recentPenPresets,
              preset,
              RECENT_PEN_PRESETS_LIMIT,
              isSamePenPreset
            ),
          },
        }));
      },

      toggleFavoriteColor: (color) => {
        set((prev) => {
          const { favoriteColors } = prev.toolPreferences;
          const exists = favoriteColors.includes(color);
          return {
            toolPreferences: {
              ...prev.toolPreferences,
              favoriteColors: exists
                ? favoriteColors.filter((c) => c !== color)
                : [...favoriteColors, color],
            },
          };
        });
      },

      pushRecentColor: (color) => {
        set((prev) => ({
          toolPreferences: {
            ...prev.toolPreferences,
            recentColors: pushCapped(
              prev.toolPreferences.recentColors,
              color,
              RECENT_COLORS_LIMIT,
              (a, b) => a === b
            ),
          },
        }));
      },

      toggleFavoriteHighlighterColor: (color) => {
        set((prev) => {
          const { favoriteHighlighterColors } = prev.toolPreferences;
          const exists = favoriteHighlighterColors.includes(color);
          return {
            toolPreferences: {
              ...prev.toolPreferences,
              favoriteHighlighterColors: exists
                ? favoriteHighlighterColors.filter((c) => c !== color)
                : [...favoriteHighlighterColors, color],
            },
          };
        });
      },

      toggleFavoriteShape: (shape) => {
        set((prev) => {
          const { favoriteShapes } = prev.toolPreferences;
          const exists = favoriteShapes.includes(shape);
          return {
            toolPreferences: {
              ...prev.toolPreferences,
              favoriteShapes: exists
                ? favoriteShapes.filter((s) => s !== shape)
                : [...favoriteShapes, shape],
            },
          };
        });
      },

      setToolbarPlacement: (placement) => {
        set((prev) => ({ toolPreferences: { ...prev.toolPreferences, toolbarPlacement: placement } }));
      },

      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: STORAGE_KEYS.PDF_ANNOTATIONS,
      storage: createJSONStorage(() => mmkvStorage),
      version: 1,
      migrate: (persistedState) => persistedState as AnnotationState,
      partialize: (state) => ({
        metaByFileId: state.metaByFileId,
        toolPreferences: state.toolPreferences,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
