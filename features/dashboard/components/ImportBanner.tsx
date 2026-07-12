import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/Card';
import { PressableScale } from '@/components/ui/PressableScale';
import { Icon } from '@/components/ui/Icon';
import { typography } from '@/theme/typography';
import { useRTL } from '@/hooks/useRTL';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useTheme } from '@/providers/ThemeProvider';
import { hexToRgba } from '@/utils/color';

interface ImportBannerProps {
  onImport: () => void;
}

/** Ratios derived from the existing type tokens (theme/typography.ts), not invented. */
const BODY_LINE_HEIGHT_RATIO = typography.body.lineHeight / typography.body.fontSize;
const CAPTION_LINE_HEIGHT_RATIO = typography.caption.lineHeight / typography.caption.fontSize;
const BUTTON_LINE_HEIGHT_RATIO = typography.button.lineHeight / typography.button.fontSize;

export function ImportBanner({ onImport }: ImportBannerProps): ReactElement {
  const { t } = useTranslation();
  const { colors, fontFamilyForToken, fontFamilyForWeight } = useTheme();
  const tokens = useResponsiveTokens();
  const isRTL = useRTL();

  const iconWrapSize = Math.round(60 * tokens.scale);
  const iconWrapRadius = Math.round(iconWrapSize * 0.32);
  const iconGlyphSize = Math.round(iconWrapSize * 0.5);

  const dragDropFontSize = tokens.fontSize('body');
  const dragDropLineHeight = Math.round(dragDropFontSize * BUTTON_LINE_HEIGHT_RATIO);
  const subtitleFontSize = tokens.fontSize('body');
  const subtitleLineHeight = Math.round(subtitleFontSize * BODY_LINE_HEIGHT_RATIO);
  const formatsFontSize = tokens.fontSize('caption');
  const formatsLineHeight = Math.round(formatsFontSize * CAPTION_LINE_HEIGHT_RATIO);

  return (
    <Card style={[styles.card, { padding: tokens.spacing('md') + tokens.spacing('xs') }]}>
      <View
        style={[
          styles.row,
          { direction: isRTL ? 'rtl' : 'ltr', gap: tokens.spacing('md') },
        ]}
      >
        <View
          style={[
            styles.iconWrap,
            {
              width: iconWrapSize,
              height: iconWrapSize,
              borderRadius: iconWrapRadius,
              backgroundColor: colors.primaryMuted,
            },
          ]}
        >
          <Icon name="upload-cloud" size={iconGlyphSize} color={colors.primary} />
        </View>
        <PressableScale
          onPress={onImport}
          style={[
            styles.pill,
            {
              backgroundColor: hexToRgba(colors.primary, 0.73),
              borderRadius: iconWrapRadius,
            },
          ]}
        >
          <Text
            style={[
              styles.pillLabel,
              {
                color: colors.textPrimary,
                fontFamily: fontFamilyForToken('button'),
                fontSize: dragDropFontSize,
                lineHeight: dragDropLineHeight,
                writingDirection: isRTL ? 'rtl' : 'ltr',
              },
            ]}
            numberOfLines={2}
          >
            {t('dashboard.importBanner.dragDrop')}
          </Text>
        </PressableScale>
      </View>
      <Text
        style={[
          styles.subtitle,
          {
            color: colors.textPrimary,
            fontFamily: fontFamilyForToken('body'),
            fontSize: subtitleFontSize,
            lineHeight: subtitleLineHeight,
            marginTop: tokens.spacing('sm'),
            writingDirection: isRTL ? 'rtl' : 'ltr',
          },
        ]}
      >
        {t('dashboard.importBanner.subtitle')}
      </Text>
      <Text
        style={[
          styles.formats,
          {
            color: colors.textSecondary,
            fontFamily: fontFamilyForToken('caption'),
            fontSize: formatsFontSize,
            lineHeight: formatsLineHeight,
            marginTop: tokens.spacing('xs'),
            writingDirection: isRTL ? 'rtl' : 'ltr',
          },
        ]}
      >
        {t('dashboard.importBanner.formatsPrefix')}{' '}
        <Text style={{ color: colors.textPrimary, fontFamily: fontFamilyForWeight('bold') }}>
          {t('dashboard.importBanner.formatsList')}
        </Text>{' '}
        {t('dashboard.importBanner.formatsSuffix')}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {},
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  pillLabel: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
  },
  formats: {
    textAlign: 'center',
  },
});
