import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { EmptyFolderIllustration } from '@/components/illustrations/EmptyFolderIllustration';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export function EmptyLibraryState(): ReactElement {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <EmptyFolderIllustration />
      <Text style={styles.title}>{t('dashboard.emptyState.title')}</Text>
      <Text style={styles.subtitle}>{t('dashboard.emptyState.subtitle')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  title: {
    ...typography.heading2,
    color: colors.textPrimary,
    marginTop: spacing.md,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});
