import type { ReactElement } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { DashboardIllustration } from '@/components/illustrations/DashboardIllustration';
import { typography } from '@/theme/typography';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';

export function DashboardPlaceholderScreen(): ReactElement {
  const { t } = useTranslation();

  return (
    <ScreenContainer centered>
      <DashboardIllustration />
      <Text style={styles.heading}>{t('onboarding.dashboard.heading')}</Text>
      <Text style={styles.subtitle}>{t('onboarding.dashboard.subtitle')}</Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heading: {
    ...typography.display,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
});
