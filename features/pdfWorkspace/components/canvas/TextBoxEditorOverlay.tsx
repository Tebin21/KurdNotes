import { useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { TextInput, View } from 'react-native';
import type { EditingTextBox } from '@/features/pdfWorkspace/hooks/useTextEditing';
import type { PageLayoutEntry } from '@/features/pdfWorkspace/utils/pageLayout';
import { containsKurdishScript } from '@/utils/scriptDetection';
import { fontFamily, kurdishFontFamily } from '@/theme/typography';
import { radius } from '@/theme/radius';
import { useAnnotationStore } from '@/store/annotationStore';
import { useTheme } from '@/providers/ThemeProvider';

interface TextBoxEditorOverlayProps {
  editingTextBox: EditingTextBox;
  layoutPages: PageLayoutEntry[];
  pageSizes: Array<{ width: number; height: number }> | null;
  onCommit: (text: string) => void;
}

/**
 * Skia has no native text input/cursor, so active typing hands off to a
 * real TextInput — positioned in content-space as a sibling inside the same
 * transformed Animated.View as PageSlot/SelectionOverlay, so it inherits
 * pan/zoom for free rather than needing its own transform math. Committed
 * text renders via TextObjectsLayer's plain RN <Text> instead, once editing
 * ends (blur commits — an empty result is treated as a cancel by
 * useTextEditing's commitText, so tapping away from an untouched new box
 * cleanly leaves no trace).
 */
export function TextBoxEditorOverlay({
  editingTextBox,
  layoutPages,
  pageSizes,
  onCommit,
}: TextBoxEditorOverlayProps): ReactElement | null {
  const { colors } = useTheme();
  const textStyle = useAnnotationStore((state) => state.toolPreferences.text);
  const [value, setValue] = useState(editingTextBox.initialText);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    setValue(editingTextBox.initialText);
    const timer = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingTextBox.objectId, editingTextBox.pageIndex]);

  const page = layoutPages[editingTextBox.pageIndex];
  const nativeWidth = pageSizes?.[editingTextBox.pageIndex]?.width;
  if (!page || !nativeWidth) return null;
  const scaleFactor = page.width / nativeWidth;

  const left = editingTextBox.frame.x * scaleFactor;
  const top = page.y + editingTextBox.frame.y * scaleFactor;
  const width = editingTextBox.frame.width * scaleFactor;
  const height = editingTextBox.frame.height * scaleFactor;
  const isKurdish = containsKurdishScript(value);

  return (
    <View
      style={{
        position: 'absolute',
        left,
        top,
        width,
        height,
        backgroundColor: textStyle.backgroundColor ?? colors.background,
        borderWidth: 1,
        borderColor: colors.primary,
        borderRadius: radius.sm,
      }}
    >
      <TextInput
        ref={inputRef}
        multiline
        value={value}
        onChangeText={setValue}
        onBlur={() => onCommit(value)}
        textAlignVertical="top"
        style={{
          flex: 1,
          padding: 4,
          fontSize: textStyle.fontSize * scaleFactor,
          color: textStyle.color,
          fontFamily: isKurdish ? kurdishFontFamily.regular : fontFamily.regular,
          fontWeight: textStyle.bold ? 'bold' : 'normal',
          fontStyle: textStyle.italic ? 'italic' : 'normal',
          textDecorationLine: textStyle.underline ? 'underline' : 'none',
          textAlign: isKurdish ? 'right' : 'left',
          writingDirection: isKurdish ? 'rtl' : 'ltr',
        }}
      />
    </View>
  );
}
