import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { PanelHeader } from '@/features/pdfWorkspace/components/panels/PanelHeader';
import { ColorPickerSection } from '@/features/pdfWorkspace/components/panels/ColorPickerSection';
import {
  useAnnotationDocumentStore,
  useSelectionStore,
  useUndoRedoController,
} from '@/features/pdfWorkspace/state/AnnotationDocumentProvider';
import { useRTL } from '@/hooks/useRTL';
import { useTheme } from '@/providers/ThemeProvider';
import { useAnnotationStore } from '@/store/annotationStore';
import { iconSize } from '@/theme/iconSize';
import { PEN_COLOR_TOKENS, penColors, type PenColorToken } from '@/theme/annotationColors';
import { spacing } from '@/theme/spacing';
import type { ImageAnnotation } from '@/types/annotation';

const OPACITY_PRESETS = [0.4, 0.7, 1];
const BORDER_WIDTH_PRESETS = [0, 2, 4];
const CORNER_RADIUS_PRESETS = [0, 12, 28];
const DEFAULT_SHADOW: NonNullable<ImageAnnotation['shadow']> = { opacity: 0.25, radius: 10, offsetX: 0, offsetY: 6 };
const BORDER_COLOR_VALUES = PEN_COLOR_TOKENS.map((token) => penColors[token]);
const BORDER_COLOR_BY_VALUE = new Map<string, PenColorToken>(
  PEN_COLOR_TOKENS.map((token) => [penColors[token], token])
);

interface ImageOptionsPanelProps {
  onClose: () => void;
}

/**
 * Registered as the image tool's panel — but unlike pen/highlighter/shape,
 * there's no "style for the next thing you place" here (opacity/border/
 * shadow only make sense once a real image exists). Insertion itself happens
 * via a canvas tap while the image tool is active (useImagePlacement.ts,
 * mirrors the text tool's tap-to-place flow); this panel edits whichever
 * image is currently selected, the same restyleObjects-command pattern
 * LayerActionsPanel already uses for stroke recolor.
 */
export function ImageOptionsPanel({ onClose }: ImageOptionsPanelProps): ReactElement {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const isRTL = useRTL();
  const undoController = useUndoRedoController();
  const favoriteColors = useAnnotationStore((state) => state.toolPreferences.favoriteColors);
  const recentColors = useAnnotationStore((state) => state.toolPreferences.recentColors);
  const toggleFavoriteColor = useAnnotationStore((state) => state.toggleFavoriteColor);
  const pushRecentColor = useAnnotationStore((state) => state.pushRecentColor);

  const selectedPageIndex = useSelectionStore((state) => state.pageIndex);
  const selectedObjectIds = useSelectionStore((state) => state.objectIds);
  const selectedImage = useAnnotationDocumentStore((state) => {
    if (selectedPageIndex === null || selectedObjectIds.length !== 1) return null;
    const object = (state.pagesById[selectedPageIndex]?.objects ?? []).find(
      (candidate) => candidate.id === selectedObjectIds[0]
    );
    return object && object.kind === 'image' ? object : null;
  });

  const applyPatch = (patch: Partial<ImageAnnotation>) => {
    if (selectedPageIndex === null || !selectedImage) return;
    const before: Partial<ImageAnnotation> = {};
    for (const key of Object.keys(patch) as (keyof ImageAnnotation)[]) {
      (before as Record<string, unknown>)[key] = selectedImage[key];
    }
    undoController.getState().commitCommand({
      type: 'restyleObjects',
      pageIndex: selectedPageIndex,
      before: [{ id: selectedImage.id, patch: before }],
      after: [{ id: selectedImage.id, patch }],
    });
  };

  if (!selectedImage) {
    return (
      <View style={styles.container}>
        <PanelHeader title={t('pdfWorkspace.tools.image')} onClose={onClose} />
        <Text style={{ color: colors.textSecondary, fontSize: 13 }}>{t('pdfWorkspace.imageInsertHint')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <PanelHeader title={t('pdfWorkspace.tools.image')} onClose={onClose} />

      <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
        <PressableScale
          onPress={() => applyPatch({ flipHorizontal: !selectedImage.flipHorizontal })}
          accessibilityLabel={t('pdfWorkspace.flipHorizontal')}
          accessibilityState={{ selected: selectedImage.flipHorizontal }}
          style={[
            styles.toggleSlot,
            { backgroundColor: selectedImage.flipHorizontal ? colors.primaryMuted : colors.surface },
          ]}
        >
          <Icon
            name="flip-horizontal"
            size={iconSize.md}
            color={selectedImage.flipHorizontal ? colors.primary : colors.textSecondary}
          />
        </PressableScale>
        <PressableScale
          onPress={() => applyPatch({ flipVertical: !selectedImage.flipVertical })}
          accessibilityLabel={t('pdfWorkspace.flipVertical')}
          accessibilityState={{ selected: selectedImage.flipVertical }}
          style={[
            styles.toggleSlot,
            { backgroundColor: selectedImage.flipVertical ? colors.primaryMuted : colors.surface },
          ]}
        >
          <Icon
            name="flip-vertical"
            size={iconSize.md}
            color={selectedImage.flipVertical ? colors.primary : colors.textSecondary}
          />
        </PressableScale>
      </View>

      <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
        {OPACITY_PRESETS.map((opacityValue) => {
          const isSelected = opacityValue === selectedImage.opacity;
          return (
            <PressableScale
              key={opacityValue}
              onPress={() => applyPatch({ opacity: opacityValue })}
              accessibilityLabel={t('pdfWorkspace.opacity', { value: Math.round(opacityValue * 100) })}
              accessibilityState={{ selected: isSelected }}
              style={[
                styles.presetChip,
                { backgroundColor: isSelected ? colors.primaryMuted : colors.surface },
              ]}
            >
              <Text style={{ color: isSelected ? colors.primary : colors.textSecondary, fontSize: 12 }}>
                {Math.round(opacityValue * 100)}%
              </Text>
            </PressableScale>
          );
        })}
      </View>

      <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
        {CORNER_RADIUS_PRESETS.map((radiusValue) => {
          const isSelected = radiusValue === selectedImage.cornerRadius;
          return (
            <PressableScale
              key={radiusValue}
              onPress={() => applyPatch({ cornerRadius: radiusValue })}
              accessibilityLabel={t('pdfWorkspace.cornerRadius', { value: radiusValue })}
              accessibilityState={{ selected: isSelected }}
              style={[
                styles.radiusSlot,
                {
                  borderRadius: Math.min(radiusValue, 18),
                  backgroundColor: isSelected ? colors.primaryMuted : colors.surface,
                  borderColor: isSelected ? colors.primary : colors.border,
                },
              ]}
            >
              {null}
            </PressableScale>
          );
        })}
      </View>

      <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
        {BORDER_WIDTH_PRESETS.map((widthValue) => {
          const isSelected = widthValue === selectedImage.borderWidth;
          return (
            <PressableScale
              key={widthValue}
              onPress={() => applyPatch({ borderWidth: widthValue })}
              accessibilityLabel={t('pdfWorkspace.borderWidth', { value: widthValue })}
              accessibilityState={{ selected: isSelected }}
              style={[
                styles.presetChip,
                { backgroundColor: isSelected ? colors.primaryMuted : colors.surface },
              ]}
            >
              <Text style={{ color: isSelected ? colors.primary : colors.textSecondary, fontSize: 12 }}>
                {widthValue === 0 ? t('pdfWorkspace.noFill') : widthValue}
              </Text>
            </PressableScale>
          );
        })}
      </View>

      {selectedImage.borderWidth > 0 ? (
        <ColorPickerSection
          presetColors={BORDER_COLOR_VALUES}
          favoriteColors={favoriteColors}
          recentColors={recentColors}
          selectedColor={selectedImage.borderColor}
          onSelectColor={(color) => {
            applyPatch({ borderColor: color });
            pushRecentColor(color);
          }}
          onToggleFavorite={toggleFavoriteColor}
          getPresetLabel={(color) => {
            const token = BORDER_COLOR_BY_VALUE.get(color);
            return token ? t(`pdfWorkspace.colors.${token}`) : color;
          }}
        />
      ) : null}

      <PressableScale
        onPress={() => applyPatch({ shadow: selectedImage.shadow ? null : DEFAULT_SHADOW })}
        accessibilityLabel={t('pdfWorkspace.toggleShadow')}
        accessibilityState={{ selected: selectedImage.shadow !== null }}
        style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr', alignItems: 'center', gap: spacing.sm }]}
      >
        <View
          style={[
            styles.checkbox,
            {
              backgroundColor: selectedImage.shadow ? colors.primary : 'transparent',
              borderColor: selectedImage.shadow ? colors.primary : colors.border,
            },
          ]}
        >
          {selectedImage.shadow ? <Icon name="check" size={12} color={colors.surface} /> : null}
        </View>
        <Text style={{ color: colors.textPrimary, fontSize: 13, flex: 1 }}>{t('pdfWorkspace.toggleShadow')}</Text>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 260,
    padding: spacing.md,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  toggleSlot: {
    width: 44,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetChip: {
    minWidth: 44,
    height: 32,
    paddingHorizontal: spacing.sm,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radiusSlot: {
    width: 36,
    height: 36,
    borderWidth: 1.5,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
