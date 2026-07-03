import type { ReactElement } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

interface ImportBannerProps {
  onImport: () => void;
}

export function ImportBanner({ onImport }: ImportBannerProps): ReactElement {
  const { t } = useTranslation();

  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <View style={styles.iconWrap}>
          <Icon name="upload-cloud" size={28} color={colors.primary} />
        </View>
        <View style={styles.textBlock}>
          <Text style={styles.title}>{t('dashboard.importBanner.title')}</Text>
          <Text style={styles.subtitle}>{t('dashboard.importBanner.subtitle')}</Text>
          <Text style={styles.formats}>{t('dashboard.importBanner.formats')}</Text>
        </View>
        <Button label={t('dashboard.importBanner.cta')} onPress={onImport} style={styles.button} />
      </View>
      <Pressable onPress={onImport} accessibilityRole="button">
        <Text style={styles.dragDrop}>{t('dashboard.importBanner.dragDrop')}</Text>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    flex: 1,
    minWidth: 180,
  },
  title: {
    ...typography.heading2,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 2,
  },
  formats: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  button: {
    minWidth: 140,
  },
  dragDrop: {
    ...typography.bodySmall,
    color: colors.primary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
