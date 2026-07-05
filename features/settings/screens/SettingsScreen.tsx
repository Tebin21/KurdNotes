import { useState } from 'react';
import type { ReactElement } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { IconButton } from '@/components/ui/IconButton';
import { NameEntrySheet } from '@/components/ui/NameEntrySheet';
import { SettingsSection } from '@/features/settings/components/SettingsSection';
import { SettingsRow } from '@/features/settings/components/SettingsRow';
import { ThemeModeControl } from '@/features/settings/components/ThemeModeControl';
import { LanguageSheet } from '@/features/settings/components/LanguageSheet';
import { AccentColorSheet } from '@/features/settings/components/AccentColorSheet';
import { SignOutDialog } from '@/features/settings/components/SignOutDialog';
import { useSignOut } from '@/features/settings/hooks/useSignOut';
import { useRTL } from '@/hooks/useRTL';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { mirrorTransform, rtlTextStyle } from '@/utils/rtl';
import { useProfileStore } from '@/store/profileStore';
import { typography } from '@/theme/typography';
import { useTheme } from '@/providers/ThemeProvider';

/** Ratio derived from the existing type token (theme/typography.ts), not invented. */
const DISPLAY_LINE_HEIGHT_RATIO = typography.display.lineHeight / typography.display.fontSize;

export function SettingsScreen(): ReactElement {
  const { t } = useTranslation();
  const router = useRouter();
  const isRTL = useRTL();
  const { colors, fontFamilyForToken } = useTheme();
  const tokens = useResponsiveTokens();
  const profileName = useProfileStore((state) => state.profile.name);
  const updateProfile = useProfileStore((state) => state.updateProfile);
  const handleSignOut = useSignOut();

  const titleFontSize = tokens.fontSize('display');
  const titleLineHeight = Math.round(titleFontSize * DISPLAY_LINE_HEIGHT_RATIO);

  const [languageVisible, setLanguageVisible] = useState(false);
  const [accentVisible, setAccentVisible] = useState(false);
  const [nameEditVisible, setNameEditVisible] = useState(false);
  const [signOutVisible, setSignOutVisible] = useState(false);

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
        <Text
          style={[
            styles.title,
            {
              color: colors.textPrimary,
              fontFamily: fontFamilyForToken('display'),
              fontSize: titleFontSize,
              lineHeight: titleLineHeight,
              ...rtlTextStyle(isRTL),
            },
          ]}
        >
          {t('settings.title')}
        </Text>

        <SettingsSection title={t('settings.sections.preferences')}>
          <SettingsRow
            icon="globe"
            label={t('settings.language.label')}
            accessibilityLabel={t('settings.language.label')}
            onPress={() => setLanguageVisible(true)}
          />
          <SettingsRow
            icon="sun"
            label={t('settings.appearance.label')}
            accessibilityLabel={t('settings.appearance.label')}
          >
            <ThemeModeControl />
          </SettingsRow>
          <SettingsRow
            icon="palette"
            label={t('settings.accentColor.label')}
            accessibilityLabel={t('settings.accentColor.label')}
            onPress={() => setAccentVisible(true)}
          />
        </SettingsSection>

        <SettingsSection title={t('settings.sections.profile')}>
          <SettingsRow
            icon="user"
            label={t('settings.displayName.label')}
            value={profileName || t('settings.displayName.placeholder')}
            accessibilityLabel={t('settings.displayName.label')}
            onPress={() => setNameEditVisible(true)}
          />
        </SettingsSection>

        <SettingsSection title={t('settings.sections.about')}>
          <SettingsRow
            icon="info"
            label={t('settings.about.rowLabel')}
            accessibilityLabel={t('settings.about.rowLabel')}
            onPress={() => router.push('/settings/about')}
          />
        </SettingsSection>

        <SettingsSection title={t('settings.sections.account')}>
          <SettingsRow
            icon="log-out"
            label={t('settings.signOut.label')}
            destructive
            accessibilityLabel={t('settings.signOut.label')}
            onPress={() => setSignOutVisible(true)}
          />
        </SettingsSection>
      </ScrollView>

      <LanguageSheet visible={languageVisible} onClose={() => setLanguageVisible(false)} />
      <AccentColorSheet visible={accentVisible} onClose={() => setAccentVisible(false)} />
      <NameEntrySheet
        visible={nameEditVisible}
        title={t('settings.displayName.sheetTitle')}
        submitLabel={t('settings.displayName.save')}
        initialValue={profileName}
        onSubmit={(name) => {
          updateProfile({ name });
          setNameEditVisible(false);
        }}
        onClose={() => setNameEditVisible(false)}
      />
      <SignOutDialog
        visible={signOutVisible}
        onConfirm={() => {
          setSignOutVisible(false);
          handleSignOut();
        }}
        onCancel={() => setSignOutVisible(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {},
  backButton: {
    alignSelf: 'flex-start',
  },
  title: {
    alignSelf: 'flex-start',
  },
});
