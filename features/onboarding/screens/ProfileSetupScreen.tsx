import { useCallback, useState } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useProfileStore } from '@/store/profileStore';
import { typography } from '@/theme/typography';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { EMPTY_PROFILE, type ProfileData } from '@/types/profile';

export function ProfileSetupScreen(): ReactElement {
  const { t } = useTranslation();
  const router = useRouter();
  const advanceTo = useOnboardingStore((state) => state.advanceTo);
  const updateProfile = useProfileStore((state) => state.updateProfile);
  const [form, setForm] = useState<ProfileData>(EMPTY_PROFILE);

  const updateField = useCallback(
    (field: keyof ProfileData) => (value: string) => {
      setForm((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleContinue = useCallback(() => {
    if (!form.name.trim()) return;
    updateProfile(form);
    advanceTo('success');
    router.replace('/success');
  }, [form, updateProfile, advanceTo, router]);

  return (
    <ScreenContainer>
      <Text style={styles.title}>{t('onboarding.profile.title')}</Text>

      <TextField label={t('onboarding.profile.name')} value={form.name} onChangeText={updateField('name')} />
      <TextField
        label={t('onboarding.profile.university')}
        value={form.university}
        onChangeText={updateField('university')}
      />
      <TextField
        label={t('onboarding.profile.college')}
        value={form.college}
        onChangeText={updateField('college')}
      />
      <TextField
        label={t('onboarding.profile.department')}
        value={form.department}
        onChangeText={updateField('department')}
      />
      <TextField
        label={t('onboarding.profile.studyStage')}
        value={form.studyStage}
        onChangeText={updateField('studyStage')}
      />

      <Button
        label={t('common.continue')}
        onPress={handleContinue}
        variant={form.name.trim() ? 'primary' : 'disabled'}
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
