import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { useRTL } from '@/hooks/useRTL';
import { mirrorTransform, rtlTextStyle } from '@/utils/rtl';
import { iconSize } from '@/theme/iconSize';
import { spacing } from '@/theme/spacing';
import { typography, resolveDynamicFontFamily } from '@/theme/typography';
import { useTheme } from '@/providers/ThemeProvider';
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
  const { colors, fontFamilyForToken } = useTheme();
  const isRTL = useRTL();

  return (
    <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
      <PressableScale
        onPress={onNavigateHome}
        style={[styles.crumb, { direction: isRTL ? 'rtl' : 'ltr' }]}
        hitSlop={8}
      >
        <Icon name="home" size={iconSize.sm} color={colors.textSecondary} />
        <Text
          style={[
            styles.crumbLabel,
            {
              color: colors.textSecondary,
              fontFamily: fontFamilyForToken('bodySmall'),
              ...rtlTextStyle(isRTL),
            },
          ]}
        >
          {t('dashboard.breadcrumbs.home')}
        </Text>
      </PressableScale>
      {trail.map((folder, index) => (
        <View key={folder.id} style={[styles.crumb, { direction: isRTL ? 'rtl' : 'ltr' }]}>
          <View style={mirrorTransform(isRTL)}>
            <Icon name="chevron-right" size={14} color={colors.textSecondary} />
          </View>
          <PressableScale onPress={() => onNavigateTo(folder.id)} hitSlop={8}>
            <Text
              style={[
                styles.crumbLabel,
                {
                  color: index === trail.length - 1 ? colors.textPrimary : colors.textSecondary,
                  fontFamily: resolveDynamicFontFamily(folder.name, 'regular'),
                  ...rtlTextStyle(isRTL),
                },
              ]}
              numberOfLines={1}
            >
              {folder.name}
            </Text>
          </PressableScale>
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
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  crumb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  crumbLabel: {
    ...typography.bodySmall,
  },
});
