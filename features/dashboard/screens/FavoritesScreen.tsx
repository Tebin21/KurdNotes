import { useCallback, useMemo, useState } from 'react';
import type { ReactElement } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { IconButton } from '@/components/ui/IconButton';
import { useRTL } from '@/hooks/useRTL';
import { mirrorTransform } from '@/utils/rtl';
import { CategoriesSection } from '@/features/dashboard/components/CategoriesSection';
import { FilesSection } from '@/features/dashboard/components/FilesSection';
import {
  ActionMenuSheet,
  type ActionMenuAction,
} from '@/features/dashboard/components/ActionMenuSheet';
import { ConfirmDeleteDialog } from '@/features/dashboard/components/ConfirmDeleteDialog';
import { ColorPickerSheet } from '@/features/dashboard/components/ColorPickerSheet';
import { NameEntrySheet } from '@/features/dashboard/components/NameEntrySheet';
import { useResponsiveColumns } from '@/features/dashboard/hooks/useResponsiveColumns';
import { getFolderRoute } from '@/features/dashboard/utils/routes';
import { useLibraryStore } from '@/store/libraryStore';
import { selectFavoriteFolders, selectFavoriteFiles } from '@/store/librarySelectors';
import { retryJob, cancelJob, dismissJob } from '@/services/conversion/conversionQueue';
import { cleanupFiles } from '@/services/library/fileStorage';
import { shareFile, shareFolder } from '@/services/library/shareService';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import type { FileEntity, FolderColor, FolderEntity } from '@/types/library';

type LibraryTarget = { kind: 'folder'; item: FolderEntity } | { kind: 'file'; item: FileEntity };

export function FavoritesScreen(): ReactElement {
  const { t } = useTranslation();
  const router = useRouter();
  const isRTL = useRTL();
  const columns = useResponsiveColumns();

  const folders = useLibraryStore((state) => state.folders);
  const files = useLibraryStore((state) => state.files);
  const viewMode = useLibraryStore((state) => state.viewMode);
  const sortOption = useLibraryStore((state) => state.sortOption);

  const [renameTarget, setRenameTarget] = useState<LibraryTarget | null>(null);
  const [colorTarget, setColorTarget] = useState<FolderEntity | null>(null);
  const [menuTarget, setMenuTarget] = useState<LibraryTarget | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LibraryTarget | null>(null);

  const records = { folders, files };
  const favoriteFolders = useMemo(() => selectFavoriteFolders(records), [folders, files]);
  const favoriteFiles = useMemo(() => selectFavoriteFiles(records), [folders, files]);

  const fileCountByFolderId = useMemo(() => {
    const map: Record<string, number> = {};
    for (const file of Object.values(files)) {
      if (file.parentId) {
        map[file.parentId] = (map[file.parentId] ?? 0) + 1;
      }
    }
    return map;
  }, [files]);

  const handleOpenFolder = useCallback((id: string) => router.push(getFolderRoute(id)), [router]);

  const handleOpenFile = useCallback(
    (file: FileEntity) => {
      if (file.conversionStatus !== 'succeeded') return;
      useLibraryStore.getState().markFileOpened(file.id);
      Alert.alert(t('dashboard.openStub.title'), t('dashboard.openStub.message'));
    },
    [t]
  );

  const handleRenameSubmit = useCallback(
    (name: string) => {
      if (!renameTarget) return;
      if (renameTarget.kind === 'folder')
        useLibraryStore.getState().renameFolder(renameTarget.item.id, name);
      else useLibraryStore.getState().renameFile(renameTarget.item.id, name);
      setRenameTarget(null);
    },
    [renameTarget]
  );

  const handleColorSubmit = useCallback(
    (color: FolderColor) => {
      if (!colorTarget) return;
      useLibraryStore.getState().setFolderColor(colorTarget.id, color);
      setColorTarget(null);
    },
    [colorTarget]
  );

  const handleShare = useCallback(
    async (target: LibraryTarget) => {
      try {
        if (target.kind === 'folder') await shareFolder(target.item);
        else await shareFile(target.item);
      } catch {
        Alert.alert(t('dashboard.actionMenu.share'), t('dashboard.share.zipFailed'));
      }
    },
    [t]
  );

  const handleMenuAction = useCallback(
    (action: ActionMenuAction) => {
      setMenuTarget((current) => {
        if (!current) return null;
        switch (action) {
          case 'rename':
            setRenameTarget(current);
            break;
          case 'changeColor':
            if (current.kind === 'folder') setColorTarget(current.item);
            break;
          case 'favorite':
            if (current.kind === 'folder')
              useLibraryStore.getState().toggleFolderFavorite(current.item.id);
            else useLibraryStore.getState().toggleFileFavorite(current.item.id);
            break;
          case 'share':
            void handleShare(current);
            break;
          case 'delete':
            setDeleteTarget(current);
            break;
        }
        return null;
      });
    },
    [handleShare]
  );

  const handleConfirmDelete = useCallback(() => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === 'folder') {
      const removedFiles = useLibraryStore.getState().deleteFolder(deleteTarget.item.id);
      cleanupFiles(removedFiles);
    } else {
      const removed = useLibraryStore.getState().deleteFile(deleteTarget.item.id);
      if (removed) cleanupFiles([removed]);
    }
    setDeleteTarget(null);
  }, [deleteTarget]);

  const handleRetry = useCallback((file: FileEntity) => {
    if (file.conversionJobId) retryJob(file.conversionJobId);
  }, []);
  const handleCancel = useCallback((file: FileEntity) => {
    if (file.conversionJobId) cancelJob(file.conversionJobId);
  }, []);
  const handleDismiss = useCallback((file: FileEntity) => {
    if (file.conversionJobId) dismissJob(file.conversionJobId);
    else useLibraryStore.getState().deleteFile(file.id);
  }, []);

  const isEmpty = favoriteFolders.length === 0 && favoriteFiles.length === 0;

  return (
    <ScreenContainer fullBleed>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.backButton, mirrorTransform(!isRTL)]}>
          <IconButton
            name="chevron-right"
            variant="ghost"
            accessibilityLabel={t('dashboard.breadcrumbs.home')}
            onPress={() => router.back()}
          />
        </View>
        <Text style={styles.title}>{t('dashboard.favorites.title')}</Text>

        {isEmpty ? (
          <Text style={styles.empty}>{t('dashboard.favorites.empty')}</Text>
        ) : (
          <>
            <CategoriesSection
              folders={favoriteFolders}
              fileCountByFolderId={fileCountByFolderId}
              columns={columns}
              onOpenFolder={handleOpenFolder}
              onPressMenu={(folder) => setMenuTarget({ kind: 'folder', item: folder })}
            />
            <FilesSection
              files={favoriteFiles}
              columns={columns}
              viewMode={viewMode}
              sortOption={sortOption}
              onChangeViewMode={(mode) => useLibraryStore.getState().setViewMode(mode)}
              onChangeSortOption={(option) => useLibraryStore.getState().setSortOption(option)}
              onOpenFile={handleOpenFile}
              onPressMenu={(file) => setMenuTarget({ kind: 'file', item: file })}
              onRetry={handleRetry}
              onCancel={handleCancel}
              onDismiss={handleDismiss}
            />
          </>
        )}
      </ScrollView>

      <NameEntrySheet
        visible={renameTarget !== null}
        title={t(
          renameTarget?.kind === 'folder'
            ? 'dashboard.nameEntry.renameFolderTitle'
            : 'dashboard.nameEntry.renameFileTitle'
        )}
        submitLabel={t('dashboard.nameEntry.save')}
        initialValue={renameTarget?.item.name}
        onSubmit={handleRenameSubmit}
        onClose={() => setRenameTarget(null)}
      />
      <ColorPickerSheet
        visible={colorTarget !== null}
        initialColor={colorTarget?.color ?? 'green'}
        onSubmit={handleColorSubmit}
        onClose={() => setColorTarget(null)}
      />
      <ActionMenuSheet
        visible={menuTarget !== null}
        mode={menuTarget?.kind ?? 'file'}
        isFavorite={menuTarget?.item.isFavorite ?? false}
        onAction={handleMenuAction}
        onClose={() => setMenuTarget(null)}
      />
      <ConfirmDeleteDialog
        visible={deleteTarget !== null}
        mode={deleteTarget?.kind ?? 'file'}
        itemName={deleteTarget?.item.name ?? ''}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  backButton: {
    marginBottom: spacing.sm,
    alignSelf: 'flex-start',
  },
  title: {
    ...typography.display,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  empty: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xl,
    textAlign: 'center',
  },
});
