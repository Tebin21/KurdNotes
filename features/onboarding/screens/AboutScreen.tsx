import { useCallback } from 'react';
import type { ReactElement } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { AboutIllustration } from '@/components/illustrations/AboutIllustration';
import { ScrollRevealCard } from '@/features/onboarding/components/ScrollRevealCard';
import { useOnboardingStore } from '@/store/onboardingStore';
import { typography } from '@/theme/typography';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';

const CARDS = [
  { key: 'what', icon: 'sparkle' as const },
  { key: 'mission', icon: 'target' as const },
  { key: 'who', icon: 'users' as const },
];

export function AboutScreen(): ReactElement {
  const { t } = useTranslation();
  const router = useRouter();
  const advanceTo = useOnboardingStore((state) => state.advanceTo);

  const handleGetStarted = useCallback(() => {
    advanceTo('auth');
    router.replace('/auth');
  }, [advanceTo, router]);

  return (
    <ScreenContainer>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <AboutIllustration />
        <Text style={styles.title}>{t('onboarding.about.title')}</Text>

        {CARDS.map(({ key, icon }, index) => (
          <ScrollRevealCard key={key} index={index}>
            <Card style={styles.card}>
              <View style={styles.cardIcon}>
                <Icon name={icon} />
              </View>
              <Text style={styles.cardTitle}>{t(`onboarding.about.cards.${key}.title`)}</Text>
              <Text style={styles.cardBody}>{t(`onboarding.about.cards.${key}.body`)}</Text>
            </Card>
          </ScrollRevealCard>
        ))}

        <Button label={t('onboarding.about.cta')} onPress={handleGetStarted} style={styles.cta} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  title: {
    ...typography.heading1,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  card: {
    marginBottom: 0,
  },
  cardIcon: {
    marginBottom: spacing.sm,
  },
  cardTitle: {
    ...typography.heading2,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  cardBody: {
    ...typography.body,
    color: colors.textSecondary,
  },
  cta: {
    marginTop: spacing.lg,
  },
});
