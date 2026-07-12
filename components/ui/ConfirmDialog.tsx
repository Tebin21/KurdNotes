import type { ReactElement } from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { Button } from '@/components/ui/Button';
import { CenteredModal } from '@/components/ui/CenteredModal';
import { useRTL } from '@/hooks/useRTL';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { rtlTextStyle } from '@/utils/rtl';
import { typography } from '@/theme/typography';
import { useTheme } from '@/providers/ThemeProvider';

/** Ratios derived from the existing type tokens (theme/typography.ts), not invented. */
const HEADING2_LINE_HEIGHT_RATIO = typography.heading2.lineHeight / typography.heading2.fontSize;
const BODY_LINE_HEIGHT_RATIO = typography.body.lineHeight / typography.body.fontSize;

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel,
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps): ReactElement {
  const { colors, fontFamilyForToken } = useTheme();
  const isRTL = useRTL();
  const tokens = useResponsiveTokens();

  const titleFontSize = tokens.fontSize('heading2');
  const titleLineHeight = Math.round(titleFontSize * HEADING2_LINE_HEIGHT_RATIO);
  const messageFontSize = tokens.fontSize('body');
  const messageLineHeight = Math.round(messageFontSize * BODY_LINE_HEIGHT_RATIO);

  return (
    <CenteredModal visible={visible} onClose={onCancel} dismissAccessibilityLabel={cancelLabel}>
      <Text
        style={[
          styles.title,
          {
            color: colors.textPrimary,
            fontFamily: fontFamilyForToken('heading2'),
            fontSize: titleFontSize,
            lineHeight: titleLineHeight,
            ...rtlTextStyle(isRTL),
            alignSelf: isRTL ? 'flex-end' : 'flex-start',
          },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          styles.message,
          {
            color: colors.textSecondary,
            fontFamily: fontFamilyForToken('body'),
            fontSize: messageFontSize,
            lineHeight: messageLineHeight,
            marginTop: tokens.spacing('sm'),
            ...rtlTextStyle(isRTL),
          },
        ]}
      >
        {message}
      </Text>
      <View
        style={[
          styles.actions,
          { direction: isRTL ? 'rtl' : 'ltr', gap: tokens.spacing('sm'), marginTop: tokens.spacing('lg') },
        ]}
      >
        <Button
          label={cancelLabel}
          variant="secondary"
          onPress={onCancel}
          style={styles.actionButton}
        />
        <Button
          label={confirmLabel}
          variant="primary"
          onPress={onConfirm}
          style={[styles.actionButton, destructive ? { backgroundColor: colors.danger } : undefined]}
        />
      </View>
    </CenteredModal>
  );
}

const styles = StyleSheet.create({
  title: {},
  message: {},
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    flex: 1,
  },
});
