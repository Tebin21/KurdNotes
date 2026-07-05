import type { FolderEntity, FileEntity, SortOption } from '@/types/library';

export interface LibraryRecords {
  folders: Record<string, FolderEntity>;
  files: Record<string, FileEntity>;
}

export function selectFolder(state: LibraryRecords, id: string | null): FolderEntity | null {
  return id ? (state.folders[id] ?? null) : null;
}

export function selectChildFolders(state: LibraryRecords, parentId: string | null): FolderEntity[] {
  return Object.values(state.folders).filter((folder) => folder.parentId === parentId);
}

export function selectChildFiles(state: LibraryRecords, parentId: string | null): FileEntity[] {
  return Object.values(state.files).filter((file) => file.parentId === parentId);
}

/** Root-to-leaf ancestor trail (root first), used for breadcrumbs. Excludes `folderId` itself is false — the trail includes it as the last entry. */
export function selectAncestors(state: LibraryRecords, folderId: string | null): FolderEntity[] {
  const trail: FolderEntity[] = [];
  let current = selectFolder(state, folderId);
  while (current) {
    trail.unshift(current);
    current = selectFolder(state, current.parentId);
  }
  return trail;
}

/** All folder ids nested (at any depth) under `rootId`, not including `rootId` itself. */
export function selectDescendantFolderIds(state: LibraryRecords, rootId: string): string[] {
  const result: string[] = [];
  const stack = [rootId];
  while (stack.length > 0) {
    const current = stack.pop() as string;
    for (const folder of Object.values(state.folders)) {
      if (folder.parentId === current) {
        result.push(folder.id);
        stack.push(folder.id);
      }
    }
  }
  return result;
}

/** True if `candidateId` is `ancestorId` itself or lives anywhere under it. */
export function isDescendantOf(
  state: LibraryRecords,
  candidateId: string,
  ancestorId: string
): boolean {
  if (candidateId === ancestorId) return true;
  let current = state.folders[candidateId];
  while (current) {
    if (current.parentId === ancestorId) return true;
    current = current.parentId ? state.folders[current.parentId] : (undefined as never);
  }
  return false;
}

export function selectFavoriteFolders(state: LibraryRecords): FolderEntity[] {
  return Object.values(state.folders).filter((folder) => folder.isFavorite);
}

export function selectFavoriteFiles(state: LibraryRecords): FileEntity[] {
  return Object.values(state.files).filter((file) => file.isFavorite);
}

export function sortFiles(files: FileEntity[], option: SortOption): FileEntity[] {
  const sorted = [...files];
  switch (option) {
    case 'recent':
      return sorted.sort((a, b) => b.updatedAt - a.updatedAt);
    case 'oldest':
      return sorted.sort((a, b) => a.updatedAt - b.updatedAt);
    case 'az':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'za':
      return sorted.sort((a, b) => b.name.localeCompare(a.name));
    case 'largest':
      return sorted.sort((a, b) => (b.sizeBytes ?? 0) - (a.sizeBytes ?? 0));
    case 'smallest':
      return sorted.sort((a, b) => (a.sizeBytes ?? 0) - (b.sizeBytes ?? 0));
    case 'recentlyOpened':
      return sorted.sort((a, b) => (b.lastOpenedAt ?? 0) - (a.lastOpenedAt ?? 0));
    default:
      return sorted;
  }
}

/**
 * Same sort menu as `sortFiles`, applied to folders. `largest`/`smallest`/
 * `recentlyOpened` have no folder-side equivalent (no `sizeBytes` or
 * `lastOpenedAt` on `FolderEntity`), so they fall through to the same
 * unsorted-copy default `sortFiles` uses for unrecognized options.
 */
export function sortFolders(folders: FolderEntity[], option: SortOption): FolderEntity[] {
  const sorted = [...folders];
  switch (option) {
    case 'recent':
      return sorted.sort((a, b) => b.updatedAt - a.updatedAt);
    case 'oldest':
      return sorted.sort((a, b) => a.updatedAt - b.updatedAt);
    case 'az':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'za':
      return sorted.sort((a, b) => b.name.localeCompare(a.name));
    default:
      return sorted;
  }
}
