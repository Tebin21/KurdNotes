import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon, type IconName } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { PanelHeader } from '@/features/pdfWorkspace/components/panels/PanelHeader';
import { ColorPickerSection } from '@/features/pdfWorkspace/components/panels/ColorPickerSection';
import {
  useAnnotationDocumentStoreApi,
  useSelectionController,
  useSelectionStore,
  useUndoRedoController,
} from '@/features/pdfWorkspace/state/AnnotationDocumentProvider';
import { copyToClipboard, hasClipboardContent, readClipboard } from '@/features/pdfWorkspace/state/clipboard';
import { translateStrokePoints } from '@/features/pdfWorkspace/utils/geometry';
import { useRTL } from '@/hooks/useRTL';
import { useTheme } from '@/providers/ThemeProvider';
import { useAnnotationStore } from '@/store/annotationStore';
import { iconSize } from '@/theme/iconSize';
import { PEN_COLOR_TOKENS, penColors, type PenColorToken } from '@/theme/annotationColors';
import { spacing } from '@/theme/spacing';
import { generateId } from '@/utils/id';
import type { AnnotationObject, StrokeAnnotation } from '@/types/annotation';

/** Native-space nudge so a duplicate/paste lands visibly offset from its source. */
const CLONE_OFFSET = 12;
const COLOR_VALUES = PEN_COLOR_TOKENS.map((token) => penColors[token]);
const COLOR_BY_VALUE = new Map<string, PenColorToken>(PEN_COLOR_TOKENS.map((token) => [penColors[token], token]));

interface LayerActionsPanelProps {
  onClose: () => void;
}

function cloneWithOffset(object: AnnotationObject): AnnotationObject {
  const now = Date.now();
  const base = { ...object, id: generateId(), groupId: null, createdAt: now, updatedAt: now };
  if (base.kind === 'stroke') {
    return { ...base, points: translateStrokePoints(base.points, CLONE_OFFSET, CLONE_OFFSET) };
  }
  if (base.kind === 'shape' || base.kind === 'text' || base.kind === 'image') {
    return { ...base, frame: { ...base.frame, x: base.frame.x + CLONE_OFFSET, y: base.frame.y + CLONE_OFFSET } };
  }
  return base;
}

/**
 * Registered as the lasso tool's panel (toolRegistry.ts), toggled the same
 * way as every other tool's options — its content adapts to whether there's
 * a current selection: paste-only when empty, the full action set once
 * something is selected. Resize/rotate aren't offered here — see
 * PageStack.tsx's note on why they're out of scope this pass; every other
 * "Selection supports" capability (move, duplicate, copy, paste, delete,
 * bring forward, send back, change color, group, ungroup, multi-select) is
 * wired end-to-end through the undo-mediated document store.
 */
export function LayerActionsPanel({ onClose }: LayerActionsPanelProps): ReactElement {
  const { t } = useTranslation();
  const isRTL = useRTL();
  const documentStore = useAnnotationDocumentStoreApi();
  const undoController = useUndoRedoController();
  const selectionController = useSelectionController();
  const selectedPageIndex = useSelectionStore((state) => state.pageIndex);
  const selectedObjectIds = useSelectionStore((state) => state.objectIds);
  const favoriteColors = useAnnotationStore((state) => state.toolPreferences.favoriteColors);
  const recentColors = useAnnotationStore((state) => state.toolPreferences.recentColors);
  const toggleFavoriteColor = useAnnotationStore((state) => state.toggleFavoriteColor);
  const pushRecentColor = useAnnotationStore((state) => state.pushRecentColor);
  const hasSelection = selectedPageIndex !== null && selectedObjectIds.length > 0;

  const getSelectedObjects = (): AnnotationObject[] => {
    if (selectedPageIndex === null) return [];
    return documentStore
      .getState()
      .getPageObjects(selectedPageIndex)
      .filter((object) => selectedObjectIds.includes(object.id));
  };

  const handleDelete = () => {
    if (selectedPageIndex === null) return;
    const objects = getSelectedObjects();
    if (objects.length === 0) return;
    undoController.getState().commitCommand({ type: 'removeObjects', pageIndex: selectedPageIndex, objects });
    selectionController.getState().clear();
    onClose();
  };

  const handleDuplicate = () => {
    if (selectedPageIndex === null) return;
    const duplicates = getSelectedObjects().map(cloneWithOffset);
    for (const duplicate of duplicates) {
      undoController.getState().commitCommand({ type: 'addObject', pageIndex: selectedPageIndex, object: duplicate });
    }
    selectionController.getState().select(selectedPageIndex, duplicates.map((object) => object.id));
  };

  const handleCopy = () => {
    copyToClipboard(getSelectedObjects());
  };

  const handlePaste = () => {
    if (selectedPageIndex === null) return;
    const clipboard = readClipboard();
    if (clipboard.length === 0) return;
    const pasted = clipboard.map(cloneWithOffset);
    for (const object of pasted) {
      undoController.getState().commitCommand({ type: 'addObject', pageIndex: selectedPageIndex, object });
    }
    selectionController.getState().select(selectedPageIndex, pasted.map((object) => object.id));
  };

  const reorderSelection = (direction: 'forward' | 'back') => {
    if (selectedPageIndex === null) return;
    const before = documentStore.getState().getPageObjects(selectedPageIndex).map((object) => object.id);
    const after = [...before];
    if (direction === 'forward') {
      for (let i = after.length - 2; i >= 0; i -= 1) {
        if (selectedObjectIds.includes(after[i]) && !selectedObjectIds.includes(after[i + 1])) {
          [after[i], after[i + 1]] = [after[i + 1], after[i]];
        }
      }
    } else {
      for (let i = 1; i < after.length; i += 1) {
        if (selectedObjectIds.includes(after[i]) && !selectedObjectIds.includes(after[i - 1])) {
          [after[i], after[i - 1]] = [after[i - 1], after[i]];
        }
      }
    }
    undoController.getState().commitCommand({ type: 'reorderObjects', pageIndex: selectedPageIndex, before, after });
  };

  const handleGroup = () => {
    if (selectedPageIndex === null || selectedObjectIds.length < 2) return;
    const objects = getSelectedObjects();
    const groupId = generateId();
    undoController.getState().commitCommand({
      type: 'groupObjects',
      pageIndex: selectedPageIndex,
      objectIds: selectedObjectIds,
      groupId,
      previousGroupIds: objects.map((object) => object.groupId),
    });
  };

  const handleUngroup = () => {
    if (selectedPageIndex === null) return;
    const objects = getSelectedObjects();
    undoController.getState().commitCommand({
      type: 'ungroupObjects',
      pageIndex: selectedPageIndex,
      objectIds: selectedObjectIds,
      previousGroupIds: objects.map((object) => object.groupId),
    });
  };

  const selectedStrokes = getSelectedObjects().filter(
    (object): object is StrokeAnnotation => object.kind === 'stroke'
  );
  const currentColor = selectedStrokes.length > 0 ? selectedStrokes[0].color : COLOR_VALUES[0];

  const handleChangeColor = (color: string) => {
    if (selectedPageIndex === null || selectedStrokes.length === 0) return;
    undoController.getState().commitCommand({
      type: 'restyleObjects',
      pageIndex: selectedPageIndex,
      before: selectedStrokes.map((object) => ({ id: object.id, patch: { color: object.color } })),
      after: selectedStrokes.map((object) => ({ id: object.id, patch: { color } })),
    });
    pushRecentColor(color);
  };

  if (!hasSelection) {
    return (
      <View style={styles.container}>
        <PanelHeader title={t('pdfWorkspace.tools.lasso')} onClose={onClose} />
        <View style={[styles.actionGrid, { direction: isRTL ? 'rtl' : 'ltr' }]}>
          <ActionButton
            icon="paste"
            label={t('pdfWorkspace.layerActions.paste')}
            disabled={!hasClipboardContent()}
            onPress={handlePaste}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <PanelHeader title={t('pdfWorkspace.layerActions.title')} onClose={onClose} />

      <View style={[styles.actionGrid, { direction: isRTL ? 'rtl' : 'ltr' }]}>
        <ActionButton icon="trash" label={t('pdfWorkspace.layerActions.delete')} onPress={handleDelete} />
        <ActionButton icon="duplicate" label={t('pdfWorkspace.layerActions.duplicate')} onPress={handleDuplicate} />
        <ActionButton icon="copy" label={t('pdfWorkspace.layerActions.copy')} onPress={handleCopy} />
        <ActionButton
          icon="paste"
          label={t('pdfWorkspace.layerActions.paste')}
          disabled={!hasClipboardContent()}
          onPress={handlePaste}
        />
        <ActionButton
          icon="bring-forward"
          label={t('pdfWorkspace.layerActions.bringForward')}
          onPress={() => reorderSelection('forward')}
        />
        <ActionButton
          icon="send-back"
          label={t('pdfWorkspace.layerActions.sendBack')}
          onPress={() => reorderSelection('back')}
        />
        <ActionButton
          icon="group"
          label={t('pdfWorkspace.layerActions.group')}
          disabled={selectedObjectIds.length < 2}
          onPress={handleGroup}
        />
        <ActionButton icon="ungroup" label={t('pdfWorkspace.layerActions.ungroup')} onPress={handleUngroup} />
      </View>

      <ColorPickerSection
        presetColors={COLOR_VALUES}
        favoriteColors={favoriteColors}
        recentColors={recentColors}
        selectedColor={currentColor}
        onSelectColor={handleChangeColor}
        onToggleFavorite={toggleFavoriteColor}
        getPresetLabel={(color) => {
          const token = COLOR_BY_VALUE.get(color);
          return token ? t(`pdfWorkspace.colors.${token}`) : color;
        }}
      />
    </View>
  );
}

function ActionButton({
  icon,
  label,
  disabled = false,
  onPress,
}: {
  icon: IconName;
  label: string;
  disabled?: boolean;
  onPress: () => void;
}): ReactElement {
  const { colors } = useTheme();
  return (
    <PressableScale
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      accessibilityLabel={label}
      style={styles.actionButton}
    >
      <Icon name={icon} size={iconSize.md} color={disabled ? colors.disabled : colors.textSecondary} />
      <Text
        numberOfLines={1}
        style={[styles.actionLabel, { color: disabled ? colors.disabled : colors.textSecondary }]}
      >
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 280,
    padding: spacing.md,
    gap: spacing.md,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  actionButton: {
    width: 60,
    alignItems: 'center',
    gap: 4,
  },
  actionLabel: {
    fontSize: 11,
  },
});
