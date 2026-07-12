import { Directory, File, Paths } from 'expo-file-system';
import type { FileEntity } from '@/types/library';
import { useAnnotationStore } from '@/store/annotationStore';

function libraryRoot(): Directory {
  return new Directory(Paths.document, 'library');
}

function pdfsDir(): Directory {
  return new Directory(libraryRoot(), 'pdfs');
}

function thumbnailsDir(): Directory {
  return new Directory(libraryRoot(), 'thumbnails');
}

function notesDir(): Directory {
  return new Directory(libraryRoot(), 'notes');
}

function annotationsRootDir(): Directory {
  return new Directory(libraryRoot(), 'annotations');
}

/** Per-file annotation directory: manifest.json, pages/{index}.json, images/{id}.jpg. */
function annotationDir(fileId: string): Directory {
  return new Directory(annotationsRootDir(), fileId);
}

function importsDir(): Directory {
  return new Directory(Paths.cache, 'imports');
}

function exportsDir(): Directory {
  return new Directory(Paths.cache, 'exports');
}

/** Regeneratable — always re-derivable from the source PDF, so it lives under
 *  the OS-reclaimable cache dir rather than permanent library/ storage. */
function pdfBitmapCacheDir(): Directory {
  return new Directory(Paths.cache, 'pdfBitmaps');
}

/** Creates all permanent + scratch directories used by the library. Safe to call repeatedly. */
export function ensureLibraryDirs(): void {
  pdfsDir().create({ intermediates: true, idempotent: true });
  thumbnailsDir().create({ intermediates: true, idempotent: true });
  notesDir().create({ intermediates: true, idempotent: true });
  annotationsRootDir().create({ intermediates: true, idempotent: true });
  importsDir().create({ intermediates: true, idempotent: true });
  exportsDir().create({ intermediates: true, idempotent: true });
}

export function annotationManifestUri(fileId: string): string {
  return new File(annotationDir(fileId), 'manifest.json').uri;
}

function annotationPagesDir(fileId: string): Directory {
  return new Directory(annotationDir(fileId), 'pages');
}

export function annotationPageUri(fileId: string, pageIndex: number): string {
  return new File(annotationPagesDir(fileId), `${pageIndex}.json`).uri;
}

export function annotationImagesDir(fileId: string): Directory {
  return new Directory(annotationDir(fileId), 'images');
}

export function pdfBitmapCacheUri(fileId: string, pageIndex: number): string {
  return new File(new Directory(pdfBitmapCacheDir(), fileId), `${pageIndex}.jpg`).uri;
}

export function getPdfUri(fileId: string): string {
  return new File(pdfsDir(), `${fileId}.pdf`).uri;
}

export function getThumbnailUri(fileId: string): string {
  return new File(thumbnailsDir(), `${fileId}.jpg`).uri;
}

export function getNoteContentUri(fileId: string): string {
  return new File(notesDir(), `${fileId}.txt`).uri;
}

/** Returns '' if the note has no content on disk yet (e.g. a freshly created blank file). */
export function readNoteContent(fileId: string): string {
  const file = new File(notesDir(), `${fileId}.txt`);
  if (!file.exists) return '';
  return file.textSync();
}

/** Creates the note's text file on first save, overwrites on every subsequent autosave. Synchronous — write() has no async variant. */
export function saveNoteContent(fileId: string, text: string): { uri: string; sizeBytes: number } {
  const file = new File(notesDir(), `${fileId}.txt`);
  if (!file.exists) {
    file.create({ intermediates: true, overwrite: true });
  }
  file.write(text);
  return { uri: file.uri, sizeBytes: file.size };
}

export function deleteNoteContent(fileId: string): void {
  const file = new File(notesDir(), `${fileId}.txt`);
  if (file.exists) file.delete();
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

function safeDeleteDirectory(directory: Directory): void {
  if (directory.exists) {
    directory.delete();
  }
}

/** Batch-deletes on-disk PDF + thumbnail bytes for a set of removed file entities. Never throws. */
export function cleanupFiles(files: FileEntity[]): void {
  for (const file of files) {
    safeDelete(file.pdfUri);
    safeDelete(file.thumbnailUri);
    if (file.sourceFormat === 'note') {
      deleteNoteContent(file.id);
    }
    safeDeleteDirectory(annotationDir(file.id));
    safeDeleteDirectory(new Directory(pdfBitmapCacheDir(), file.id));
    useAnnotationStore.getState().deleteManifest(file.id);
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
