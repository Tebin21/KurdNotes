import { useEffect } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { WelcomeIllustration } from '@/components/illustrations/WelcomeIllustration';
import { useFadeInUp } from '@/animations/useFadeInUp';
import { useOnboardingStore } from '@/store/onboardingStore';
import { typography } from '@/theme/typography';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';

const AUTO_ADVANCE_DELAY = 2600;

export function WelcomeScreen(): ReactElement {
  const { t } = useTranslation();
  const router = useRouter();
  const advanceTo = useOnboardingStore((state) => state.advanceTo);
  const greetingStyle = useFadeInUp(20, 300);

  useEffect(() => {
    const timer = setTimeout(() => {
      advanceTo('language');
      router.replace('/language');
    }, AUTO_ADVANCE_DELAY);
    return () => clearTimeout(timer);
  }, [advanceTo, router]);

  return (
    <ScreenContainer centered>
      <WelcomeIllustration />
      <Animated.Text style={[styles.greeting, greetingStyle]}>
        {t('onboarding.welcome.greeting')}
      </Animated.Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  greeting: {
    ...typography.display,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
