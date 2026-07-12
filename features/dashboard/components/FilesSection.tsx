import { useState } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { SegmentedToggle } from '@/components/ui/SegmentedToggle';
import { ResponsiveGrid } from '@/features/dashboard/components/ResponsiveGrid';
import { PdfCard } from '@/features/dashboard/components/PdfCard';
import { PdfListRow } from '@/features/dashboard/components/PdfListRow';
import { SortMenuSheet } from '@/features/dashboard/components/SortMenuSheet';
import { DraggableCell } from '@/features/dashboard/dragDrop/DraggableCell';
import { iconSize } from '@/theme/iconSize';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useRTL } from '@/hooks/useRTL';
import { rtlTextStyle } from '@/utils/rtl';
import { useTheme } from '@/providers/ThemeProvider';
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
  const { colors, fontFamilyForToken } = useTheme();
  const tokens = useResponsiveTokens();
  const isRTL = useRTL();
  const [sortMenuVisible, setSortMenuVisible] = useState(false);

  if (files.length === 0) {
    return null;
  }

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
          {t('dashboard.files.title')}
        </Text>
        <View style={[styles.headerControls, { direction: isRTL ? 'rtl' : 'ltr' }]}>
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
          data={files}
          columns={columns}
          gutter={tokens.spacing('sm')}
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
  sortTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  sortLabel: {
    ...typography.bodySmall,
  },
});
