import { useState } from 'react';
import type { ReactElement } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon';
import { SegmentedToggle } from '@/components/ui/SegmentedToggle';
import { ResponsiveGrid } from '@/features/dashboard/components/ResponsiveGrid';
import { PdfCard } from '@/features/dashboard/components/PdfCard';
import { PdfListRow } from '@/features/dashboard/components/PdfListRow';
import { SortMenuSheet } from '@/features/dashboard/components/SortMenuSheet';
import { DraggableCell } from '@/features/dashboard/dragDrop/DraggableCell';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import type { FileEntity, SortOption, ViewMode } from '@/types/library';

interface FilesSectionProps {
  files: FileEntity[];
  columns: number;
  viewMode: ViewMode;
  sortOption: SortOption;
  onChangeViewMode: (mode: ViewMode) => void;
  onChangeSortOption: (option: SortOption) => void;
  onOpenFile: (file: FileEntity) => void;
  onPressMenu: (file: FileEntity) => void;
  onRetry: (file: FileEntity) => void;
  onCancel: (file: FileEntity) => void;
  onDismiss: (file: FileEntity) => void;
}

export function FilesSection({
  files,
  columns,
  viewMode,
  sortOption,
  onChangeViewMode,
  onChangeSortOption,
  onOpenFile,
  onPressMenu,
  onRetry,
  onCancel,
  onDismiss,
}: FilesSectionProps): ReactElement | null {
  const { t } = useTranslation();
  const [sortMenuVisible, setSortMenuVisible] = useState(false);

  if (files.length === 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('dashboard.files.title')}</Text>
        <View style={styles.headerControls}>
          <Pressable onPress={() => setSortMenuVisible(true)} style={styles.sortTrigger}>
            <Icon name="sort" size={16} color={colors.textSecondary} />
            <Text style={styles.sortLabel}>{t(`dashboard.files.sort.${sortOption}`)}</Text>
          </Pressable>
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
          data={files}
          columns={columns}
          keyExtractor={(file) => file.id}
          renderItem={(file) => (
            <DraggableCell id={file.id} kind="file" parentId={file.parentId} label={file.name}>
              <PdfCard
                file={file}
                onPress={() => onOpenFile(file)}
                onPressMenu={() => onPressMenu(file)}
                onRetry={() => onRetry(file)}
                onCancel={() => onCancel(file)}
                onDismiss={() => onDismiss(file)}
              />
            </DraggableCell>
          )}
        />
      ) : (
        <View>
          {files.map((file) => (
            <PdfListRow
              key={file.id}
              file={file}
              onPress={() => onOpenFile(file)}
              onPressMenu={() => onPressMenu(file)}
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
  headerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sortTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  sortLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
});
