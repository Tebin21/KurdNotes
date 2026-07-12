import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { CenteredModal } from '@/components/ui/CenteredModal';
import { Button } from '@/components/ui/Button';
import { ColorSwatchPicker } from '@/features/dashboard/components/ColorSwatchPicker';
import { useRTL } from '@/hooks/useRTL';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { rtlTextStyle } from '@/utils/rtl';
import { typography } from '@/theme/typography';
import { useTheme } from '@/providers/ThemeProvider';
import type { FolderColor } from '@/types/library';

/** Ratio derived from the existing type token (theme/typography.ts), not invented. */
const HEADING2_LINE_HEIGHT_RATIO = typography.heading2.lineHeight / typography.heading2.fontSize;

interface ColorPickerSheetProps {
  visible: boolean;
  initialColor: FolderColor;
  onSubmit: (color: FolderColor) => void;
  onClose: () => void;
}

/** Dedicated color-only sheet for the "Change Folder Color" context-menu action. */
export function ColorPickerSheet({
  visible,
  initialColor,
  onSubmit,
  onClose,
}: ColorPickerSheetProps): ReactElement {
  const { t } = useTranslation();
  const { colors, fontFamilyForToken } = useTheme();
  const isRTL = useRTL();
  const tokens = useResponsiveTokens();
  const [color, setColor] = useState<FolderColor>(initialColor);

  const titleFontSize = tokens.fontSize('heading2');
  const titleLineHeight = Math.round(titleFontSize * HEADING2_LINE_HEIGHT_RATIO);

  useEffect(() => {
    if (visible) setColor(initialColor);
  }, [visible, initialColor]);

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
        {t('dashboard.actionMenu.changeColor')}
      </Text>
      <View style={[styles.colorBlock, { marginTop: tokens.spacing('xs') }]}>
        <ColorSwatchPicker value={color} onChange={setColor} />
      </View>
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
        <Button
          label={t('dashboard.nameEntry.save')}
          onPress={() => onSubmit(color)}
          style={styles.actionButton}
        />
      </View>
    </CenteredModal>
  );
}

const styles = StyleSheet.create({
  title: {},
  colorBlock: {},
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    flex: 1,
  },
});
