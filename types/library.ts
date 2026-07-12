import type { FolderColorToken } from '@/theme/folderColors';

export type FolderColor = FolderColorToken;

/**
 * 'auto' folders track the current Theme Accent color live; 'custom' folders
 * keep the color the user explicitly picked, even as the accent changes.
 * Absent on folders persisted before this field existed — always treat a
 * missing `colorMode` as 'auto' (see FolderCard.tsx / FolderListRow.tsx).
 */
export type FolderColorMode = 'auto' | 'custom';

export const SOURCE_FORMATS = ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'txt', 'rtf', 'odt', 'note'] as const;
export type SourceFormat = (typeof SOURCE_FORMATS)[number];

export const CONVERSION_STATUSES = [
  'queued',
  'converting',
  'succeeded',
  'failed',
  'cancelled',
] as const;
export type ConversionStatus = (typeof CONVERSION_STATUSES)[number];

export const SORT_OPTIONS = [
  'recent',
  'oldest',
  'az',
  'za',
  'largest',
  'smallest',
  'recentlyOpened',
] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export type ViewMode = 'grid' | 'list';

export interface FolderEntity {
  id: string;
  kind: 'folder';
  parentId: string | null;
  name: string;
  color: FolderColor;
  /** Optional for backward compatibility with folders persisted before this field existed. */
  colorMode?: FolderColorMode;
  isFavorite: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface FileEntity {
  id: string;
  kind: 'file';
  parentId: string | null;
  name: string;
  isFavorite: boolean;
  createdAt: number;
  updatedAt: number;
  lastOpenedAt: number | null;
  sizeBytes: number | null;
  pdfUri: string | null;
  thumbnailUri: string | null;
  sourceFormat: SourceFormat;
  conversionStatus: ConversionStatus;
  conversionJobId: string | null;
}

export type LibraryItem = FolderEntity | FileEntity;
