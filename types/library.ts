import type { FolderColorToken } from '@/theme/folderColors';

export type FolderColor = FolderColorToken;

export const SOURCE_FORMATS = ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'txt', 'rtf', 'odt'] as const;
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
