import { useEffect, useState } from 'react';
import { getCachedPageBitmapUri } from '@/services/pdfWorkspace/pageBitmapCache';
import type { PdfPageRasterizer } from '@/services/pdfWorkspace/pdfPageRasterizer';

interface UsePageBitmapResult {
  uri: string | null;
  isLoading: boolean;
}

/**
 * Fetches one page's rasterized bitmap uri, discarding the result if the page
 * scrolls out of the virtualized window (or the component otherwise unmounts)
 * before the native call resolves — the rasterizer has no cancellation token,
 * so staleness-discarding is the mitigation.
 */
export function usePageBitmap(
  fileId: string,
  pageIndex: number,
  pdfUri: string,
  rasterizer: PdfPageRasterizer
): UsePageBitmapResult {
  const [uri, setUri] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setUri(null);
    getCachedPageBitmapUri(fileId, pageIndex, pdfUri, rasterizer)
      .then((result) => {
        if (!cancelled) setUri(result);
      })
      .catch(() => {
        // A single page failing to rasterize shouldn't crash the viewer — its
        // slot just keeps showing the placeholder.
      });
    return () => {
      cancelled = true;
    };
  }, [fileId, pageIndex, pdfUri, rasterizer]);

  return { uri, isLoading: uri === null };
}
