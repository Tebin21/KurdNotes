import { createStore } from 'zustand/vanilla';

export interface SelectionState {
  pageIndex: number | null;
  objectIds: string[];
  select: (pageIndex: number, objectIds: string[]) => void;
  addToSelection: (pageIndex: number, objectId: string) => void;
  clear: () => void;
}

/**
 * Selection is deliberately runtime-only — never persisted (see
 * types/annotation.ts's AnnotationObject comments) — so a plain scoped store
 * with no disk/MMKV involvement at all is the right amount of machinery.
 * Same lifetime as the document/undo controllers (see
 * AnnotationDocumentProvider.tsx), reset whenever the open file changes.
 */
export function createSelectionController() {
  return createStore<SelectionState>((set, get) => ({
    pageIndex: null,
    objectIds: [],

    select: (pageIndex, objectIds) => set({ pageIndex, objectIds }),

    addToSelection: (pageIndex, objectId) => {
      const current = get();
      if (current.pageIndex !== pageIndex) {
        set({ pageIndex, objectIds: [objectId] });
        return;
      }
      if (current.objectIds.includes(objectId)) return;
      set({ objectIds: [...current.objectIds, objectId] });
    },

    clear: () => set({ pageIndex: null, objectIds: [] }),
  }));
}

export type SelectionController = ReturnType<typeof createSelectionController>;
