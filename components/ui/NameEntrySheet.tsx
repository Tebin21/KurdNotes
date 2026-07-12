import { useState } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { CenteredModal } from '@/components/ui/CenteredModal';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { useRTL } from '@/hooks/useRTL';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { rtlTextStyle } from '@/utils/rtl';
import { typography } from '@/theme/typography';
import { useTheme } from '@/providers/ThemeProvider';

/** Ratio derived from the existing type token (theme/typography.ts), not invented. */
const HEADING2_LINE_HEIGHT_RATIO = typography.heading2.lineHeight / typography.heading2.fontSize;

interface NameEntrySheetProps {
  visible: boolean;
  title: string;
  submitLabel: string;
  initialValue?: string;
  onSubmit: (name: string) => void;
  onClose: () => void;
}

/** Single parameterized sheet reused for create/rename of folders/files and editing the display name. */
export function NameEntrySheet({
  visible,
  title,
  submitLabel,
  initialValue = '',
  onSubmit,
  onClose,
}: NameEntrySheetProps): ReactElement {
  const { t } = useTranslation();
  const { colors, fontFamilyForToken } = useTheme();
  const isRTL = useRTL();
  const tokens = useResponsiveTokens();
  const [name, setName] = useState(initialValue);
  const [wasVisible, setWasVisible] = useState(visible);

  const titleFontSize = tokens.fontSize('heading2');
  const titleLineHeight = Math.round(titleFontSize * HEADING2_LINE_HEIGHT_RATIO);

  // Reset the form fields the moment the sheet opens — adjusted during
  // render (React's recommended pattern for syncing state to a prop)
  // rather than an effect, so opening never costs an extra render-then-
  // effect round trip. Matches CenteredModal.tsx's own mount-state pattern.
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setName(initialValue);
    }
  }

  const handleSubmit = (): void => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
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
            alignSelf: isRTL ? 'flex-end' : 'flex-start',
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
      <View
        style={[
          styles.actions,
          { direction: isRTL ? 'rtl' : 'ltr', gap: tokens.spacing('sm'), marginTop: tokens.spacing('lg') },
        ]}
      >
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
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    flex: 1,
  },
});
