import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { IconButton } from '@/components/ui/IconButton';
import { useRTL } from '@/hooks/useRTL';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { rtlTextStyle } from '@/utils/rtl';
import { useTheme } from '@/providers/ThemeProvider';

interface PanelHeaderProps {
  title: string;
  onClose: () => void;
}

/** Title + close row shared by every contextual FloatingPanel's content. */
export function PanelHeader({ title, onClose }: PanelHeaderProps): ReactElement {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const isRTL = useRTL();
  const tokens = useResponsiveTokens();

  return (
    <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
      <Text
        style={[
          styles.title,
          { color: colors.textPrimary, fontSize: tokens.fontSize('bodySmall'), ...rtlTextStyle(isRTL) },
        ]}
      >
        {title}
      </Text>
      <IconButton
        name="close"
        variant="ghost"
        size={32}
        iconSize={16}
        accessibilityLabel={t('pdfWorkspace.close')}
        onPress={onClose}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
    fontWeight: '600',
  },
});
