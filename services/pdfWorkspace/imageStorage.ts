import { File } from 'expo-file-system';
import { annotationImagesDir } from '@/services/library/fileStorage';

/**
 * Copies a picker-returned uri (transient, OS-owned, may vanish once the
 * picker session ends) into permanent per-file storage — same
 * copy-into-library-then-forget-the-source rationale as finalizePdf and
 * getCachedPageBitmapUri (pageBitmapCache.ts), just targeting the annotation
 * images directory instead of the pdfs/bitmap-cache ones.
 */
export async function copyPickedImageIntoLibrary(
  fileId: string,
  sourceUri: string,
  imageId: string
): Promise<string> {
  const dir = annotationImagesDir(fileId);
  dir.create({ intermediates: true, idempotent: true });
  const target = new File(dir, `${imageId}.jpg`);
  await new File(sourceUri).copy(target, { overwrite: true });
  return target.uri;
}
