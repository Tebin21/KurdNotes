import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { PressableScale } from '@/components/ui/PressableScale';
import { PanelHeader } from '@/features/pdfWorkspace/components/panels/PanelHeader';
import { ColorPickerSection } from '@/features/pdfWorkspace/components/panels/ColorPickerSection';
import { useRTL } from '@/hooks/useRTL';
import { useTheme } from '@/providers/ThemeProvider';
import { useAnnotationStore } from '@/store/annotationStore';
import {
  HIGHLIGHTER_COLOR_TOKENS,
  highlighterColors,
  type HighlighterColorToken,
} from '@/theme/annotationColors';
import { spacing } from '@/theme/spacing';

const OPACITY_PRESETS = [0.2, 0.35, 0.5];
const HIGHLIGHTER_COLOR_VALUES = HIGHLIGHTER_COLOR_TOKENS.map((token) => highlighterColors[token]);
const HIGHLIGHTER_COLOR_BY_VALUE = new Map<string, HighlighterColorToken>(
  HIGHLIGHTER_COLOR_TOKENS.map((token) => [highlighterColors[token], token])
);

interface HighlighterOptionsPanelProps {
  onClose: () => void;
}

export function HighlighterOptionsPanel({ onClose }: HighlighterOptionsPanelProps): ReactElement {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const isRTL = useRTL();

  const highlighter = useAnnotationStore((state) => state.toolPreferences.highlighter);
  const favoriteHighlighterColors = useAnnotationStore(
    (state) => state.toolPreferences.favoriteHighlighterColors
  );
  const recentColors = useAnnotationStore((state) => state.toolPreferences.recentColors);
  const setHighlighterColor = useAnnotationStore((state) => state.setHighlighterColor);
  const setHighlighterOpacity = useAnnotationStore((state) => state.setHighlighterOpacity);
  const toggleFavoriteHighlighterColor = useAnnotationStore(
    (state) => state.toggleFavoriteHighlighterColor
  );
  const pushRecentColor = useAnnotationStore((state) => state.pushRecentColor);

  const handleSelectColor = (color: string) => {
    setHighlighterColor(color);
    pushRecentColor(color);
  };

  return (
    <View style={styles.container}>
      <PanelHeader title={t('pdfWorkspace.tools.highlighter')} onClose={onClose} />

      <ColorPickerSection
        presetColors={HIGHLIGHTER_COLOR_VALUES}
        favoriteColors={favoriteHighlighterColors}
        recentColors={recentColors}
        selectedColor={highlighter.color}
        onSelectColor={handleSelectColor}
        onToggleFavorite={toggleFavoriteHighlighterColor}
        getPresetLabel={(color) => {
          const token = HIGHLIGHTER_COLOR_BY_VALUE.get(color);
          return token ? t(`pdfWorkspace.colors.${token}`) : color;
        }}
      />

      <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
        {OPACITY_PRESETS.map((opacityValue) => {
          const isSelected = opacityValue === highlighter.opacity;
          return (
            <PressableScale
              key={opacityValue}
              onPress={() => setHighlighterOpacity(opacityValue)}
              accessibilityLabel={t('pdfWorkspace.opacity', { value: Math.round(opacityValue * 100) })}
              accessibilityState={{ selected: isSelected }}
              style={[
                styles.opacitySwatch,
                {
                  backgroundColor: highlighter.color,
                  opacity: opacityValue,
                  borderColor: isSelected ? colors.primary : 'transparent',
                },
              ]}
            >
              {null}
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 240,
    padding: spacing.md,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  opacitySwatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
  },
});
