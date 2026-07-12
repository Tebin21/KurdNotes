import { useCallback, useMemo, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { IconButton } from '@/components/ui/IconButton';
import { useRTL } from '@/hooks/useRTL';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { mirrorTransform, rtlTextStyle } from '@/utils/rtl';
import { CategoriesSection } from '@/features/dashboard/components/CategoriesSection';
import { FilesSection } from '@/features/dashboard/components/FilesSection';
import {
  ActionMenuSheet,
  type ActionMenuAction,
} from '@/features/dashboard/components/ActionMenuSheet';
import { ConfirmDeleteDialog } from '@/features/dashboard/components/ConfirmDeleteDialog';
import { ColorPickerSheet } from '@/features/dashboard/components/ColorPickerSheet';
import { NameEntrySheet } from '@/components/ui/NameEntrySheet';
import { useResponsiveColumns } from '@/features/dashboard/hooks/useResponsiveColumns';
import {
  getFolderRoute,
  getNoteEditorRoute,
  getPdfWorkspaceRoute,
} from '@/features/dashboard/utils/routes';
import { useLibraryStore } from '@/store/libraryStore';
import { selectFavoriteFolders, selectFavoriteFiles } from '@/store/librarySelectors';
import { retryJob, cancelJob, dismissJob } from '@/services/conversion/conversionQueue';
import { cleanupFiles } from '@/services/library/fileStorage';
import { shareFile, shareFolder } from '@/services/library/shareService';
import { typography } from '@/theme/typography';
import { useTheme } from '@/providers/ThemeProvider';
import { ACCENT_TO_FOLDER_COLOR } from '@/theme/accentToFolderColor';
import type { FileEntity, FolderColor, FolderEntity } from '@/types/library';

type LibraryTarget = { kind: 'folder'; item: FolderEntity } | { kind: 'file'; item: FileEntity };
type MenuFollowUpAction = 'rename' | 'changeColor' | 'delete';

/** Ratios derived from the existing type tokens (theme/typography.ts), not invented. */
const DISPLAY_LINE_HEIGHT_RATIO = typography.display.lineHeight / typography.display.fontSize;
const BODY_LINE_HEIGHT_RATIO = typography.body.lineHeight / typography.body.fontSize;

export function FavoritesScreen(): ReactElement {
  const { t } = useTranslation();
  const { colors, accentColor, fontFamilyForToken } = useTheme();
  const defaultFolderColor = ACCENT_TO_FOLDER_COLOR[accentColor];
  const router = useRouter();
  const isRTL = useRTL();
  const tokens = useResponsiveTokens();
  const columns = useResponsiveColumns();

  const titleFontSize = tokens.fontSize('display');
  const titleLineHeight = Math.round(titleFontSize * DISPLAY_LINE_HEIGHT_RATIO);
  const emptyFontSize = tokens.fontSize('body');
  const emptyLineHeight = Math.round(emptyFontSize * BODY_LINE_HEIGHT_RATIO);

  const folders = useLibraryStore((state) => state.folders);
  const files = useLibraryStore((state) => state.files);
  const viewMode = useLibraryStore((state) => state.viewMode);
  const sortOption = useLibraryStore((state) => state.sortOption);
  const folderViewMode = useLibraryStore((state) => state.folderViewMode);
  const folderSortOption = useLibraryStore((state) => state.folderSortOption);

  const [renameTarget, setRenameTarget] = useState<LibraryTarget | null>(null);
  const [colorTarget, setColorTarget] = useState<FolderEntity | null>(null);
  const [menuTarget, setMenuTarget] = useState<LibraryTarget | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LibraryTarget | null>(null);
  const pendingMenuFollowUpRef = useRef<{ action: MenuFollowUpAction; target: LibraryTarget } | null>(
    null
  );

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
      if (file.sourceFormat === 'note') {
        router.push(getNoteEditorRoute(file.id));
        return;
      }
      router.push(getPdfWorkspaceRoute(file.id));
    },
    [router]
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

  const isEmpty = favoriteFolders.length === 0 && favoriteFiles.length === 0;

  return (
    <ScreenContainer fullBleed>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: tokens.spacing('lg'), paddingBottom: tokens.spacing('xxl') },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[styles.backButton, mirrorTransform(!isRTL), { marginBottom: tokens.spacing('sm') }]}
        >
          <IconButton
            name="chevron-right"
            variant="ghost"
            accessibilityLabel={t('dashboard.breadcrumbs.home')}
            onPress={() => router.back()}
          />
        </View>
        <Text
          style={[
            styles.title,
            {
              color: colors.textPrimary,
              fontFamily: fontFamilyForToken('display'),
              fontSize: titleFontSize,
              lineHeight: titleLineHeight,
              marginBottom: tokens.spacing('md'),
              ...rtlTextStyle(isRTL),
              alignSelf: isRTL ? 'flex-end' : 'flex-start',
            },
          ]}
        >
          {t('dashboard.favorites.title')}
        </Text>

        {isEmpty ? (
          <Text
            style={[
              styles.empty,
              {
                color: colors.textSecondary,
                fontFamily: fontFamilyForToken('body'),
                fontSize: emptyFontSize,
                lineHeight: emptyLineHeight,
                marginTop: tokens.spacing('xl'),
                writingDirection: isRTL ? 'rtl' : 'ltr',
              },
            ]}
          >
            {t('dashboard.favorites.empty')}
          </Text>
        ) : (
          <>
            <CategoriesSection
              folders={favoriteFolders}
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
  backButton: {
    alignSelf: 'flex-start',
  },
  title: {},
  empty: {
    textAlign: 'center',
  },
});
