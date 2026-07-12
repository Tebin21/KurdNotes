import { createStore } from 'zustand/vanilla';
import type { AnnotationDocumentStore } from '@/features/pdfWorkspace/state/annotationDocumentStore';
import type { PageEditCommand } from '@/types/annotation';

/**
 * Soft safety cap, never the advertised behavior. "Unlimited" undo means
 * unbounded within a session — matching GoodNotes/Notability/Procreate, all
 * of which reset undo on document close, not persisted-forever. This only
 * guards against a truly pathological marathon session; oldest entries drop
 * silently once exceeded.
 */
const MAX_HISTORY = 500;

export interface UndoRedoState {
  undoStack: PageEditCommand[];
  redoStack: PageEditCommand[];
  canUndo: boolean;
  canRedo: boolean;
  /** Applies a command's forward effect to the document store and pushes it
   *  onto the undo stack — callers go through this instead of the document
   *  store directly, so every mutation is automatically undoable. */
  commitCommand: (command: PageEditCommand) => void;
  /** Pushes a command onto the undo stack WITHOUT re-applying it — for a
   *  command whose forward effect was already applied live during a drag
   *  (see patchObjects' live-preview path in usePdfWorkspaceGestures.ts), so
   *  a move/resize/rotate gesture produces exactly one undo step covering
   *  the whole drag rather than one per intermediate frame. */
  recordAppliedCommand: (command: PageEditCommand) => void;
  undo: () => void;
  redo: () => void;
}

function applyForward(documentStore: AnnotationDocumentStore, command: PageEditCommand): void {
  switch (command.type) {
    case 'addObject':
      documentStore.getState().addObject(command.pageIndex, command.object);
      return;
    case 'removeObjects':
      documentStore.getState().removeObjects(
        command.pageIndex,
        command.objects.map((object) => object.id)
      );
      return;
    case 'splitStroke':
      documentStore.getState().removeObjects(command.pageIndex, [command.before.id]);
      for (const piece of command.after) {
        documentStore.getState().addObject(command.pageIndex, piece);
      }
      return;
    case 'restyleObjects':
      documentStore.getState().patchObjects(command.pageIndex, command.after);
      return;
    case 'reorderObjects':
      documentStore.getState().reorderObjects(command.pageIndex, command.after);
      return;
    case 'groupObjects':
      documentStore.getState().patchObjects(
        command.pageIndex,
        command.objectIds.map((id) => ({ id, patch: { groupId: command.groupId } }))
      );
      return;
    case 'ungroupObjects':
      documentStore.getState().patchObjects(
        command.pageIndex,
        command.objectIds.map((id) => ({ id, patch: { groupId: null } }))
      );
      return;
    case 'editText':
      documentStore.getState().patchObjects(command.pageIndex, [{ id: command.objectId, patch: { runs: command.after } }]);
      return;
    case 'transformObjects':
      // Lands alongside the shape/image build steps' frame-based transforms.
      return;
  }
}

function applyInverse(documentStore: AnnotationDocumentStore, command: PageEditCommand): void {
  switch (command.type) {
    case 'addObject':
      documentStore.getState().removeObjects(command.pageIndex, [command.object.id]);
      return;
    case 'removeObjects':
      for (const object of command.objects) {
        documentStore.getState().addObject(command.pageIndex, object);
      }
      return;
    case 'splitStroke':
      documentStore.getState().removeObjects(
        command.pageIndex,
        command.after.map((object) => object.id)
      );
      documentStore.getState().addObject(command.pageIndex, command.before);
      return;
    case 'restyleObjects':
      documentStore.getState().patchObjects(command.pageIndex, command.before);
      return;
    case 'reorderObjects':
      documentStore.getState().reorderObjects(command.pageIndex, command.before);
      return;
    case 'groupObjects':
      // previousGroupIds is parallel to objectIds — each object could have
      // belonged to a different prior group, so restore individually rather
      // than assuming they were all ungrouped before.
      documentStore.getState().patchObjects(
        command.pageIndex,
        command.objectIds.map((id, index) => ({ id, patch: { groupId: command.previousGroupIds[index] } }))
      );
      return;
    case 'ungroupObjects':
      documentStore.getState().patchObjects(
        command.pageIndex,
        command.objectIds.map((id, index) => ({ id, patch: { groupId: command.previousGroupIds[index] } }))
      );
      return;
    case 'editText':
      documentStore.getState().patchObjects(command.pageIndex, [{ id: command.objectId, patch: { runs: command.before } }]);
      return;
    case 'transformObjects':
      return;
  }
}

/** One undo/redo stack per open document, reverting the last action
 *  regardless of which page it touched — matching GoodNotes/Notability. */
export function createUndoRedoController(documentStore: AnnotationDocumentStore) {
  return createStore<UndoRedoState>((set, get) => ({
    undoStack: [],
    redoStack: [],
    canUndo: false,
    canRedo: false,

    commitCommand: (command) => {
      applyForward(documentStore, command);
      set((prev) => ({
        undoStack: [...prev.undoStack, command].slice(-MAX_HISTORY),
        redoStack: [],
        canUndo: true,
        canRedo: false,
      }));
    },

    recordAppliedCommand: (command) => {
      set((prev) => ({
        undoStack: [...prev.undoStack, command].slice(-MAX_HISTORY),
        redoStack: [],
        canUndo: true,
        canRedo: false,
      }));
    },

    undo: () => {
      const command = get().undoStack.at(-1);
      if (!command) return;
      applyInverse(documentStore, command);
      set((prev) => {
        const nextUndo = prev.undoStack.slice(0, -1);
        return {
          undoStack: nextUndo,
          redoStack: [...prev.redoStack, command],
          canUndo: nextUndo.length > 0,
          canRedo: true,
        };
      });
    },

    redo: () => {
      const command = get().redoStack.at(-1);
      if (!command) return;
      applyForward(documentStore, command);
      set((prev) => {
        const nextRedo = prev.redoStack.slice(0, -1);
        return {
          undoStack: [...prev.undoStack, command],
          redoStack: nextRedo,
          canUndo: true,
          canRedo: nextRedo.length > 0,
        };
      });
    },
  }));
}

export type UndoRedoController = ReturnType<typeof createUndoRedoController>;
