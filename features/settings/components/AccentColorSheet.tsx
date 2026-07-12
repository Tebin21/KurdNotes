import type { ReactElement } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { CenteredModal } from '@/components/ui/CenteredModal';
import { AccentColorPicker } from '@/features/settings/components/AccentColorPicker';
import { useRTL } from '@/hooks/useRTL';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { rtlTextStyle } from '@/utils/rtl';
import { typography } from '@/theme/typography';
import { useTheme } from '@/providers/ThemeProvider';
import type { AccentColorToken } from '@/theme/accentColors';

/** Ratio derived from the existing type token (theme/typography.ts), not invented. */
const HEADING2_LINE_HEIGHT_RATIO = typography.heading2.lineHeight / typography.heading2.fontSize;

interface AccentColorSheetProps {
  visible: boolean;
  onClose: () => void;
}

/** Applies immediately on tap and auto-closes — a standalone global preference, not a form field. */
export function AccentColorSheet({ visible, onClose }: AccentColorSheetProps): ReactElement {
  const { t } = useTranslation();
  const { colors, accentColor, setAccentColor, fontFamilyForToken } = useTheme();
  const isRTL = useRTL();
  const tokens = useResponsiveTokens();

  const titleFontSize = tokens.fontSize('heading2');
  const titleLineHeight = Math.round(titleFontSize * HEADING2_LINE_HEIGHT_RATIO);

  const handleSelect = (token: AccentColorToken) => {
    setAccentColor(token);
    onClose();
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
        {t('settings.accentColor.label')}
      </Text>
      <AccentColorPicker value={accentColor} onChange={handleSelect} />
    </CenteredModal>
  );
}

const styles = StyleSheet.create({
  title: {},
});
