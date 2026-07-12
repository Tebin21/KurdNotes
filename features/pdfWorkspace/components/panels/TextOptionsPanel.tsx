import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon, type IconName } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { PanelHeader } from '@/features/pdfWorkspace/components/panels/PanelHeader';
import { ColorPickerSection } from '@/features/pdfWorkspace/components/panels/ColorPickerSection';
import { useRTL } from '@/hooks/useRTL';
import { useTheme } from '@/providers/ThemeProvider';
import { useAnnotationStore } from '@/store/annotationStore';
import { PEN_COLOR_TOKENS, penColors, type PenColorToken } from '@/theme/annotationColors';
import { iconSize } from '@/theme/iconSize';
import { spacing } from '@/theme/spacing';
import type { TextBoxAnnotation } from '@/types/annotation';

const FONT_SIZE_PRESETS = [13, 16, 20, 26];
const ALIGNMENTS: TextBoxAnnotation['alignment'][] = ['start', 'center', 'end'];
const ALIGNMENT_ICONS: Record<TextBoxAnnotation['alignment'], IconName> = {
  start: 'align-start',
  center: 'align-center',
  end: 'align-end',
};
const LIST_STYLES: TextBoxAnnotation['listStyle'][] = ['none', 'bullet', 'number'];
const TEXT_COLOR_VALUES = PEN_COLOR_TOKENS.map((token) => penColors[token]);
const TEXT_COLOR_BY_VALUE = new Map<string, PenColorToken>(PEN_COLOR_TOKENS.map((token) => [penColors[token], token]));

interface TextOptionsPanelProps {
  onClose: () => void;
}

export function TextOptionsPanel({ onClose }: TextOptionsPanelProps): ReactElement {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const isRTL = useRTL();

  const text = useAnnotationStore((state) => state.toolPreferences.text);
  const favoriteColors = useAnnotationStore((state) => state.toolPreferences.favoriteColors);
  const recentColors = useAnnotationStore((state) => state.toolPreferences.recentColors);
  const setTextStyle = useAnnotationStore((state) => state.setTextStyle);
  const toggleFavoriteColor = useAnnotationStore((state) => state.toggleFavoriteColor);
  const pushRecentColor = useAnnotationStore((state) => state.pushRecentColor);

  const handleSelectColor = (color: string) => {
    setTextStyle({ color });
    pushRecentColor(color);
  };

  return (
    <View style={styles.container}>
      <PanelHeader title={t('pdfWorkspace.tools.text')} onClose={onClose} />

      <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
        <ToggleIconButton
          icon="bold"
          active={text.bold}
          label={t('pdfWorkspace.textStyle.bold')}
          onPress={() => setTextStyle({ bold: !text.bold })}
        />
        <ToggleIconButton
          icon="italic"
          active={text.italic}
          label={t('pdfWorkspace.textStyle.italic')}
          onPress={() => setTextStyle({ italic: !text.italic })}
        />
        <ToggleIconButton
          icon="underline"
          active={text.underline}
          label={t('pdfWorkspace.textStyle.underline')}
          onPress={() => setTextStyle({ underline: !text.underline })}
        />
        {ALIGNMENTS.map((alignment) => (
          <ToggleIconButton
            key={alignment}
            icon={ALIGNMENT_ICONS[alignment]}
            active={text.alignment === alignment}
            label={t(`pdfWorkspace.textStyle.align.${alignment}`)}
            onPress={() => setTextStyle({ alignment })}
          />
        ))}
      </View>

      <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
        {LIST_STYLES.map((listStyle) => (
          <PressableScale
            key={listStyle}
            onPress={() => setTextStyle({ listStyle })}
            accessibilityLabel={t(`pdfWorkspace.textStyle.list.${listStyle}`)}
            accessibilityState={{ selected: text.listStyle === listStyle }}
            style={[
              styles.chip,
              { backgroundColor: text.listStyle === listStyle ? colors.primaryMuted : colors.surface },
            ]}
          >
            {listStyle === 'none' ? (
              <Icon
                name="close"
                size={iconSize.sm}
                color={text.listStyle === listStyle ? colors.primary : colors.textSecondary}
              />
            ) : (
              <Icon
                name={listStyle === 'bullet' ? 'list' : 'list-numbered'}
                size={iconSize.sm}
                color={text.listStyle === listStyle ? colors.primary : colors.textSecondary}
              />
            )}
          </PressableScale>
        ))}
      </View>

      <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
        {FONT_SIZE_PRESETS.map((size) => {
          const isSelected = size === text.fontSize;
          return (
            <PressableScale
              key={size}
              onPress={() => setTextStyle({ fontSize: size })}
              accessibilityLabel={t('pdfWorkspace.thickness', { value: size })}
              accessibilityState={{ selected: isSelected }}
              style={[styles.chip, { backgroundColor: isSelected ? colors.primaryMuted : colors.surface }]}
            >
              <Icon name="text" size={Math.round(iconSize.sm * (size / 16))} color={isSelected ? colors.primary : colors.textSecondary} />
            </PressableScale>
          );
        })}
      </View>

      <ColorPickerSection
        presetColors={TEXT_COLOR_VALUES}
        favoriteColors={favoriteColors}
        recentColors={recentColors}
        selectedColor={text.color}
        onSelectColor={handleSelectColor}
        onToggleFavorite={toggleFavoriteColor}
        getPresetLabel={(color) => {
          const token = TEXT_COLOR_BY_VALUE.get(color);
          return token ? t(`pdfWorkspace.colors.${token}`) : color;
        }}
      />

      <PressableScale
        onPress={() => setTextStyle({ backgroundColor: text.backgroundColor ? null : '#FFF7CC' })}
        accessibilityLabel={t('pdfWorkspace.textStyle.background')}
        accessibilityState={{ selected: text.backgroundColor !== null }}
        style={[
          styles.chip,
          styles.backgroundToggle,
          { backgroundColor: text.backgroundColor ?? colors.surface, borderColor: colors.border },
        ]}
      >
        {null}
      </PressableScale>
    </View>
  );
}

function ToggleIconButton({
  icon,
  active,
  label,
  onPress,
}: {
  icon: IconName;
  active: boolean;
  label: string;
  onPress: () => void;
}): ReactElement {
  const { colors } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      style={[styles.chip, { backgroundColor: active ? colors.primaryMuted : colors.surface }]}
    >
      <Icon name={icon} size={iconSize.sm} color={active ? colors.primary : colors.textSecondary} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 280,
    padding: spacing.md,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backgroundToggle: {
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
});
