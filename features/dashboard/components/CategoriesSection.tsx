import { useState } from 'react';
import type { ReactElement } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon';
import { ResponsiveGrid } from '@/features/dashboard/components/ResponsiveGrid';
import { FolderCard } from '@/features/dashboard/components/FolderCard';
import { DraggableCell } from '@/features/dashboard/dragDrop/DraggableCell';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import type { FolderEntity } from '@/types/library';

interface CategoriesSectionProps {
  folders: FolderEntity[];
  fileCountByFolderId: Record<string, number>;
  columns: number;
  onOpenFolder: (folderId: string) => void;
  onPressMenu: (folder: FolderEntity) => void;
}

const COLLAPSED_ROWS = 2;

export function CategoriesSection({
  folders,
  fileCountByFolderId,
  columns,
  onOpenFolder,
  onPressMenu,
}: CategoriesSectionProps): ReactElement | null {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  if (folders.length === 0) {
    return null;
  }

  const collapsedLimit = columns * COLLAPSED_ROWS;
  const visibleFolders = expanded ? folders : folders.slice(0, collapsedLimit);
  const canToggle = folders.length > collapsedLimit;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('dashboard.categories.title')}</Text>
        {canToggle ? (
          <Pressable onPress={() => setExpanded((prev) => !prev)} style={styles.viewAll}>
            <Text style={styles.viewAllLabel}>
              {t(expanded ? 'dashboard.categories.viewLess' : 'dashboard.categories.viewAll')}
            </Text>
            <Icon name="chevron-down" size={16} color={colors.textSecondary} />
          </Pressable>
        ) : null}
      </View>
      <ResponsiveGrid
        data={visibleFolders}
        columns={columns}
        keyExtractor={(folder) => folder.id}
        renderItem={(folder) => (
          <DraggableCell
            id={folder.id}
            kind="folder"
            parentId={folder.parentId}
            label={folder.name}
            isDropZone
          >
            <FolderCard
              folder={folder}
              fileCount={fileCountByFolderId[folder.id] ?? 0}
              onPress={() => onOpenFolder(folder.id)}
              onPressMenu={() => onPressMenu(folder)}
            />
          </DraggableCell>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.heading2,
    color: colors.textPrimary,
  },
  viewAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  viewAllLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
});
