import { createContext, useContext, useEffect, useRef } from 'react';
import type { PropsWithChildren, ReactElement } from 'react';
import { AppState } from 'react-native';
import { useStore } from 'zustand';
import {
  createAnnotationDocumentStore,
  type AnnotationDocumentState,
  type AnnotationDocumentStore,
} from '@/features/pdfWorkspace/state/annotationDocumentStore';
import {
  createUndoRedoController,
  type UndoRedoController,
  type UndoRedoState,
} from '@/features/pdfWorkspace/state/undoRedoController';
import {
  createSelectionController,
  type SelectionController,
  type SelectionState,
} from '@/features/pdfWorkspace/state/selectionController';
import { useAnnotationStore } from '@/store/annotationStore';

const AnnotationDocumentContext = createContext<AnnotationDocumentStore | null>(null);
const UndoRedoContext = createContext<UndoRedoController | null>(null);
const SelectionContext = createContext<SelectionController | null>(null);

/** Debounced flush, mirroring NoteEditorScreen's autosave pattern — but capped
 *  by a force-flush ceiling below, since losing hundreds of strokes is a much
 *  bigger deal than losing some unsaved text, which the note editor's uncapped
 *  debounce doesn't need to worry about. */
const AUTOSAVE_DEBOUNCE_MS = 600;
/** Force-flush ceiling during continuous drawing. */
const FORCE_FLUSH_INTERVAL_MS = 5000;

interface AnnotationDocumentProviderProps {
  fileId: string;
}

export function AnnotationDocumentProvider({
  fileId,
  children,
}: PropsWithChildren<AnnotationDocumentProviderProps>): ReactElement {
  const storeRef = useRef<AnnotationDocumentStore | null>(null);
  if (!storeRef.current || storeRef.current.getState().fileId !== fileId) {
    storeRef.current = createAnnotationDocumentStore(fileId);
  }
  const store = storeRef.current;

  // Same lifetime as the document store (one per open file) — recreated
  // together whenever fileId changes, since undo history from one document
  // should never bleed into another.
  const undoControllerRef = useRef<{ fileId: string; controller: UndoRedoController } | null>(null);
  if (!undoControllerRef.current || undoControllerRef.current.fileId !== fileId) {
    undoControllerRef.current = { fileId, controller: createUndoRedoController(store) };
  }
  const undoController = undoControllerRef.current.controller;

  const selectionControllerRef = useRef<{ fileId: string; controller: SelectionController } | null>(null);
  if (!selectionControllerRef.current || selectionControllerRef.current.fileId !== fileId) {
    selectionControllerRef.current = { fileId, controller: createSelectionController() };
  }
  const selectionController = selectionControllerRef.current.controller;

  useEffect(() => {
    const flush = () => {
      const state = store.getState();
      if (state.dirtyPageIndices.size === 0) return;
      const pageIndicesWithContent = Object.keys(state.pagesById)
        .map(Number)
        .filter((pageIndex) => state.pagesById[pageIndex].objects.length > 0);
      state.flushDirtyPages();
      useAnnotationStore.getState().updateManifest(fileId, { pageIndicesWithContent });
    };

    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    const scheduleFlush = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(flush, AUTOSAVE_DEBOUNCE_MS);
    };

    const unsubscribe = store.subscribe((state, prevState) => {
      if (state.dirtyPageIndices !== prevState.dirtyPageIndices) {
        scheduleFlush();
      }
    });

    const forceFlushInterval = setInterval(flush, FORCE_FLUSH_INTERVAL_MS);

    const appStateSubscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'background' || nextState === 'inactive') flush();
    });

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      clearInterval(forceFlushInterval);
      unsubscribe();
      appStateSubscription.remove();
      flush();
    };
  }, [store, fileId]);

  return (
    <AnnotationDocumentContext.Provider value={store}>
      <UndoRedoContext.Provider value={undoController}>
        <SelectionContext.Provider value={selectionController}>{children}</SelectionContext.Provider>
      </UndoRedoContext.Provider>
    </AnnotationDocumentContext.Provider>
  );
}

export function useAnnotationDocumentStore<T>(selector: (state: AnnotationDocumentState) => T): T {
  const store = useContext(AnnotationDocumentContext);
  if (!store) {
    throw new Error('useAnnotationDocumentStore must be used within AnnotationDocumentProvider');
  }
  return useStore(store, selector);
}

/** Non-reactive access (event handlers, gesture callbacks via runOnJS) —
 *  mirrors the useLibraryStore.getState() convention used throughout the app. */
export function useAnnotationDocumentStoreApi(): AnnotationDocumentStore {
  const store = useContext(AnnotationDocumentContext);
  if (!store) {
    throw new Error('useAnnotationDocumentStoreApi must be used within AnnotationDocumentProvider');
  }
  return store;
}

export function useUndoRedoStore<T>(selector: (state: UndoRedoState) => T): T {
  const controller = useContext(UndoRedoContext);
  if (!controller) {
    throw new Error('useUndoRedoStore must be used within AnnotationDocumentProvider');
  }
  return useStore(controller, selector);
}

export function useUndoRedoController(): UndoRedoController {
  const controller = useContext(UndoRedoContext);
  if (!controller) {
    throw new Error('useUndoRedoController must be used within AnnotationDocumentProvider');
  }
  return controller;
}

export function useSelectionStore<T>(selector: (state: SelectionState) => T): T {
  const controller = useContext(SelectionContext);
  if (!controller) {
    throw new Error('useSelectionStore must be used within AnnotationDocumentProvider');
  }
  return useStore(controller, selector);
}

export function useSelectionController(): SelectionController {
  const controller = useContext(SelectionContext);
  if (!controller) {
    throw new Error('useSelectionController must be used within AnnotationDocumentProvider');
  }
  return controller;
}
