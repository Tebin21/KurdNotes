import type { ComponentType } from 'react';
import type { IconName } from '@/components/ui/Icon';
import { PenOptionsPanel } from '@/features/pdfWorkspace/components/panels/PenOptionsPanel';
import { HighlighterOptionsPanel } from '@/features/pdfWorkspace/components/panels/HighlighterOptionsPanel';
import { EraserOptionsPanel } from '@/features/pdfWorkspace/components/panels/EraserOptionsPanel';
import { LayerActionsPanel } from '@/features/pdfWorkspace/components/panels/LayerActionsPanel';
import { TextOptionsPanel } from '@/features/pdfWorkspace/components/panels/TextOptionsPanel';
import { ShapePickerPanel } from '@/features/pdfWorkspace/components/panels/ShapePickerPanel';
import { ImageOptionsPanel } from '@/features/pdfWorkspace/components/panels/ImageOptionsPanel';
import type { ToolId } from '@/types/annotation';

/**
 * Which handler set in the gesture dispatch (usePdfWorkspaceGestures, added
 * alongside the pen/highlighter build step) activates for a tool. Deferred
 * tools reuse existing modes rather than each needing a new one — e.g. a
 * future laser pointer reuses 'drawing' (same live-stroke path, just never
 * committed to an undo command), a future ruler reuses 'drawing' too (a
 * point-projection step ahead of the same stroke pipeline).
 */
export type GestureModeId = 'drawing' | 'lassoSelect' | 'text' | 'shape' | 'image';

export interface ToolDefinition {
  id: ToolId;
  icon: IconName;
  labelKey: string;
  gestureMode: GestureModeId;
  /** Contextual FloatingPanel content, if any — added per-tool starting with
   *  the pen/highlighter build step (components/panels/*). */
  panel?: ComponentType<{ onClose: () => void }>;
}

/**
 * Only the tools shipping this pass are registered. ToolId (types/annotation.ts)
 * already includes voice/laser/zoomWindow/magnifier/ruler as real types — adding
 * one later is a new object literal here plus pushing its id into SHIPPED_TOOLS;
 * AnnotationToolbar.tsx renders whatever this map + list contain, so it never
 * needs editing to add a tool.
 */
export const TOOL_REGISTRY: Partial<Record<ToolId, ToolDefinition>> = {
  pen: {
    id: 'pen',
    icon: 'pen',
    labelKey: 'pdfWorkspace.tools.pen',
    gestureMode: 'drawing',
    panel: PenOptionsPanel,
  },
  highlighter: {
    id: 'highlighter',
    icon: 'highlighter',
    labelKey: 'pdfWorkspace.tools.highlighter',
    gestureMode: 'drawing',
    panel: HighlighterOptionsPanel,
  },
  eraser: {
    id: 'eraser',
    icon: 'eraser',
    labelKey: 'pdfWorkspace.tools.eraser',
    gestureMode: 'drawing',
    panel: EraserOptionsPanel,
  },
  lasso: {
    id: 'lasso',
    icon: 'lasso',
    labelKey: 'pdfWorkspace.tools.lasso',
    gestureMode: 'lassoSelect',
    panel: LayerActionsPanel,
  },
  text: {
    id: 'text',
    icon: 'text',
    labelKey: 'pdfWorkspace.tools.text',
    gestureMode: 'text',
    panel: TextOptionsPanel,
  },
  shape: {
    id: 'shape',
    icon: 'shapes',
    labelKey: 'pdfWorkspace.tools.shape',
    gestureMode: 'shape',
    panel: ShapePickerPanel,
  },
  image: {
    id: 'image',
    icon: 'image',
    labelKey: 'pdfWorkspace.tools.image',
    gestureMode: 'image',
    panel: ImageOptionsPanel,
  },
};

export const SHIPPED_TOOLS: ToolId[] = ['pen', 'highlighter', 'eraser', 'lasso', 'text', 'shape', 'image'];
