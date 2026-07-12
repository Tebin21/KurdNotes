import type { AnnotationObject } from '@/types/annotation';

/**
 * Deliberately app-wide (module scope), not file-scoped like the document/
 * selection/undo controllers — copy in one PDF, paste into another is the
 * expected behavior, matching how every real clipboard works. Not reactive
 * UI state (nothing renders "what's on the clipboard"), so a plain module
 * variable is enough — no store needed.
 */
let copiedObjects: AnnotationObject[] = [];

export function copyToClipboard(objects: AnnotationObject[]): void {
  copiedObjects = objects;
}

export function readClipboard(): AnnotationObject[] {
  return copiedObjects;
}

export function hasClipboardContent(): boolean {
  return copiedObjects.length > 0;
}
