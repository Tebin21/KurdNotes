import { useRef, useState } from 'react';
import {
  useAnnotationDocumentStoreApi,
  useUndoRedoController,
} from '@/features/pdfWorkspace/state/AnnotationDocumentProvider';
import { useAnnotationStore } from '@/store/annotationStore';
import { generateId } from '@/utils/id';
import { containsKurdishScript } from '@/utils/scriptDetection';
import type { PageLayoutEntry } from '@/features/pdfWorkspace/utils/pageLayout';
import type { Frame, TextBoxAnnotation } from '@/types/annotation';

/** Native-space default text box size — auto-grow/resize isn't implemented
 *  this pass (see PageStack.tsx's note on the same scope decision for
 *  stroke resize), so this needs to be generous enough for a few lines. */
const DEFAULT_WIDTH = 220;
const DEFAULT_HEIGHT = 90;

export interface EditingTextBox {
  pageIndex: number;
  /** null = a new box, not yet committed to the document store. */
  objectId: string | null;
  frame: Frame;
  initialText: string;
}

interface UseTextEditingParams {
  layoutPages: PageLayoutEntry[];
  pageSizes: Array<{ width: number; height: number }> | null;
}

export interface TextEditing {
  editingTextBox: EditingTextBox | null;
  onTextTap: (pageIndex: number, contentX: number, contentY: number) => void;
  commitText: (text: string) => void;
  cancelEditing: () => void;
}

/**
 * JS-thread mediated, same reasoning as lasso/erase — placing or opening a
 * text box means hit-testing committed objects, which lives on the JS side.
 * A tap on empty space starts a NEW box (not committed until text is
 * actually typed — an empty tap-and-cancel leaves no trace); a tap on an
 * existing text box reopens it for editing.
 */
export function useTextEditing({ layoutPages, pageSizes }: UseTextEditingParams): TextEditing {
  const documentStore = useAnnotationDocumentStoreApi();
  const undoController = useUndoRedoController();
  const textStyle = useAnnotationStore((state) => state.toolPreferences.text);

  const [editingTextBox, setEditingTextBox] = useState<EditingTextBox | null>(null);
  const originalRunsRef = useRef<TextBoxAnnotation['runs'] | null>(null);

  const scaleFactorForPage = (pageIndex: number): number | null => {
    const page = layoutPages[pageIndex];
    const nativeWidth = pageSizes?.[pageIndex]?.width;
    if (!page || !nativeWidth) return null;
    return page.width / nativeWidth;
  };

  const onTextTap = (pageIndex: number, contentX: number, contentY: number) => {
    const scaleFactor = scaleFactorForPage(pageIndex);
    if (!scaleFactor) return;
    const nativeX = contentX / scaleFactor;
    const nativeY = (contentY - (layoutPages[pageIndex]?.y ?? 0)) / scaleFactor;

    const objects = documentStore.getState().getPageObjects(pageIndex);
    for (let i = objects.length - 1; i >= 0; i -= 1) {
      const object = objects[i];
      if (object.kind !== 'text') continue;
      const { frame } = object;
      if (
        nativeX >= frame.x &&
        nativeX <= frame.x + frame.width &&
        nativeY >= frame.y &&
        nativeY <= frame.y + frame.height
      ) {
        originalRunsRef.current = object.runs;
        setEditingTextBox({
          pageIndex,
          objectId: object.id,
          frame: object.frame,
          initialText: object.runs.map((run) => run.text).join(''),
        });
        return;
      }
    }

    originalRunsRef.current = null;
    setEditingTextBox({
      pageIndex,
      objectId: null,
      frame: { x: nativeX, y: nativeY, width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT, rotation: 0 },
      initialText: '',
    });
  };

  const commitText = (text: string) => {
    const editing = editingTextBox;
    setEditingTextBox(null);
    if (!editing) return;

    const trimmed = text; // preserve internal whitespace/newlines; only emptiness disqualifies below
    if (trimmed.length === 0) {
      if (editing.objectId) {
        const object = documentStore
          .getState()
          .getPageObjects(editing.pageIndex)
          .find((candidate) => candidate.id === editing.objectId);
        if (object) {
          undoController.getState().commitCommand({
            type: 'removeObjects',
            pageIndex: editing.pageIndex,
            objects: [object],
          });
        }
      }
      return; // an empty new box was never committed in the first place
    }

    const runs = [
      {
        text: trimmed,
        bold: textStyle.bold,
        italic: textStyle.italic,
        underline: textStyle.underline,
        color: textStyle.color,
      },
    ];

    if (editing.objectId) {
      undoController.getState().commitCommand({
        type: 'editText',
        pageIndex: editing.pageIndex,
        objectId: editing.objectId,
        before: originalRunsRef.current ?? [],
        after: runs,
      });
      return;
    }

    const now = Date.now();
    const textBox: TextBoxAnnotation = {
      kind: 'text',
      id: generateId(),
      groupId: null,
      createdAt: now,
      updatedAt: now,
      frame: editing.frame,
      runs,
      fontFamily: containsKurdishScript(trimmed) ? 'kurdish' : 'auto',
      fontSize: textStyle.fontSize,
      alignment: textStyle.alignment,
      lineSpacing: 1.3,
      listStyle: textStyle.listStyle,
      color: textStyle.color,
      backgroundColor: textStyle.backgroundColor,
    };
    undoController.getState().commitCommand({ type: 'addObject', pageIndex: editing.pageIndex, object: textBox });
  };

  const cancelEditing = () => {
    setEditingTextBox(null);
  };

  return { editingTextBox, onTextTap, commitText, cancelEditing };
}
