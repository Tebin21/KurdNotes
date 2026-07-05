import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { IconButton } from '@/components/ui/IconButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { FavoriteBadge } from '@/components/ui/Badge';
import { FolderGlyph } from '@/components/illustrations/FolderGlyph';
import { iconSize } from '@/theme/iconSize';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography, resolveDynamicFontFamily } from '@/theme/typography';
import { useTheme } from '@/providers/ThemeProvider';
import { lightenHex } from '@/utils/color';
import type { FolderEntity } from '@/types/library';

/** Mirrors `FolderCard`'s Figma tab-color override for the green swatch. */
const FIGMA_TAB_OVERRIDES: Record<string, string> = {
  '#3FAE5C': '#4FC06E',
};

interface FolderListRowProps {
  folder: FolderEntity;
  fileCount: number;
  onPress: () => void;
  onPressMenu: () => void;
}

export function FolderListRow({
  folder,
  fileCount,
  onPress,
  onPressMenu,
}: FolderListRowProps): ReactElement {
  const { t } = useTranslation();
  const { colors, folderColors, fontFamilyForToken } = useTheme();

  const palette = folderColors[folder.color];
  const tabColor = FIGMA_TAB_OVERRIDES[palette.accent] ?? lightenHex(palette.accent, 0.18);

  return (
    <PressableScale onPress={onPress} accessibilityLabel={folder.name} style={styles.row}>
      <View style={[styles.thumbnailWrap, { backgroundColor: colors.surface }]}>
        <FolderGlyph size={28} bodyColor={palette.accent} tabColor={tabColor} />
      </View>
      <View style={styles.textBlock}>
        <Text
          style={[
            styles.name,
            { color: colors.textPrimary, fontFamily: resolveDynamicFontFamily(folder.name, 'regular') },
          ]}
          numberOfLines={1}
        >
          {folder.name}
        </Text>
        <Text
          style={[styles.meta, { color: colors.textSecondary, fontFamily: fontFamilyForToken('caption') }]}
          numberOfLines={1}
        >
          {t('dashboard.categories.fileCount', { count: fileCount })}
        </Text>
      </View>
      {folder.isFavorite ? <FavoriteBadge size={iconSize.sm} /> : null}
      <IconButton
        name="more-vertical"
        variant="ghost"
        size={32}
        iconSize={iconSize.md}
        onPress={onPressMenu}
        accessibilityLabel={t('dashboard.actionMenu.rename')}
      />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  thumbnailWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  textBlock: {
    flex: 1,
  },
  name: {
    ...typography.body,
  },
  meta: {
    ...typography.caption,
  },
});
