import { createStore } from 'zustand/vanilla';
import type { AnnotationObject, AnnotationPage } from '@/types/annotation';
import { readAnnotationPage, writeAnnotationPages } from '@/services/pdfWorkspace/annotationStorage';

export interface AnnotationDocumentState {
  fileId: string;
  pagesById: Record<number, AnnotationPage>;
  /** Pages already read from disk (or confirmed empty) — avoids re-reading on
   *  every scroll-back-into-view. */
  loadedPageIndices: Set<number>;
  dirtyPageIndices: Set<number>;

  loadPageIfNeeded: (pageIndex: number) => void;
  getPageObjects: (pageIndex: number) => AnnotationObject[];
  addObject: (pageIndex: number, object: AnnotationObject) => void;
  removeObjects: (pageIndex: number, objectIds: string[]) => void;
  /** Direct mutation, not undo-tracked on its own — the live-preview path for
   *  an in-progress move/resize/rotate drag (see usePdfWorkspaceGestures.ts),
   *  which pushes exactly one undo command at gesture end covering the whole
   *  drag rather than one per intermediate frame. Also the mechanism behind
   *  group/ungroup (patching `groupId`) and change-color (patching `color`). */
  patchObjects: (pageIndex: number, patches: Array<{ id: string; patch: Partial<AnnotationObject> }>) => void;
  /** Full z-order for a page — bring-forward/send-back. Stores the complete
   *  id order rather than a delta, since array-splice reordering isn't
   *  cheaply invertible from one. */
  reorderObjects: (pageIndex: number, orderedIds: string[]) => void;
  flushDirtyPages: () => void;
}

/**
 * One instance per open file, created via the factory pattern (not a
 * module-level singleton like every other store in this app) — see
 * AnnotationDocumentProvider.tsx for why: this holds potentially-large,
 * file-scoped stroke data that has no business living at module scope, and
 * the factory is what makes future split-screen/multi-tab viewing possible
 * without rework.
 */
export function createAnnotationDocumentStore(fileId: string) {
  return createStore<AnnotationDocumentState>((set, get) => ({
    fileId,
    pagesById: {},
    loadedPageIndices: new Set(),
    dirtyPageIndices: new Set(),

    loadPageIfNeeded: (pageIndex) => {
      if (get().loadedPageIndices.has(pageIndex)) return;
      const loaded = readAnnotationPage(fileId, pageIndex);
      set((prev) => {
        const nextLoaded = new Set(prev.loadedPageIndices);
        nextLoaded.add(pageIndex);
        if (!loaded) return { loadedPageIndices: nextLoaded };
        return { loadedPageIndices: nextLoaded, pagesById: { ...prev.pagesById, [pageIndex]: loaded } };
      });
    },

    getPageObjects: (pageIndex) => get().pagesById[pageIndex]?.objects ?? [],

    addObject: (pageIndex, object) => {
      set((prev) => {
        const existing = prev.pagesById[pageIndex];
        const nextPage: AnnotationPage = existing
          ? { ...existing, objects: [...existing.objects, object], updatedAt: Date.now() }
          : { pageIndex, objects: [object], updatedAt: Date.now() };
        const nextDirty = new Set(prev.dirtyPageIndices);
        nextDirty.add(pageIndex);
        return { pagesById: { ...prev.pagesById, [pageIndex]: nextPage }, dirtyPageIndices: nextDirty };
      });
    },

    removeObjects: (pageIndex, objectIds) => {
      set((prev) => {
        const existing = prev.pagesById[pageIndex];
        if (!existing) return prev;
        const idsToRemove = new Set(objectIds);
        const nextPage: AnnotationPage = {
          ...existing,
          objects: existing.objects.filter((object) => !idsToRemove.has(object.id)),
          updatedAt: Date.now(),
        };
        const nextDirty = new Set(prev.dirtyPageIndices);
        nextDirty.add(pageIndex);
        return { pagesById: { ...prev.pagesById, [pageIndex]: nextPage }, dirtyPageIndices: nextDirty };
      });
    },

    patchObjects: (pageIndex, patches) => {
      set((prev) => {
        const existing = prev.pagesById[pageIndex];
        if (!existing) return prev;
        const patchById = new Map(patches.map((entry) => [entry.id, entry.patch]));
        if (patchById.size === 0) return prev;
        const nextPage: AnnotationPage = {
          ...existing,
          objects: existing.objects.map((object) => {
            const patch = patchById.get(object.id);
            if (!patch) return object;
            return { ...object, ...patch, updatedAt: Date.now() } as AnnotationObject;
          }),
          updatedAt: Date.now(),
        };
        const nextDirty = new Set(prev.dirtyPageIndices);
        nextDirty.add(pageIndex);
        return { pagesById: { ...prev.pagesById, [pageIndex]: nextPage }, dirtyPageIndices: nextDirty };
      });
    },

    reorderObjects: (pageIndex, orderedIds) => {
      set((prev) => {
        const existing = prev.pagesById[pageIndex];
        if (!existing) return prev;
        const byId = new Map(existing.objects.map((object) => [object.id, object]));
        const reordered = orderedIds
          .map((id) => byId.get(id))
          .filter((object): object is AnnotationObject => object !== undefined);
        // Any object not named in orderedIds (shouldn't normally happen) keeps
        // its relative position appended at the end rather than being dropped.
        const remaining = existing.objects.filter((object) => !orderedIds.includes(object.id));
        const nextPage: AnnotationPage = {
          ...existing,
          objects: [...reordered, ...remaining],
          updatedAt: Date.now(),
        };
        const nextDirty = new Set(prev.dirtyPageIndices);
        nextDirty.add(pageIndex);
        return { pagesById: { ...prev.pagesById, [pageIndex]: nextPage }, dirtyPageIndices: nextDirty };
      });
    },

    flushDirtyPages: () => {
      const state = get();
      if (state.dirtyPageIndices.size === 0) return;
      const pages = Array.from(state.dirtyPageIndices)
        .map((pageIndex) => state.pagesById[pageIndex])
        .filter((page): page is AnnotationPage => page !== undefined);
      writeAnnotationPages(fileId, pages);
      set({ dirtyPageIndices: new Set() });
    },
  }));
}

export type AnnotationDocumentStore = ReturnType<typeof createAnnotationDocumentStore>;
