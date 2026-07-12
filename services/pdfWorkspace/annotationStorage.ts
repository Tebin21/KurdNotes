import { File } from 'expo-file-system';
import type { AnnotationManifest, AnnotationPage } from '@/types/annotation';
import { annotationManifestUri, annotationPageUri } from '@/services/library/fileStorage';

function readJsonFile<T>(uri: string): T | null {
  const file = new File(uri);
  if (!file.exists) return null;
  try {
    return JSON.parse(file.textSync()) as T;
  } catch {
    return null;
  }
}

/** Creates the file (and any missing parent directories) on first write, overwrites after. */
function writeJsonFile(uri: string, value: unknown): void {
  const file = new File(uri);
  if (!file.exists) {
    file.create({ intermediates: true, overwrite: true });
  }
  file.write(JSON.stringify(value));
}

/** Only exists on disk once a page has had at least one object — most pages of a
 *  large PDF never get a file at all. */
export function readAnnotationPage(fileId: string, pageIndex: number): AnnotationPage | null {
  return readJsonFile<AnnotationPage>(annotationPageUri(fileId, pageIndex));
}

export function writeAnnotationPage(fileId: string, page: AnnotationPage): void {
  writeJsonFile(annotationPageUri(fileId, page.pageIndex), page);
}

/** Batch form for autosave flush — writes only the pages actually marked dirty. */
export function writeAnnotationPages(fileId: string, pages: AnnotationPage[]): void {
  for (const page of pages) {
    writeAnnotationPage(fileId, page);
  }
}

export function deleteAnnotationPage(fileId: string, pageIndex: number): void {
  const file = new File(annotationPageUri(fileId, pageIndex));
  if (file.exists) file.delete();
}

/** Durability backstop, reconciled against the fast-path MMKV copy on file open
 *  (store/annotationStore.ts) — disk wins if they disagree, since disk is the
 *  last thing actually flushed. */
export function readAnnotationManifestFromDisk(fileId: string): AnnotationManifest | null {
  return readJsonFile<AnnotationManifest>(annotationManifestUri(fileId));
}

export function writeAnnotationManifestToDisk(fileId: string, manifest: AnnotationManifest): void {
  writeJsonFile(annotationManifestUri(fileId), manifest);
}
