import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { IconButton } from '@/components/ui/IconButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { PanelHeader } from '@/features/pdfWorkspace/components/panels/PanelHeader';
import { ColorPickerSection } from '@/features/pdfWorkspace/components/panels/ColorPickerSection';
import { useRTL } from '@/hooks/useRTL';
import { useTheme } from '@/providers/ThemeProvider';
import { useAnnotationStore } from '@/store/annotationStore';
import { PEN_COLOR_TOKENS, penColors, type PenColorToken } from '@/theme/annotationColors';
import { spacing } from '@/theme/spacing';
import type { PenSubtype } from '@/types/annotation';

const PEN_SUBTYPES: PenSubtype[] = ['ballpoint', 'fountain', 'marker'];
const THICKNESS_PRESETS = [2, 4, 7, 11];
const PEN_COLOR_VALUES = PEN_COLOR_TOKENS.map((token) => penColors[token]);
const PEN_COLOR_BY_VALUE = new Map<string, PenColorToken>(
  PEN_COLOR_TOKENS.map((token) => [penColors[token], token])
);

interface PenOptionsPanelProps {
  onClose: () => void;
}

export function PenOptionsPanel({ onClose }: PenOptionsPanelProps): ReactElement {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const isRTL = useRTL();

  const pen = useAnnotationStore((state) => state.toolPreferences.pen);
  const favoriteColors = useAnnotationStore((state) => state.toolPreferences.favoriteColors);
  const recentColors = useAnnotationStore((state) => state.toolPreferences.recentColors);
  const favoritePenPresets = useAnnotationStore((state) => state.toolPreferences.favoritePenPresets);
  const setPenSubtype = useAnnotationStore((state) => state.setPenSubtype);
  const setPenColor = useAnnotationStore((state) => state.setPenColor);
  const setPenWidth = useAnnotationStore((state) => state.setPenWidth);
  const toggleFavoriteColor = useAnnotationStore((state) => state.toggleFavoriteColor);
  const pushRecentColor = useAnnotationStore((state) => state.pushRecentColor);
  const toggleFavoritePenPreset = useAnnotationStore((state) => state.toggleFavoritePenPreset);
  const pushRecentPenPreset = useAnnotationStore((state) => state.pushRecentPenPreset);

  const currentColor = pen.colorByPreset[pen.subtype];
  const currentWidth = pen.widthByPreset[pen.subtype];
  const isCurrentPresetFavorite = favoritePenPresets.some(
    (preset) => preset.subtype === pen.subtype && preset.color === currentColor && preset.width === currentWidth
  );

  const handleSelectColor = (color: string) => {
    setPenColor(color);
    pushRecentColor(color);
  };

  const applyPreset = (preset: { subtype: PenSubtype; color: string; width: number }) => {
    setPenSubtype(preset.subtype);
    setPenColor(preset.color);
    setPenWidth(preset.width);
    pushRecentPenPreset(preset);
  };

  return (
    <View style={styles.container}>
      <PanelHeader title={t('pdfWorkspace.tools.pen')} onClose={onClose} />

      {favoritePenPresets.length > 0 ? (
        <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
          {favoritePenPresets.map((preset, index) => (
            <PressableScale
              // eslint-disable-next-line react/no-array-index-key
              key={`${preset.subtype}-${preset.color}-${preset.width}-${index}`}
              onPress={() => applyPreset(preset)}
              accessibilityLabel={t('pdfWorkspace.favoritePenPreset', {
                subtype: t(`pdfWorkspace.penSubtypes.${preset.subtype}`),
              })}
              style={[styles.presetChip, { backgroundColor: preset.color }]}
            >
              {null}
            </PressableScale>
          ))}
        </View>
      ) : null}

      <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr', alignItems: 'center' }]}>
        {PEN_SUBTYPES.map((subtype) => {
          const isActive = subtype === pen.subtype;
          return (
            <PressableScale
              key={subtype}
              onPress={() => setPenSubtype(subtype)}
              accessibilityLabel={t(`pdfWorkspace.penSubtypes.${subtype}`)}
              accessibilityState={{ selected: isActive }}
              style={[
                styles.subtypeChip,
                { backgroundColor: isActive ? colors.primaryMuted : colors.surface },
              ]}
            >
              <Text style={{ color: isActive ? colors.primary : colors.textSecondary, fontSize: 13 }}>
                {t(`pdfWorkspace.penSubtypes.${subtype}`)}
              </Text>
            </PressableScale>
          );
        })}
        <IconButton
          name={isCurrentPresetFavorite ? 'star-filled' : 'star'}
          variant="ghost"
          size={32}
          iconSize={16}
          accessibilityLabel={t('pdfWorkspace.toggleFavoritePenPreset')}
          onPress={() => toggleFavoritePenPreset({ subtype: pen.subtype, color: currentColor, width: currentWidth })}
        />
      </View>

      <ColorPickerSection
        presetColors={PEN_COLOR_VALUES}
        favoriteColors={favoriteColors}
        recentColors={recentColors}
        selectedColor={currentColor}
        onSelectColor={handleSelectColor}
        onToggleFavorite={toggleFavoriteColor}
        getPresetLabel={(color) => {
          const token = PEN_COLOR_BY_VALUE.get(color);
          return token ? t(`pdfWorkspace.colors.${token}`) : color;
        }}
      />

      <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
        {THICKNESS_PRESETS.map((width) => {
          const isSelected = width === currentWidth;
          const dotSize = width + 4;
          return (
            <PressableScale
              key={width}
              onPress={() => setPenWidth(width)}
              accessibilityLabel={t('pdfWorkspace.thickness', { value: width })}
              accessibilityState={{ selected: isSelected }}
              style={[
                styles.thicknessSlot,
                { backgroundColor: isSelected ? colors.primaryMuted : colors.surface },
              ]}
            >
              <View
                style={{
                  width: dotSize,
                  height: dotSize,
                  borderRadius: dotSize / 2,
                  backgroundColor: isSelected ? colors.primary : colors.textSecondary,
                }}
              />
            </PressableScale>
          );
        })}
      </View>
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
  subtypeChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 999,
  },
  presetChip: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  thicknessSlot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
