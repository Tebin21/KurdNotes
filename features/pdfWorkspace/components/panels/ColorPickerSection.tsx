import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { IconButton } from '@/components/ui/IconButton';
import { TextField } from '@/components/ui/TextField';
import { ColorSwatchRow } from '@/features/pdfWorkspace/components/panels/ColorSwatchRow';
import { normalizeHexColor } from '@/features/pdfWorkspace/utils/colorFormat';
import { spacing } from '@/theme/spacing';

interface ColorPickerSectionProps {
  presetColors: string[];
  getPresetLabel: (color: string) => string;
  favoriteColors: string[];
  recentColors: string[];
  selectedColor: string;
  onSelectColor: (color: string) => void;
  onToggleFavorite: (color: string) => void;
}

/**
 * The richer color-picking section every draw-capable tool's panel embeds:
 * favorites, recents, quick presets, and a hex input with a favorite toggle.
 * Not a separate FloatingPanel of its own — nesting a second floating panel
 * from inside one already open adds real anchor/positioning complexity for
 * a picker that fits comfortably inline, so this is a section the calling
 * panel (pen/highlighter/lasso options) embeds directly instead.
 */
export function ColorPickerSection({
  presetColors,
  getPresetLabel,
  favoriteColors,
  recentColors,
  selectedColor,
  onSelectColor,
  onToggleFavorite,
}: ColorPickerSectionProps): ReactElement {
  const { t } = useTranslation();
  const [hexInput, setHexInput] = useState(selectedColor);

  useEffect(() => {
    setHexInput(selectedColor);
  }, [selectedColor]);

  const commitHexInput = () => {
    const normalized = normalizeHexColor(hexInput);
    if (normalized) {
      onSelectColor(normalized);
    } else {
      setHexInput(selectedColor);
    }
  };

  const isFavorite = favoriteColors.includes(selectedColor);

  return (
    <View style={{ gap: spacing.sm }}>
      {favoriteColors.length > 0 ? (
        <ColorSwatchRow
          colors={favoriteColors}
          selectedColor={selectedColor}
          onSelect={onSelectColor}
          getAccessibilityLabel={(color) => t('pdfWorkspace.favoriteColor', { color: getPresetLabel(color) })}
        />
      ) : null}
      {recentColors.length > 0 ? (
        <ColorSwatchRow
          colors={recentColors}
          selectedColor={selectedColor}
          onSelect={onSelectColor}
          getAccessibilityLabel={(color) => t('pdfWorkspace.recentColor', { color: getPresetLabel(color) })}
        />
      ) : null}
      <ColorSwatchRow
        colors={presetColors}
        selectedColor={selectedColor}
        onSelect={onSelectColor}
        getAccessibilityLabel={getPresetLabel}
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <View style={{ flex: 1 }}>
          <TextField
            label={t('pdfWorkspace.hexLabel')}
            value={hexInput}
            onChangeText={setHexInput}
            onBlur={commitHexInput}
            onSubmitEditing={commitHexInput}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={7}
          />
        </View>
        <IconButton
          name={isFavorite ? 'star-filled' : 'star'}
          variant="ghost"
          accessibilityLabel={t('pdfWorkspace.toggleFavoriteColor')}
          onPress={() => onToggleFavorite(selectedColor)}
        />
      </View>
    </View>
  );
}
