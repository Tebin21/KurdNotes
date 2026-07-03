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
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { EMPTY_PROFILE, EDUCATION_TYPES, type ProfileData, type EducationType } from '@/types/profile';

export function ProfileSetupScreen(): ReactElement {
  const { t } = useTranslation();
  const router = useRouter();
  const advanceTo = useOnboardingStore((state) => state.advanceTo);
  const updateProfile = useProfileStore((state) => state.updateProfile);
  const [form, setForm] = useState<ProfileData>(EMPTY_PROFILE);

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
      <Text style={styles.title}>{t('onboarding.profile.title')}</Text>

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
        style={styles.button}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.heading1,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: spacing.xxl,
    marginBottom: spacing.xl,
  },
  button: {
    marginTop: spacing.md,
  },
});
