import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import {
  AppState,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  useWindowDimensions,
  type NativeSyntheticEvent,
  type TextInputContentSizeChangeEventData,
  type TextInputSelectionChangeEventData,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { IconButton } from '@/components/ui/IconButton';
import { PageBackground } from '@/features/notes/components/PageBackground';
import { useRTL } from '@/hooks/useRTL';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { mirrorTransform } from '@/utils/rtl';
import { containsKurdishScript } from '@/utils/scriptDetection';
import { fontFamily, kurdishFontFamily, getLineHeightRatio } from '@/theme/typography';
import { useTheme } from '@/providers/ThemeProvider';
import { useLibraryStore } from '@/store/libraryStore';
import { readNoteContent, saveNoteContent } from '@/services/library/fileStorage';
import { MAX_CONTENT_WIDTH } from '@/constants/layout';

interface NoteEditorScreenProps {
  fileId: string;
}

/** ISO 216 A4 height/width ratio — drives the decorative page-rect geometry. */
const A4_RATIO = 1.4142;

const AUTOSAVE_DEBOUNCE_MS = 600;

/** Text of the paragraph surrounding `cursorPos` (between the nearest `\n` boundaries on either side). */
function activeParagraph(text: string, cursorPos: number): string {
  const priorNewline = text.lastIndexOf('\n', Math.max(0, cursorPos - 1));
  const start = priorNewline === -1 ? 0 : priorNewline + 1;
  const nextNewline = text.indexOf('\n', cursorPos);
  const end = nextNewline === -1 ? text.length : nextNewline;
  return text.slice(start, end);
}

export function NoteEditorScreen({ fileId }: NoteEditorScreenProps): ReactElement {
  const { t } = useTranslation();
  const router = useRouter();
  const isRTL = useRTL();
  const tokens = useResponsiveTokens();
  const { colors } = useTheme();
  const { width: windowWidth } = useWindowDimensions();

  const [initialContent] = useState(() => readNoteContent(fileId));
  const contentRef = useRef(initialContent);
  const [isKurdishActive, setIsKurdishActive] = useState(() => containsKurdishScript(initialContent));

  const outerGutter = tokens.spacing('lg');
  const pageWidth = Math.min(windowWidth - outerGutter * 2, MAX_CONTENT_WIDTH);
  const pageHeight = Math.round(pageWidth * A4_RATIO);
  const seamGap = tokens.spacing('sm');

  const [contentHeight, setContentHeight] = useState(pageHeight);
  const pageCount = Math.max(1, Math.ceil(contentHeight / pageHeight));
  const stageHeight = pageCount * pageHeight + (pageCount - 1) * seamGap;

  const bodyFontSize = tokens.fontSize('body');
  const bodyLineHeight = Math.round(bodyFontSize * getLineHeightRatio('body', isKurdishActive));

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flushSave = useCallback(() => {
    const { sizeBytes } = saveNoteContent(fileId, contentRef.current);
    useLibraryStore.getState().updateFileContent(fileId, sizeBytes);
  }, [fileId]);

  const scheduleAutosave = useCallback(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(flushSave, AUTOSAVE_DEBOUNCE_MS);
  }, [flushSave]);

  useEffect(() => {
    useLibraryStore.getState().markFileOpened(fileId);
  }, [fileId]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'background' || nextState === 'inactive') {
        flushSave();
      }
    });
    return () => {
      subscription.remove();
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      flushSave();
    };
  }, [flushSave]);

  const handleChangeText = useCallback(
    (text: string) => {
      contentRef.current = text;
      scheduleAutosave();
    },
    [scheduleAutosave]
  );

  const handleSelectionChange = useCallback(
    (event: NativeSyntheticEvent<TextInputSelectionChangeEventData>) => {
      const kurdish = containsKurdishScript(
        activeParagraph(contentRef.current, event.nativeEvent.selection.start)
      );
      setIsKurdishActive((prev) => (prev === kurdish ? prev : kurdish));
    },
    []
  );

  const handleContentSizeChange = useCallback(
    (event: NativeSyntheticEvent<TextInputContentSizeChangeEventData>) => {
      setContentHeight(event.nativeEvent.contentSize.height);
    },
    []
  );

  const textInputStyle = useMemo(
    () => [
      styles.textInput,
      {
        minHeight: stageHeight,
        paddingHorizontal: tokens.spacing('xl'),
        paddingVertical: tokens.spacing('xl'),
        color: colors.textPrimary,
        fontFamily: isKurdishActive ? kurdishFontFamily.regular : fontFamily.regular,
        fontSize: bodyFontSize,
        lineHeight: bodyLineHeight,
        textAlign: isKurdishActive ? ('right' as const) : ('left' as const),
        writingDirection: isKurdishActive ? ('rtl' as const) : ('ltr' as const),
      },
    ],
    [stageHeight, tokens, colors.textPrimary, isKurdishActive, bodyFontSize, bodyLineHeight]
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.surface }]}>
      <View style={[styles.header, { paddingHorizontal: tokens.spacing('md') }]}>
        <View style={mirrorTransform(!isRTL)}>
          <IconButton
            name="chevron-right"
            variant="ghost"
            accessibilityLabel={t('noteEditor.backAccessibilityLabel')}
            onPress={() => router.back()}
          />
        </View>
      </View>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingVertical: tokens.spacing('lg') },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ width: pageWidth }}>
          <PageBackground pageHeight={pageHeight} seamGap={seamGap} pageCount={pageCount} />
          <TextInput
            multiline
            defaultValue={initialContent}
            onChangeText={handleChangeText}
            onSelectionChange={handleSelectionChange}
            onContentSizeChange={handleContentSizeChange}
            onBlur={flushSave}
            textAlignVertical="top"
            style={textInputStyle}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scrollContent: {
    alignItems: 'center',
  },
  textInput: {
    backgroundColor: 'transparent',
  },
});
