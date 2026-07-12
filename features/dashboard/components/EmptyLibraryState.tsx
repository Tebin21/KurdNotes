import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { EmptyFolderIllustration } from '@/components/illustrations/EmptyFolderIllustration';
import { typography } from '@/theme/typography';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useRTL } from '@/hooks/useRTL';
import { rtlTextStyle } from '@/utils/rtl';
import { useTheme } from '@/providers/ThemeProvider';

/** Ratios derived from the existing type tokens (theme/typography.ts), not invented. */
const HEADING2_LINE_HEIGHT_RATIO = typography.heading2.lineHeight / typography.heading2.fontSize;
const BODY_LINE_HEIGHT_RATIO = typography.body.lineHeight / typography.body.fontSize;

export function EmptyLibraryState(): ReactElement {
  const { t } = useTranslation();
  const { colors, fontFamilyForToken } = useTheme();
  const tokens = useResponsiveTokens();
  const isRTL = useRTL();

  const titleFontSize = tokens.fontSize('heading2');
  const titleLineHeight = Math.round(titleFontSize * HEADING2_LINE_HEIGHT_RATIO);
  const subtitleFontSize = tokens.fontSize('body');
  const subtitleLineHeight = Math.round(subtitleFontSize * BODY_LINE_HEIGHT_RATIO);

  return (
    <View style={[styles.container, { paddingVertical: tokens.spacing('xxl') }]}>
      <EmptyFolderIllustration />
      <Text
        style={[
          styles.title,
          {
            color: colors.textPrimary,
            fontFamily: fontFamilyForToken('heading2'),
            fontSize: titleFontSize,
            lineHeight: titleLineHeight,
            marginTop: tokens.spacing('lg'),
            ...rtlTextStyle(isRTL),
          },
        ]}
      >
        {t('dashboard.emptyState.title')}
      </Text>
      <Text
        style={[
          styles.subtitle,
          {
            color: colors.textSecondary,
            fontFamily: fontFamilyForToken('body'),
            fontSize: subtitleFontSize,
            lineHeight: subtitleLineHeight,
            marginTop: tokens.spacing('sm'),
            writingDirection: isRTL ? 'rtl' : 'ltr',
          },
        ]}
      >
        {t('dashboard.emptyState.subtitle')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  title: {},
  subtitle: {
    textAlign: 'center',
  },
});
