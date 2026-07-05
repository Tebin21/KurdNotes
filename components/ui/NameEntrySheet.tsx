import { useState } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { CenteredModal } from '@/components/ui/CenteredModal';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { ColorSwatchPicker } from '@/features/dashboard/components/ColorSwatchPicker';
import { useRTL } from '@/hooks/useRTL';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { rtlTextStyle } from '@/utils/rtl';
import { typography } from '@/theme/typography';
import { useTheme } from '@/providers/ThemeProvider';
import type { FolderColor } from '@/types/library';

/** Ratios derived from the existing type tokens (theme/typography.ts), not invented. */
const HEADING2_LINE_HEIGHT_RATIO = typography.heading2.lineHeight / typography.heading2.fontSize;
const BODY_SMALL_LINE_HEIGHT_RATIO = typography.bodySmall.lineHeight / typography.bodySmall.fontSize;

interface NameEntrySheetProps {
  visible: boolean;
  title: string;
  submitLabel: string;
  initialValue?: string;
  showColorPicker?: boolean;
  initialColor?: FolderColor;
  onSubmit: (name: string, color?: FolderColor) => void;
  onClose: () => void;
}

/** Single parameterized sheet reused for create/rename of folders/files and editing the display name. */
export function NameEntrySheet({
  visible,
  title,
  submitLabel,
  initialValue = '',
  showColorPicker = false,
  initialColor = 'green',
  onSubmit,
  onClose,
}: NameEntrySheetProps): ReactElement {
  const { t } = useTranslation();
  const { colors, fontFamilyForToken } = useTheme();
  const isRTL = useRTL();
  const tokens = useResponsiveTokens();
  const [name, setName] = useState(initialValue);
  const [color, setColor] = useState<FolderColor>(initialColor);
  const [wasVisible, setWasVisible] = useState(visible);

  const titleFontSize = tokens.fontSize('heading2');
  const titleLineHeight = Math.round(titleFontSize * HEADING2_LINE_HEIGHT_RATIO);
  const colorLabelFontSize = tokens.fontSize('bodySmall');
  const colorLabelLineHeight = Math.round(colorLabelFontSize * BODY_SMALL_LINE_HEIGHT_RATIO);

  // Reset the form fields the moment the sheet opens — adjusted during
  // render (React's recommended pattern for syncing state to a prop)
  // rather than an effect, so opening never costs an extra render-then-
  // effect round trip. Matches CenteredModal.tsx's own mount-state pattern.
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setName(initialValue);
      setColor(initialColor);
    }
  }

  const handleSubmit = (): void => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onSubmit(trimmed, showColorPicker ? color : undefined);
  };

  return (
    <CenteredModal visible={visible} onClose={onClose}>
      <Text
        style={[
          styles.title,
          {
            color: colors.textPrimary,
            fontFamily: fontFamilyForToken('heading2'),
            fontSize: titleFontSize,
            lineHeight: titleLineHeight,
            marginBottom: tokens.spacing('md'),
            ...rtlTextStyle(isRTL),
          },
        ]}
      >
        {title}
      </Text>
      <TextField
        label={t('dashboard.nameEntry.nameLabel')}
        value={name}
        onChangeText={setName}
        autoFocus
      />
      {showColorPicker ? (
        <View style={[styles.colorBlock, { marginTop: tokens.spacing('xs') }]}>
          <Text
            style={[
              styles.colorLabel,
              {
                color: colors.textSecondary,
                fontFamily: fontFamilyForToken('bodySmall'),
                fontSize: colorLabelFontSize,
                lineHeight: colorLabelLineHeight,
                marginBottom: tokens.spacing('sm'),
                ...rtlTextStyle(isRTL),
              },
            ]}
          >
            {t('dashboard.nameEntry.colorLabel')}
          </Text>
          <ColorSwatchPicker value={color} onChange={setColor} />
        </View>
      ) : null}
      <View style={[styles.actions, { gap: tokens.spacing('sm'), marginTop: tokens.spacing('lg') }]}>
        <Button
          label={t('dashboard.nameEntry.cancel')}
          variant="secondary"
          onPress={onClose}
          style={styles.actionButton}
        />
        <Button label={submitLabel} onPress={handleSubmit} style={styles.actionButton} />
      </View>
    </CenteredModal>
  );
}

const styles = StyleSheet.create({
  title: {},
  colorBlock: {},
  colorLabel: {},
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    flex: 1,
  },
});
