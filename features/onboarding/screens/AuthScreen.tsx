import { useCallback, useState } from 'react';
import type { ReactElement } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useOnboardingStore } from '@/store/onboardingStore';
import { isValidEmail } from '@/utils/validators';
import { typography } from '@/theme/typography';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';

export function AuthScreen(): ReactElement {
  const { t } = useTranslation();
  const router = useRouter();
  const advanceTo = useOnboardingStore((state) => state.advanceTo);
  const setAuthChoice = useOnboardingStore((state) => state.setAuthChoice);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const canLogin = isValidEmail(email) && password.length > 0;

  const goToProfile = useCallback(() => {
    advanceTo('profile');
    router.replace('/profile');
  }, [advanceTo, router]);

  const handleLogin = useCallback(() => {
    if (!canLogin) return;
    setAuthChoice('submitted-ui-only');
    goToProfile();
  }, [canLogin, setAuthChoice, goToProfile]);

  const handleSkip = useCallback(() => {
    setAuthChoice('skipped');
    goToProfile();
  }, [setAuthChoice, goToProfile]);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenContainer>
        <Text style={styles.title}>{t('onboarding.auth.title')}</Text>

        <TextField
          label={t('onboarding.auth.email')}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextField
          label={t('onboarding.auth.password')}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <Button
          label={t('onboarding.auth.login')}
          onPress={handleLogin}
          variant={canLogin ? 'primary' : 'disabled'}
          style={styles.spaced}
        />
        <Button label={t('onboarding.auth.google')} variant="disabled" style={styles.spaced} />
        <Button label={t('onboarding.auth.apple')} variant="disabled" style={styles.spaced} />

        <Button label={t('common.skip')} onPress={handleSkip} variant="text" />
      </ScreenContainer>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  title: {
    ...typography.heading1,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: spacing.xxl,
    marginBottom: spacing.xl,
  },
  spaced: {
    marginBottom: spacing.md,
  },
});
