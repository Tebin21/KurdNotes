import { useCallback, useMemo, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { DashboardTopBar } from '@/features/dashboard/components/DashboardTopBar';
import { Breadcrumbs } from '@/features/dashboard/components/Breadcrumbs';
import { ImportBanner } from '@/features/dashboard/components/ImportBanner';
import { CategoriesSection } from '@/features/dashboard/components/CategoriesSection';
import { FilesSection } from '@/features/dashboard/components/FilesSection';
import { EmptyLibraryState } from '@/features/dashboard/components/EmptyLibraryState';
import { SearchResultsList } from '@/features/dashboard/components/SearchResultsList';
import { NameEntrySheet } from '@/components/ui/NameEntrySheet';
import { ColorPickerSheet } from '@/features/dashboard/components/ColorPickerSheet';
import {
  ActionMenuSheet,
  type ActionMenuAction,
} from '@/features/dashboard/components/ActionMenuSheet';
import { ConfirmDeleteDialog } from '@/features/dashboard/components/ConfirmDeleteDialog';
import { useResponsiveColumns } from '@/features/dashboard/hooks/useResponsiveColumns';
import { useLibrarySearch } from '@/features/dashboard/hooks/useLibrarySearch';
import {
  getFolderRoute,
  getNoteEditorRoute,
  getPdfWorkspaceRoute,
  HOME_ROUTE,
  FAVORITES_ROUTE,
  SETTINGS_ROUTE,
} from '@/features/dashboard/utils/routes';
import { useLibraryStore } from '@/store/libraryStore';
import {
  selectAncestors,
  selectChildFolders,
  selectChildFiles,
  sortFiles,
  sortFolders,
} from '@/store/librarySelectors';
import {
  startImport,
  retryJob,
  cancelJob,
  dismissJob,
} from '@/services/conversion/conversionQueue';
import { cleanupFiles, saveNoteContent } from '@/services/library/fileStorage';
import { shareFile, shareFolder } from '@/services/library/shareService';
import { SUPPORTED_MIME_TYPES, UnsupportedFormatError } from '@/utils/fileFormat';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useTheme } from '@/providers/ThemeProvider';
import { ACCENT_TO_FOLDER_COLOR } from '@/theme/accentToFolderColor';
import type { FileEntity, FolderColor, FolderEntity } from '@/types/library';

interface FolderBrowserScreenProps {
  folderId: string | null;
}

type LibraryTarget = { kind: 'folder'; item: FolderEntity } | { kind: 'file'; item: FileEntity };
type MenuFollowUpAction = 'rename' | 'changeColor' | 'delete';

export function FolderBrowserScreen({ folderId }: FolderBrowserScreenProps): ReactElement {
  const { t } = useTranslation();
  const router = useRouter();
  const columns = useResponsiveColumns();
  const tokens = useResponsiveTokens();
  const { accentColor } = useTheme();
  const defaultFolderColor = ACCENT_TO_FOLDER_COLOR[accentColor];

  const folders = useLibraryStore((state) => state.folders);
  const files = useLibraryStore((state) => state.files);
  const viewMode = useLibraryStore((state) => state.viewMode);
  const sortOption = useLibraryStore((state) => state.sortOption);
  const folderViewMode = useLibraryStore((state) => state.folderViewMode);
  const folderSortOption = useLibraryStore((state) => state.folderSortOption);

  const [searchQuery, setSearchQuery] = useState('');
  const [createFolderVisible, setCreateFolderVisible] = useState(false);
  const [createFileVisible, setCreateFileVisible] = useState(false);
  const [renameTarget, setRenameTarget] = useState<LibraryTarget | null>(null);
  const [colorTarget, setColorTarget] = useState<FolderEntity | null>(null);
  const [menuTarget, setMenuTarget] = useState<LibraryTarget | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LibraryTarget | null>(null);
  const pendingMenuFollowUpRef = useRef<{ action: MenuFollowUpAction; target: LibraryTarget } | null>(
    null
  );

  const searchResults = useLibrarySearch(searchQuery);
  const isSearching = searchQuery.trim().length > 0;

  const records = { folders, files };
  const childFolders = useMemo(
    () => sortFolders(selectChildFolders(records, folderId), folderSortOption),
    [folders, files, folderId, folderSortOption]
  );
  const childFiles = useMemo(
    () => sortFiles(selectChildFiles(records, folderId), sortOption),
    [folders, files, folderId, sortOption]
  );
  const breadcrumbTrail = useMemo(
    () => selectAncestors(records, folderId),
    [folders, files, folderId]
  );
  const fileCountByFolderId = useMemo(() => {
    const map: Record<string, number> = {};
    for (const file of Object.values(files)) {
      if (file.parentId) {
        map[file.parentId] = (map[file.parentId] ?? 0) + 1;
      }
    }
    return map;
  }, [files]);

  const isRoot = folderId === null;
  const isEmpty = childFolders.length === 0 && childFiles.length === 0;
  const showEmptyState = isEmpty;

  const handleOpenFolder = useCallback(
    (id: string) => {
      router.push(getFolderRoute(id));
    },
    [router]
  );

  const handleOpenFile = useCallback(
    (file: FileEntity) => {
      if (file.conversionStatus !== 'succeeded') return;
      useLibraryStore.getState().markFileOpened(file.id);
      if (file.sourceFormat === 'note') {
        router.push(getNoteEditorRoute(file.id));
        return;
      }
      router.push(getPdfWorkspaceRoute(file.id));
    },
    [router]
  );

  const handleImport = useCallback(async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: SUPPORTED_MIME_TYPES,
      multiple: true,
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;
    for (const asset of result.assets) {
      try {
        startImport(asset, folderId);
      } catch (error) {
        if (error instanceof UnsupportedFormatError) {
          Alert.alert(t('dashboard.importBanner.title'), error.message);
        }
      }
    }
  }, [folderId, t]);

  const handleCreateFolder = useCallback(
    (name: string) => {
      useLibraryStore.getState().createFolder({ parentId: folderId, name, color: defaultFolderColor });
      setCreateFolderVisible(false);
    },
    [folderId, defaultFolderColor]
  );

  const handleCreateFile = useCallback(
    (name: string) => {
      setCreateFileVisible(false);
      const file = useLibraryStore.getState().createNoteFile({ parentId: folderId, name });
      saveNoteContent(file.id, '');
      router.push(getNoteEditorRoute(file.id));
    },
    [folderId, router]
  );

  const handleRenameSubmit = useCallback(
    (name: string) => {
      if (!renameTarget) return;
      if (renameTarget.kind === 'folder') {
        useLibraryStore.getState().renameFolder(renameTarget.item.id, name);
      } else {
        useLibraryStore.getState().renameFile(renameTarget.item.id, name);
      }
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

  const handleMenuAction = useCallback(
    (action: ActionMenuAction) => {
      setMenuTarget((current) => {
        if (!current) return null;
        switch (action) {
          case 'rename':
          case 'changeColor':
          case 'delete':
            pendingMenuFollowUpRef.current = { action, target: current };
            break;
          case 'favorite':
            if (current.kind === 'folder')
              useLibraryStore.getState().toggleFolderFavorite(current.item.id);
            else useLibraryStore.getState().toggleFileFavorite(current.item.id);
            break;
          case 'share':
            void handleShare(current);
            break;
          case 'retry':
            if (current.kind === 'file') handleRetry(current.item);
            break;
          case 'cancel':
            if (current.kind === 'file') handleCancel(current.item);
            break;
          case 'dismiss':
            if (current.kind === 'file') handleDismiss(current.item);
            break;
        }
        return null;
      });
    },
    [handleShare, handleRetry, handleCancel, handleDismiss]
  );

  // Runs only once ActionMenuSheet's native Modal has actually unmounted,
  // so its closing Modal never overlaps with the next sheet's Modal.
  const handleMenuHidden = useCallback(() => {
    const pending = pendingMenuFollowUpRef.current;
    pendingMenuFollowUpRef.current = null;
    if (!pending) return;
    switch (pending.action) {
      case 'rename':
        setRenameTarget(pending.target);
        break;
      case 'changeColor':
        if (pending.target.kind === 'folder') setColorTarget(pending.target.item);
        break;
      case 'delete':
        setDeleteTarget(pending.target);
        break;
    }
  }, []);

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

  return (
    <ScreenContainer fullBleed>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: tokens.spacing('lg'), paddingBottom: tokens.spacing('xxl') },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <DashboardTopBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onPressSettings={() => router.push(SETTINGS_ROUTE)}
          onPressCreateFolder={() => setCreateFolderVisible(true)}
          onPressCreateFile={() => setCreateFileVisible(true)}
          onPressFavorites={() => router.push(FAVORITES_ROUTE)}
        />

        <View style={{ height: Math.round(tokens.spacing('lg') * 0.8) }} />

        {isSearching ? (
          <SearchResultsList
            query={searchQuery}
            folders={searchResults.folders}
            files={searchResults.files}
            onOpenFolder={handleOpenFolder}
            onOpenFile={handleOpenFile}
          />
        ) : (
          <>
            {!isRoot ? (
              <Breadcrumbs
                trail={breadcrumbTrail}
                onNavigateHome={() => router.push(HOME_ROUTE)}
                onNavigateTo={handleOpenFolder}
              />
            ) : null}

            {isRoot ? <ImportBanner onImport={handleImport} /> : null}

            <CategoriesSection
              folders={childFolders}
              fileCountByFolderId={fileCountByFolderId}
              columns={columns}
              viewMode={folderViewMode}
              sortOption={folderSortOption}
              onOpenFolder={handleOpenFolder}
              onPressMenu={(folder) => setMenuTarget({ kind: 'folder', item: folder })}
              onChangeViewMode={(mode) => useLibraryStore.getState().setFolderViewMode(mode)}
              onChangeSortOption={(option) => useLibraryStore.getState().setFolderSortOption(option)}
            />

            <FilesSection
              files={childFiles}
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

            {showEmptyState ? <EmptyLibraryState /> : null}
          </>
        )}
      </ScrollView>

      <NameEntrySheet
        visible={createFolderVisible}
        title={t('dashboard.nameEntry.createFolderTitle')}
        submitLabel={t('dashboard.nameEntry.create')}
        onSubmit={handleCreateFolder}
        onClose={() => setCreateFolderVisible(false)}
      />
      <NameEntrySheet
        visible={createFileVisible}
        title={t('dashboard.nameEntry.createFileTitle')}
        submitLabel={t('dashboard.nameEntry.create')}
        onSubmit={handleCreateFile}
        onClose={() => setCreateFileVisible(false)}
      />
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
        initialColor={colorTarget?.color ?? defaultFolderColor}
        onSubmit={handleColorSubmit}
        onClose={() => setColorTarget(null)}
      />
      <ActionMenuSheet
        visible={menuTarget !== null}
        mode={menuTarget?.kind ?? 'file'}
        isFavorite={menuTarget?.item.isFavorite ?? false}
        fileConversionStatus={menuTarget?.kind === 'file' ? menuTarget.item.conversionStatus : undefined}
        onAction={handleMenuAction}
        onClose={() => setMenuTarget(null)}
        onHidden={handleMenuHidden}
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
  scrollContent: {},
});
