import type { ReactElement } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { IconButton } from '@/components/ui/IconButton';
import { useRTL } from '@/hooks/useRTL';
import { mirrorTransform, rtlTextStyle } from '@/utils/rtl';
import { radius } from '@/theme/radius';
import { typography } from '@/theme/typography';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useTheme } from '@/providers/ThemeProvider';

const APP_ICON = require('@/assets/icon.png');

/** Ratios derived from the existing type tokens (theme/typography.ts), not invented. */
const HEADING1_LINE_HEIGHT_RATIO = typography.heading1.lineHeight / typography.heading1.fontSize;
const BODY_LINE_HEIGHT_RATIO = typography.body.lineHeight / typography.body.fontSize;
const BODY_SMALL_LINE_HEIGHT_RATIO = typography.bodySmall.lineHeight / typography.bodySmall.fontSize;
const CAPTION_LINE_HEIGHT_RATIO = typography.caption.lineHeight / typography.caption.fontSize;

export function AboutSettingsScreen(): ReactElement {
  const { t } = useTranslation();
  const router = useRouter();
  const isRTL = useRTL();
  const { colors, fontFamilyForToken } = useTheme();
  const tokens = useResponsiveTokens();

  const version = Constants.expoConfig?.version ?? '1.0.0';
  const year = new Date().getFullYear();

  const iconSize = Math.round(88 * tokens.scale);
  const appNameFontSize = tokens.fontSize('heading1');
  const appNameLineHeight = Math.round(appNameFontSize * HEADING1_LINE_HEIGHT_RATIO);
  const versionFontSize = tokens.fontSize('bodySmall');
  const versionLineHeight = Math.round(versionFontSize * BODY_SMALL_LINE_HEIGHT_RATIO);
  const descriptionFontSize = tokens.fontSize('body');
  const descriptionLineHeight = Math.round(descriptionFontSize * BODY_LINE_HEIGHT_RATIO);
  const developerFontSize = tokens.fontSize('body');
  const developerLineHeight = Math.round(developerFontSize * BODY_LINE_HEIGHT_RATIO);
  const taglineFontSize = tokens.fontSize('bodySmall');
  const taglineLineHeight = Math.round(taglineFontSize * BODY_SMALL_LINE_HEIGHT_RATIO);
  const copyrightFontSize = tokens.fontSize('caption');
  const copyrightLineHeight = Math.round(copyrightFontSize * CAPTION_LINE_HEIGHT_RATIO);

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            direction: isRTL ? 'rtl' : 'ltr',
            paddingTop: tokens.spacing('lg'),
            paddingBottom: tokens.spacing('xxl'),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[styles.backButton, mirrorTransform(!isRTL), { marginBottom: tokens.spacing('sm') }]}
        >
          <IconButton
            name="chevron-right"
            variant="ghost"
            accessibilityLabel={t('dashboard.breadcrumbs.home')}
            onPress={() => router.back()}
          />
        </View>

        <View
          style={[
            styles.hero,
            { marginTop: tokens.spacing('lg'), marginBottom: tokens.spacing('xl') },
          ]}
        >
          <Image
            source={APP_ICON}
            style={[
              styles.icon,
              { width: iconSize, height: iconSize, marginBottom: tokens.spacing('md') },
            ]}
          />
          <Text
            style={[
              styles.appName,
              {
                color: colors.textPrimary,
                fontFamily: fontFamilyForToken('heading1'),
                fontSize: appNameFontSize,
                lineHeight: appNameLineHeight,
                ...rtlTextStyle(isRTL),
              },
            ]}
          >
            {t('settings.about.appName')}
          </Text>
          <Text
            style={[
              styles.version,
              {
                color: colors.textSecondary,
                fontFamily: fontFamilyForToken('bodySmall'),
                fontSize: versionFontSize,
                lineHeight: versionLineHeight,
                marginTop: tokens.spacing('xs'),
                ...rtlTextStyle(isRTL),
              },
            ]}
          >
            {t('settings.about.version', { version })}
          </Text>
        </View>

        <Text
          style={[
            styles.description,
            {
              color: colors.textSecondary,
              fontFamily: fontFamilyForToken('body'),
              fontSize: descriptionFontSize,
              lineHeight: descriptionLineHeight,
              marginBottom: tokens.spacing('xl'),
              writingDirection: isRTL ? 'rtl' : 'ltr',
            },
          ]}
        >
          {t('settings.about.description')}
        </Text>

        <View
          style={[
            styles.footer,
            { borderTopColor: colors.border, paddingTop: tokens.spacing('lg'), gap: tokens.spacing('xs') },
          ]}
        >
          <Text
            style={[
              styles.developer,
              {
                color: colors.textPrimary,
                fontFamily: fontFamilyForToken('body'),
                fontSize: developerFontSize,
                lineHeight: developerLineHeight,
                ...rtlTextStyle(isRTL),
              },
            ]}
          >
            {t('settings.about.developer')}
          </Text>
          <Text
            style={[
              styles.tagline,
              {
                color: colors.primary,
                fontFamily: fontFamilyForToken('bodySmall'),
                fontSize: taglineFontSize,
                lineHeight: taglineLineHeight,
                ...rtlTextStyle(isRTL),
              },
            ]}
          >
            {t('settings.about.tagline')}
          </Text>
          <Text
            style={[
              styles.copyright,
              {
                color: colors.textSecondary,
                fontFamily: fontFamilyForToken('caption'),
                fontSize: copyrightFontSize,
                lineHeight: copyrightLineHeight,
                ...rtlTextStyle(isRTL),
              },
            ]}
          >
            {t('settings.about.copyright', { year })}
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {},
  backButton: {
    alignSelf: 'flex-start',
  },
  hero: {
    alignItems: 'center',
  },
  icon: {
    borderRadius: radius.xl,
  },
  appName: {},
  version: {},
  description: {
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  developer: {},
  tagline: {},
  copyright: {},
});
