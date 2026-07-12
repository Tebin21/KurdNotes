import { useState } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { SegmentedToggle } from '@/components/ui/SegmentedToggle';
import { ResponsiveGrid } from '@/features/dashboard/components/ResponsiveGrid';
import { FolderCard } from '@/features/dashboard/components/FolderCard';
import { FolderListRow } from '@/features/dashboard/components/FolderListRow';
import { SortMenuSheet } from '@/features/dashboard/components/SortMenuSheet';
import { DraggableCell } from '@/features/dashboard/dragDrop/DraggableCell';
import { iconSize } from '@/theme/iconSize';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useRTL } from '@/hooks/useRTL';
import { rtlTextStyle } from '@/utils/rtl';
import { useTheme } from '@/providers/ThemeProvider';
import type { FolderEntity, SortOption, ViewMode } from '@/types/library';

interface CategoriesSectionProps {
  folders: FolderEntity[];
  fileCountByFolderId: Record<string, number>;
  columns: number;
  viewMode: ViewMode;
  sortOption: SortOption;
  onOpenFolder: (folderId: string) => void;
  onPressMenu: (folder: FolderEntity) => void;
  onChangeViewMode: (mode: ViewMode) => void;
  onChangeSortOption: (option: SortOption) => void;
}

const COLLAPSED_ROWS = 2;

export function CategoriesSection({
  folders,
  fileCountByFolderId,
  columns,
  viewMode,
  sortOption,
  onOpenFolder,
  onPressMenu,
  onChangeViewMode,
  onChangeSortOption,
}: CategoriesSectionProps): ReactElement | null {
  const { t } = useTranslation();
  const { colors, fontFamilyForToken } = useTheme();
  const tokens = useResponsiveTokens();
  const isRTL = useRTL();
  const [expanded, setExpanded] = useState(false);
  const [sortMenuVisible, setSortMenuVisible] = useState(false);

  if (folders.length === 0) {
    return null;
  }

  const collapsedLimit = columns * COLLAPSED_ROWS;
  const visibleFolders = expanded ? folders : folders.slice(0, collapsedLimit);
  const canToggle = folders.length > collapsedLimit;

  return (
    <View style={[styles.section, { marginTop: tokens.spacing('xxl') }]}>
      <View
        style={[
          styles.header,
          { direction: isRTL ? 'rtl' : 'ltr', marginBottom: tokens.spacing('md') },
        ]}
      >
        <Text
          style={[
            styles.title,
            {
              color: colors.textPrimary,
              fontFamily: fontFamilyForToken('heading2'),
              ...rtlTextStyle(isRTL),
            },
          ]}
        >
          {t('dashboard.categories.title')}
        </Text>
        <View style={[styles.headerControls, { direction: isRTL ? 'rtl' : 'ltr' }]}>
          {canToggle ? (
            <PressableScale
              onPress={() => setExpanded((prev) => !prev)}
              style={[styles.viewAll, { direction: isRTL ? 'rtl' : 'ltr' }]}
              hitSlop={12}
            >
              <Text
                style={[
                  styles.viewAllLabel,
                  {
                    color: colors.textSecondary,
                    fontFamily: fontFamilyForToken('bodySmall'),
                    ...rtlTextStyle(isRTL),
                  },
                ]}
              >
                {t(expanded ? 'dashboard.categories.viewLess' : 'dashboard.categories.viewAll')}
              </Text>
              <Icon name="chevron-down" size={iconSize.sm} color={colors.textSecondary} />
            </PressableScale>
          ) : null}
          <PressableScale
            onPress={() => setSortMenuVisible(true)}
            style={[styles.sortTrigger, { direction: isRTL ? 'rtl' : 'ltr' }]}
            hitSlop={12}
          >
            <Icon name="sort" size={iconSize.sm} color={colors.textSecondary} />
            <Text
              style={[
                styles.sortLabel,
                {
                  color: colors.textSecondary,
                  fontFamily: fontFamilyForToken('bodySmall'),
                  ...rtlTextStyle(isRTL),
                },
              ]}
            >
              {t(`dashboard.files.sort.${sortOption}`)}
            </Text>
          </PressableScale>
          <SegmentedToggle
            value={viewMode}
            onChange={onChangeViewMode}
            options={[
              { value: 'grid', icon: 'grid', accessibilityLabel: t('dashboard.files.view.grid') },
              { value: 'list', icon: 'list', accessibilityLabel: t('dashboard.files.view.list') },
            ]}
          />
        </View>
      </View>

      {viewMode === 'grid' ? (
        <ResponsiveGrid
          data={visibleFolders}
          columns={columns}
          gutter={tokens.spacing('sm')}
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
      ) : (
        <View>
          {visibleFolders.map((folder) => (
            <FolderListRow
              key={folder.id}
              folder={folder}
              fileCount={fileCountByFolderId[folder.id] ?? 0}
              onPress={() => onOpenFolder(folder.id)}
              onPressMenu={() => onPressMenu(folder)}
            />
          ))}
        </View>
      )}

      <SortMenuSheet
        visible={sortMenuVisible}
        value={sortOption}
        onChange={onChangeSortOption}
        onClose={() => setSortMenuVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    ...typography.heading2,
  },
  headerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  viewAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  viewAllLabel: {
    ...typography.bodySmall,
  },
  sortTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  sortLabel: {
    ...typography.bodySmall,
  },
});
