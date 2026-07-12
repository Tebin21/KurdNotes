import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { STORAGE_KEYS } from '@/constants/storageKeys';
import { mmkvStorage } from '@/store/storage/mmkvStorage';
import { generateId } from '@/utils/id';
import { resolveUniqueName } from '@/utils/uniqueName';
import type {
  FolderColor,
  FolderEntity,
  FileEntity,
  SourceFormat,
  SortOption,
  ViewMode,
} from '@/types/library';
import {
  selectChildFolders,
  selectChildFiles,
  selectDescendantFolderIds,
  isDescendantOf,
  type LibraryRecords,
} from '@/store/librarySelectors';

interface LibraryState {
  folders: Record<string, FolderEntity>;
  files: Record<string, FileEntity>;
  viewMode: ViewMode;
  sortOption: SortOption;
  folderViewMode: ViewMode;
  folderSortOption: SortOption;
  hasHydrated: boolean;

  createFolder: (input: {
    parentId: string | null;
    name: string;
    color: FolderColor;
  }) => FolderEntity;
  renameFolder: (id: string, name: string) => void;
  setFolderColor: (id: string, color: FolderColor) => void;
  toggleFolderFavorite: (id: string) => void;
  moveFolder: (id: string, newParentId: string | null) => void;
  deleteFolder: (id: string) => FileEntity[];

  createFile: (input: {
    parentId: string | null;
    name: string;
    sourceFormat: SourceFormat;
  }) => FileEntity;
  createNoteFile: (input: { parentId: string | null; name: string }) => FileEntity;
  renameFile: (id: string, name: string) => void;
  toggleFileFavorite: (id: string) => void;
  moveFile: (id: string, newParentId: string | null) => void;
  markFileOpened: (id: string) => void;
  updateFileConversionResult: (
    id: string,
    patch: Partial<
      Pick<FileEntity, 'conversionStatus' | 'pdfUri' | 'sizeBytes' | 'conversionJobId'>
    >
  ) => void;
  setFileThumbnail: (id: string, thumbnailUri: string) => void;
  updateFileContent: (id: string, sizeBytes: number) => void;
  deleteFile: (id: string) => FileEntity | null;

  setViewMode: (mode: ViewMode) => void;
  setSortOption: (option: SortOption) => void;
  setFolderViewMode: (mode: ViewMode) => void;
  setFolderSortOption: (option: SortOption) => void;
  setHasHydrated: (value: boolean) => void;
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      folders: {},
      files: {},
      viewMode: 'grid',
      sortOption: 'recent',
      folderViewMode: 'grid',
      folderSortOption: 'recent',
      hasHydrated: false,

      createFolder: ({ parentId, name, color }) => {
        const state = get();
        const siblings = selectChildFolders(state, parentId).map((folder) => folder.name);
        const now = Date.now();
        const folder: FolderEntity = {
          id: generateId(),
          kind: 'folder',
          parentId,
          name: resolveUniqueName(name, siblings),
          color,
          colorMode: 'auto',
          isFavorite: false,
          createdAt: now,
          updatedAt: now,
        };
        set((prev) => ({ folders: { ...prev.folders, [folder.id]: folder } }));
        return folder;
      },

      renameFolder: (id, name) => {
        const state = get();
        const folder = state.folders[id];
        if (!folder) return;
        const siblings = selectChildFolders(state, folder.parentId)
          .filter((sibling) => sibling.id !== id)
          .map((sibling) => sibling.name);
        const resolved = resolveUniqueName(name, siblings);
        set((prev) => ({
          folders: {
            ...prev.folders,
            [id]: { ...folder, name: resolved, updatedAt: Date.now() },
          },
        }));
      },

      setFolderColor: (id, color) => {
        set((prev) => {
          const folder = prev.folders[id];
          if (!folder) return prev;
          return {
            folders: {
              ...prev.folders,
              [id]: { ...folder, color, colorMode: 'custom', updatedAt: Date.now() },
            },
          };
        });
      },

      toggleFolderFavorite: (id) => {
        set((prev) => {
          const folder = prev.folders[id];
          if (!folder) return prev;
          return {
            folders: { ...prev.folders, [id]: { ...folder, isFavorite: !folder.isFavorite } },
          };
        });
      },

      moveFolder: (id, newParentId) => {
        const state = get();
        const folder = state.folders[id];
        if (!folder || folder.parentId === newParentId) return;
        if (newParentId !== null && isDescendantOf(state, newParentId, id)) return;

        const siblings = selectChildFolders(state, newParentId).map((sibling) => sibling.name);
        const resolved = resolveUniqueName(folder.name, siblings);
        set((prev) => ({
          folders: {
            ...prev.folders,
            [id]: { ...folder, parentId: newParentId, name: resolved, updatedAt: Date.now() },
          },
        }));
      },

      deleteFolder: (id) => {
        const state = get();
        const folder = state.folders[id];
        if (!folder) return [];

        const descendantFolderIds = new Set([id, ...selectDescendantFolderIds(state, id)]);
        const removedFiles = Object.values(state.files).filter(
          (file) => file.parentId !== null && descendantFolderIds.has(file.parentId)
        );
        const removedFileIds = new Set(removedFiles.map((file) => file.id));

        set((prev) => {
          const nextFolders = { ...prev.folders };
          for (const folderId of descendantFolderIds) delete nextFolders[folderId];
          const nextFiles = { ...prev.files };
          for (const fileId of removedFileIds) delete nextFiles[fileId];
          return { folders: nextFolders, files: nextFiles };
        });

        return removedFiles;
      },

      createFile: ({ parentId, name, sourceFormat }) => {
        const state = get();
        const siblings = selectChildFiles(state, parentId).map((file) => file.name);
        const now = Date.now();
        const file: FileEntity = {
          id: generateId(),
          kind: 'file',
          parentId,
          name: resolveUniqueName(name, siblings),
          isFavorite: false,
          createdAt: now,
          updatedAt: now,
          lastOpenedAt: null,
          sizeBytes: null,
          pdfUri: null,
          thumbnailUri: null,
          sourceFormat,
          conversionStatus: 'queued',
          conversionJobId: null,
        };
        set((prev) => ({ files: { ...prev.files, [file.id]: file } }));
        return file;
      },

      createNoteFile: ({ parentId, name }) => {
        const state = get();
        const siblings = selectChildFiles(state, parentId).map((file) => file.name);
        const now = Date.now();
        const file: FileEntity = {
          id: generateId(),
          kind: 'file',
          parentId,
          name: resolveUniqueName(name, siblings),
          isFavorite: false,
          createdAt: now,
          updatedAt: now,
          lastOpenedAt: null,
          sizeBytes: 0,
          pdfUri: null,
          thumbnailUri: null,
          sourceFormat: 'note',
          conversionStatus: 'succeeded',
          conversionJobId: null,
        };
        set((prev) => ({ files: { ...prev.files, [file.id]: file } }));
        return file;
      },

      renameFile: (id, name) => {
        const state = get();
        const file = state.files[id];
        if (!file) return;
        const siblings = selectChildFiles(state, file.parentId)
          .filter((sibling) => sibling.id !== id)
          .map((sibling) => sibling.name);
        const resolved = resolveUniqueName(name, siblings);
        set((prev) => ({
          files: { ...prev.files, [id]: { ...file, name: resolved, updatedAt: Date.now() } },
        }));
      },

      toggleFileFavorite: (id) => {
        set((prev) => {
          const file = prev.files[id];
          if (!file) return prev;
          return { files: { ...prev.files, [id]: { ...file, isFavorite: !file.isFavorite } } };
        });
      },

      moveFile: (id, newParentId) => {
        const state = get();
        const file = state.files[id];
        if (!file || file.parentId === newParentId) return;
        const siblings = selectChildFiles(state, newParentId).map((sibling) => sibling.name);
        const resolved = resolveUniqueName(file.name, siblings);
        set((prev) => ({
          files: {
            ...prev.files,
            [id]: { ...file, parentId: newParentId, name: resolved, updatedAt: Date.now() },
          },
        }));
      },

      markFileOpened: (id) => {
        set((prev) => {
          const file = prev.files[id];
          if (!file) return prev;
          return { files: { ...prev.files, [id]: { ...file, lastOpenedAt: Date.now() } } };
        });
      },

      updateFileConversionResult: (id, patch) => {
        set((prev) => {
          const file = prev.files[id];
          if (!file) return prev;
          return { files: { ...prev.files, [id]: { ...file, ...patch, updatedAt: Date.now() } } };
        });
      },

      setFileThumbnail: (id, thumbnailUri) => {
        set((prev) => {
          const file = prev.files[id];
          if (!file) return prev;
          return { files: { ...prev.files, [id]: { ...file, thumbnailUri } } };
        });
      },

      updateFileContent: (id, sizeBytes) => {
        set((prev) => {
          const file = prev.files[id];
          if (!file) return prev;
          return { files: { ...prev.files, [id]: { ...file, sizeBytes, updatedAt: Date.now() } } };
        });
      },

      deleteFile: (id) => {
        const file = get().files[id] ?? null;
        if (!file) return null;
        set((prev) => {
          const nextFiles = { ...prev.files };
          delete nextFiles[id];
          return { files: nextFiles };
        });
        return file;
      },

      setViewMode: (mode) => set({ viewMode: mode }),
      setSortOption: (option) => set({ sortOption: option }),
      setFolderViewMode: (mode) => set({ folderViewMode: mode }),
      setFolderSortOption: (option) => set({ folderSortOption: option }),
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: STORAGE_KEYS.LIBRARY,
      storage: createJSONStorage(() => mmkvStorage),
      partialize: (state) => ({
        folders: state.folders,
        files: state.files,
        viewMode: state.viewMode,
        sortOption: state.sortOption,
        folderViewMode: state.folderViewMode,
        folderSortOption: state.folderSortOption,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export type { LibraryRecords };
