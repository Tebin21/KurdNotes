import { useMemo } from 'react';
import { useLibraryStore } from '@/store/libraryStore';
import type { FolderEntity, FileEntity } from '@/types/library';

export interface SearchResultFolder {
  folder: FolderEntity;
  pathLabel: string;
}

export interface SearchResultFile {
  file: FileEntity;
  pathLabel: string;
}

function buildPathLabel(folders: Record<string, FolderEntity>, parentId: string | null): string {
  const trail: string[] = [];
  let current = parentId ? folders[parentId] : undefined;
  while (current) {
    trail.unshift(current.name);
    current = current.parentId ? folders[current.parentId] : undefined;
  }
  return trail.join(' / ');
}

/** Real-time, whole-tree search (not scoped to the current folder) across folder and file names. */
export function useLibrarySearch(query: string): {
  folders: SearchResultFolder[];
  files: SearchResultFile[];
} {
  const folders = useLibraryStore((state) => state.folders);
  const files = useLibraryStore((state) => state.files);

  return useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return { folders: [], files: [] };
    }

    const matchedFolders = Object.values(folders)
      .filter((folder) => folder.name.toLowerCase().includes(trimmed))
      .map((folder) => ({ folder, pathLabel: buildPathLabel(folders, folder.parentId) }));

    const matchedFiles = Object.values(files)
      .filter((file) => file.name.toLowerCase().includes(trimmed))
      .map((file) => ({ file, pathLabel: buildPathLabel(folders, file.parentId) }));

    return { folders: matchedFolders, files: matchedFiles };
  }, [query, folders, files]);
}
