import { useMemo } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAnnotationDocumentStore } from '@/features/pdfWorkspace/state/AnnotationDocumentProvider';
import { containsKurdishScript } from '@/utils/scriptDetection';
import { fontFamily, kurdishFontFamily, getLineHeightRatio } from '@/theme/typography';
import type { AnnotationObject, TextBoxAnnotation } from '@/types/annotation';

interface TextObjectsLayerProps {
  pageIndex: number;
  /** layout.width / this page's native PDF point-width. */
  scaleFactor: number;
  /** The box currently being actively edited (if any) is skipped here —
   *  TextBoxEditorOverlay renders it instead. */
  editingObjectId: string | null;
}

const EMPTY_OBJECTS: AnnotationObject[] = [];
const EMPTY_TEXT_OBJECTS: TextBoxAnnotation[] = [];

function resolveWeight(bold: boolean, isKurdish: boolean): string {
  return bold ? (isKurdish ? kurdishFontFamily.bold : fontFamily.bold) : isKurdish ? kurdishFontFamily.regular : fontFamily.regular;
}

/** `alignment` is logical (RTL-safe) — resolve to RN's physical left/right
 *  using this box's own script direction, not the app's UI language, same
 *  as the dynamic font-family resolution just above. */
function resolvePhysicalAlignment(alignment: TextBoxAnnotation['alignment'], isKurdish: boolean): 'left' | 'right' | 'center' {
  if (alignment === 'center') return 'center';
  const isEnd = alignment === 'end';
  if (isKurdish) return isEnd ? 'left' : 'right';
  return isEnd ? 'right' : 'left';
}

/**
 * Renders committed text boxes for one page — plain RN <Text>, not a Skia
 * primitive (Skia's Canvas can only contain Skia children, and RN's Text
 * already gives bold/italic/underline/alignment/color/background natively).
 * A sibling layer to AnnotationCanvas/LiveStrokeLayer in PageSlot's ordered
 * layer list, same "self-contained, reads the shared transform independently"
 * principle — text just isn't a Skia-renderable kind.
 */
export function TextObjectsLayer({ pageIndex, scaleFactor, editingObjectId }: TextObjectsLayerProps): ReactElement {
  // See SelectionOverlay.tsx's note: select only the raw, stable per-page
  // array here — filtering happens in the memo below, not inside the
  // selector, so this stays referentially stable when nothing changed.
  const objects = useAnnotationDocumentStore((state) => state.pagesById[pageIndex]?.objects ?? EMPTY_OBJECTS);
  const textObjects = useMemo(() => {
    const texts = objects.filter((object): object is TextBoxAnnotation => object.kind === 'text');
    return texts.length > 0 ? texts : EMPTY_TEXT_OBJECTS;
  }, [objects]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {textObjects
        .filter((object) => object.id !== editingObjectId)
        .map((object) => {
          const text = object.runs.map((run) => run.text).join('');
          const isKurdish = object.fontFamily === 'kurdish' || (object.fontFamily === 'auto' && containsKurdishScript(text));
          const run = object.runs[0];
          const fontSize = object.fontSize * scaleFactor;
          return (
            <View
              key={object.id}
              style={{
                position: 'absolute',
                left: object.frame.x * scaleFactor,
                top: object.frame.y * scaleFactor,
                width: object.frame.width * scaleFactor,
                height: object.frame.height * scaleFactor,
                backgroundColor: object.backgroundColor ?? 'transparent',
                transform: object.frame.rotation ? [{ rotate: `${object.frame.rotation}rad` }] : undefined,
              }}
            >
              <Text
                style={{
                  fontFamily: resolveWeight(run?.bold ?? false, isKurdish),
                  fontStyle: run?.italic ? 'italic' : 'normal',
                  textDecorationLine: run?.underline ? 'underline' : 'none',
                  fontSize,
                  lineHeight: Math.round(fontSize * getLineHeightRatio('body', isKurdish) * (object.lineSpacing / 1.3)),
                  color: object.color,
                  textAlign: resolvePhysicalAlignment(object.alignment, isKurdish),
                  writingDirection: isKurdish ? 'rtl' : 'ltr',
                }}
              >
                {object.listStyle === 'bullet' ? '• ' : ''}
                {text}
              </Text>
            </View>
          );
        })}
    </View>
  );
}
