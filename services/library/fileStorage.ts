import { Directory, File, Paths } from 'expo-file-system';
import type { FileEntity } from '@/types/library';

function libraryRoot(): Directory {
  return new Directory(Paths.document, 'library');
}

function pdfsDir(): Directory {
  return new Directory(libraryRoot(), 'pdfs');
}

function thumbnailsDir(): Directory {
  return new Directory(libraryRoot(), 'thumbnails');
}

function importsDir(): Directory {
  return new Directory(Paths.cache, 'imports');
}

function exportsDir(): Directory {
  return new Directory(Paths.cache, 'exports');
}

/** Creates all permanent + scratch directories used by the library. Safe to call repeatedly. */
export function ensureLibraryDirs(): void {
  pdfsDir().create({ intermediates: true, idempotent: true });
  thumbnailsDir().create({ intermediates: true, idempotent: true });
  importsDir().create({ intermediates: true, idempotent: true });
  exportsDir().create({ intermediates: true, idempotent: true });
}

export function getPdfUri(fileId: string): string {
  return new File(pdfsDir(), `${fileId}.pdf`).uri;
}

export function getThumbnailUri(fileId: string): string {
  return new File(thumbnailsDir(), `${fileId}.jpg`).uri;
}

/** Copies a staged/rendered source file into its permanent `library/pdfs/{fileId}.pdf` location. */
export function finalizePdf(fileId: string, sourceUri: string): { uri: string; sizeBytes: number } {
  const source = new File(sourceUri);
  const destination = new File(pdfsDir(), `${fileId}.pdf`);
  source.copySync(destination, { overwrite: true });
  return { uri: destination.uri, sizeBytes: destination.size };
}

/** Moves a generated thumbnail image into its permanent `library/thumbnails/{fileId}.jpg` location. */
export function finalizeThumbnail(fileId: string, sourceUri: string): string {
  const source = new File(sourceUri);
  const destination = new File(thumbnailsDir(), `${fileId}.jpg`);
  source.copySync(destination, { overwrite: true });
  return destination.uri;
}

function safeDelete(uri: string | null): void {
  if (!uri) return;
  const file = new File(uri);
  if (file.exists) {
    file.delete();
  }
}

export function deletePdf(fileId: string): void {
  safeDelete(getPdfUri(fileId));
}

export function deleteThumbnail(fileId: string): void {
  safeDelete(getThumbnailUri(fileId));
}

/** Batch-deletes on-disk PDF + thumbnail bytes for a set of removed file entities. Never throws. */
export function cleanupFiles(files: FileEntity[]): void {
  for (const file of files) {
    safeDelete(file.pdfUri);
    safeDelete(file.thumbnailUri);
  }
}

/** Copies a freshly-picked document into per-job cache staging so it survives even if the OS-provided uri is transient (e.g. Android SAF). */
export function stageImport(pickedUri: string, jobId: string, filename: string): string {
  const jobDir = new Directory(importsDir(), jobId);
  jobDir.create({ intermediates: true, idempotent: true });
  const source = new File(pickedUri);
  const destination = new File(jobDir, filename);
  source.copySync(destination, { overwrite: true });
  return destination.uri;
}

export function stagedSourceExists(sourceUri: string): boolean {
  if (!sourceUri) return false;
  return new File(sourceUri).exists;
}

/** Recovers a staged source file's uri from just its job id — used to reconnect an interrupted job after an app restart, when the in-memory job record (and its sourceUri) was lost. */
export function findStagedSource(jobId: string): string | null {
  const jobDir = new Directory(importsDir(), jobId);
  if (!jobDir.exists) return null;
  const staged = jobDir.list().find((entry): entry is File => entry instanceof File);
  return staged ? staged.uri : null;
}

export function cleanupImportStaging(jobId: string): void {
  const jobDir = new Directory(importsDir(), jobId);
  if (jobDir.exists) {
    jobDir.delete();
  }
}

/** Returns a not-yet-existing target File for a folder-share zip archive. */
export function newExportZipTarget(folderName: string): File {
  exportsDir().create({ intermediates: true, idempotent: true });
  const safeName = folderName.trim().replace(/[/\\?%*:|"<>]/g, '-') || 'folder';
  return new File(exportsDir(), `${safeName}-${Date.now()}.zip`);
}
