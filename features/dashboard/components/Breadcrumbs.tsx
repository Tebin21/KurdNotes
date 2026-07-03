import type { ReactElement } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon';
import { useRTL } from '@/hooks/useRTL';
import { mirrorTransform } from '@/utils/rtl';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import type { FolderEntity } from '@/types/library';

interface BreadcrumbsProps {
  trail: FolderEntity[];
  onNavigateHome: () => void;
  onNavigateTo: (folderId: string) => void;
}

export function Breadcrumbs({
  trail,
  onNavigateHome,
  onNavigateTo,
}: BreadcrumbsProps): ReactElement {
  const { t } = useTranslation();
  const isRTL = useRTL();

  return (
    <View style={styles.row}>
      <Pressable onPress={onNavigateHome} style={styles.crumb}>
        <Icon name="home" size={16} color={colors.textSecondary} />
        <Text style={styles.crumbLabel}>{t('dashboard.breadcrumbs.home')}</Text>
      </Pressable>
      {trail.map((folder, index) => (
        <View key={folder.id} style={styles.crumb}>
          <View style={mirrorTransform(isRTL)}>
            <Icon name="chevron-right" size={14} color={colors.textSecondary} />
          </View>
          <Pressable onPress={() => onNavigateTo(folder.id)}>
            <Text
              style={[styles.crumbLabel, index === trail.length - 1 && styles.crumbLabelActive]}
              numberOfLines={1}
            >
              {folder.name}
            </Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  crumb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  crumbLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  crumbLabelActive: {
    color: colors.textPrimary,
  },
});
