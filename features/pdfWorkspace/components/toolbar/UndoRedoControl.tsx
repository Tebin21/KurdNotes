import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { ToolbarButton } from '@/features/pdfWorkspace/components/toolbar/ToolbarButton';
import {
  useUndoRedoStore,
  useUndoRedoController,
} from '@/features/pdfWorkspace/state/AnnotationDocumentProvider';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useRTL } from '@/hooks/useRTL';
import { useTheme } from '@/providers/ThemeProvider';
import { shadows } from '@/theme/shadows';

/**
 * Small floating pill, top-trailing corner. Reads the real undo/redo command
 * stack directly (must be rendered within AnnotationDocumentProvider, same as
 * PageStack) — reuses ToolbarButton (isActive always false, since undo/redo
 * are momentary actions, not selectable modes) rather than a third
 * near-duplicate icon-button variant.
 */
export function UndoRedoControl(): ReactElement {
  const { t } = useTranslation();
  const tokens = useResponsiveTokens();
  const isRTL = useRTL();
  const { mode } = useTheme();
  const insets = useSafeAreaInsets();
  const canUndo = useUndoRedoStore((state) => state.canUndo);
  const canRedo = useUndoRedoStore((state) => state.canRedo);
  const undoController = useUndoRedoController();

  const controlSize = Math.round(40 * tokens.scale);
  const iconSize = Math.round(18 * tokens.scale);
  const pillStyle = mode === 'dark' ? styles.pillDark : styles.pillLight;
  const sideOffset = isRTL ? { left: tokens.spacing('md') } : { right: tokens.spacing('md') };

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, sideOffset, { top: insets.top + tokens.spacing('sm') }]}
    >
      <View
        style={[
          styles.pill,
          pillStyle,
          {
            direction: isRTL ? 'rtl' : 'ltr',
            borderRadius: controlSize / 2,
            padding: tokens.spacing('xs'),
            gap: tokens.spacing('xs'),
          },
        ]}
      >
        <ToolbarButton
          icon="undo"
          accessibilityLabel={t('pdfWorkspace.undo')}
          isActive={false}
          disabled={!canUndo}
          onPress={() => undoController.getState().undo()}
          size={controlSize}
          iconSize={iconSize}
        />
        <ToolbarButton
          icon="redo"
          accessibilityLabel={t('pdfWorkspace.redo')}
          isActive={false}
          disabled={!canRedo}
          onPress={() => undoController.getState().redo()}
          size={controlSize}
          iconSize={iconSize}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
  },
  pill: {
    flexDirection: 'row',
  },
  pillLight: {
    backgroundColor: '#FFFFFF',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#F1F1F3',
    ...shadows.elevated,
  },
  pillDark: {
    backgroundColor: '#242426',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#2C2C2E',
    ...shadows.elevated,
  },
});
