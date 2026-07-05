import { useCallback, useMemo, useState } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { Select } from '@/components/ui/Select';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useProfileStore } from '@/store/profileStore';
import { typography } from '@/theme/typography';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useTheme } from '@/providers/ThemeProvider';
import { EMPTY_PROFILE, EDUCATION_TYPES, type ProfileData, type EducationType } from '@/types/profile';

/** Ratio derived from the existing type token (theme/typography.ts), not invented. */
const HEADING1_LINE_HEIGHT_RATIO = typography.heading1.lineHeight / typography.heading1.fontSize;

export function ProfileSetupScreen(): ReactElement {
  const { t } = useTranslation();
  const { colors, fontFamilyForToken } = useTheme();
  const router = useRouter();
  const tokens = useResponsiveTokens();
  const advanceTo = useOnboardingStore((state) => state.advanceTo);
  const updateProfile = useProfileStore((state) => state.updateProfile);
  const [form, setForm] = useState<ProfileData>(EMPTY_PROFILE);

  const titleFontSize = tokens.fontSize('heading1');
  const titleLineHeight = Math.round(titleFontSize * HEADING1_LINE_HEIGHT_RATIO);

  const updateName = useCallback((value: string) => {
    setForm((prev) => ({ ...prev, name: value }));
  }, []);

  const updateEducationType = useCallback((educationType: EducationType) => {
    setForm((prev) => ({ ...prev, educationType }));
  }, []);

  const educationOptions = useMemo(
    () =>
      EDUCATION_TYPES.map((type) => ({
        value: type,
        label: t(`onboarding.profile.educationTypes.${type}`),
      })),
    [t]
  );

  const isValid = form.name.trim().length > 0 && form.educationType !== null;

  const handleContinue = useCallback(() => {
    if (!isValid) return;
    updateProfile(form);
    advanceTo('success');
    router.replace('/success');
  }, [isValid, form, updateProfile, advanceTo, router]);

  return (
    <ScreenContainer>
      <Text
        style={[
          styles.title,
          {
            color: colors.textPrimary,
            fontFamily: fontFamilyForToken('heading1'),
            fontSize: titleFontSize,
            lineHeight: titleLineHeight,
            marginTop: tokens.spacing('xxl'),
            marginBottom: tokens.spacing('xl'),
          },
        ]}
      >
        {t('onboarding.profile.title')}
      </Text>

      <TextField label={t('onboarding.profile.name')} value={form.name} onChangeText={updateName} />
      <Select<EducationType>
        label={t('onboarding.profile.educationType')}
        value={form.educationType}
        options={educationOptions}
        onChange={updateEducationType}
      />

      <Button
        label={t('common.continue')}
        onPress={handleContinue}
        variant={isValid ? 'primary' : 'disabled'}
        style={[styles.button, { marginTop: tokens.spacing('md') }]}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: {
    textAlign: 'center',
  },
  button: {},
});
