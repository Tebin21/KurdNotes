import { useEffect } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { useCelebrationGlow } from '@/animations/useCelebrationGlow';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useProfileStore } from '@/store/profileStore';
import { typography } from '@/theme/typography';
import { colors } from '@/theme/colors';

const AUTO_ADVANCE_DELAY = 2200;

export function PersonalizedWelcomeScreen(): ReactElement {
  const { t } = useTranslation();
  const router = useRouter();
  const advanceTo = useOnboardingStore((state) => state.advanceTo);
  const name = useProfileStore((state) => state.profile.name);
  const glowStyle = useCelebrationGlow();

  useEffect(() => {
    const timer = setTimeout(() => {
      advanceTo('done');
      router.replace('/dashboard');
    }, AUTO_ADVANCE_DELAY);
    return () => clearTimeout(timer);
  }, [advanceTo, router]);

  return (
    <ScreenContainer centered>
      <Animated.View style={[styles.glow, glowStyle]} />
      <Text style={styles.greeting}>{t('onboarding.success.greeting', { name })}</Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  glow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.successGlow,
  },
  greeting: {
    ...typography.display,
    color: colors.textPrimary,
    textAlign: 'center',
  },
});
