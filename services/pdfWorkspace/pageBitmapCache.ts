import { File } from 'expo-file-system';
import { pdfBitmapCacheUri } from '@/services/library/fileStorage';
import type { PdfPageRasterizer } from './pdfPageRasterizer';

const RASTER_QUALITY = 90;

/** De-dupes concurrent requests for the same page (e.g. the visible-range window
 *  re-evaluating before the first rasterization call returns) so a fast re-render
 *  never fires a second native rasterize call for a page already in flight. */
const inFlight = new Map<string, Promise<string>>();

/**
 * Returns a stable uri for a page's rasterized bitmap, computing it only on first
 * request. The cache directory is regeneratable (Paths.cache, not permanent
 * library/ storage — see fileStorage.ts's pdfBitmapCacheUri), so a later call
 * after the OS reclaims it just re-rasterizes transparently.
 */
export async function getCachedPageBitmapUri(
  fileId: string,
  pageIndex: number,
  pdfUri: string,
  rasterizer: PdfPageRasterizer
): Promise<string> {
  const target = new File(pdfBitmapCacheUri(fileId, pageIndex));
  if (target.exists) {
    return target.uri;
  }

  const key = `${fileId}:${pageIndex}`;
  const existing = inFlight.get(key);
  if (existing) {
    return existing;
  }

  const promise = (async () => {
    try {
      const rasterized = await rasterizer.rasterizePage(pdfUri, pageIndex, { quality: RASTER_QUALITY });
      target.parentDirectory.create({ intermediates: true, idempotent: true });
      await new File(rasterized.uri).copy(target, { overwrite: true });
      return target.uri;
    } finally {
      inFlight.delete(key);
    }
  })();
  inFlight.set(key, promise);
  return promise;
}
