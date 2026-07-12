import PdfThumbnail from 'react-native-pdf-thumbnail';
import type { PdfDocumentInfo, PdfPageRasterizer, RasterizedPage } from './pdfPageRasterizer';
import { getDocumentInfo } from './pdfMetadataService';

/** Sanity ceiling backing rasterizeAllPages' "small documents only" contract. */
const MAX_EAGER_PAGE_COUNT = 20;

/**
 * Wraps react-native-pdf-thumbnail (PDFKit on iOS, PdfRenderer/PDFium on Android).
 * Known limitation, verified from both platforms' native source: a page renders at
 * exactly its point-size in pixels — no device-scale multiplier — and `quality`
 * only controls JPEG compression, never pixel dimensions. Bitmaps can look soft
 * near ordinary 100% zoom on high-density screens; the Skia annotation layer
 * stays crisp regardless since it's vector. This is the file to replace with a
 * resolution-controlled native module later — everything else in the app talks
 * to the PdfPageRasterizer interface, not this implementation directly.
 */
class PdfThumbnailRasterizer implements PdfPageRasterizer {
  getDocumentInfo(pdfUri: string): Promise<PdfDocumentInfo> {
    return getDocumentInfo(pdfUri);
  }

  async rasterizePage(
    pdfUri: string,
    pageIndex: number,
    options: { quality: number }
  ): Promise<RasterizedPage> {
    return PdfThumbnail.generate(pdfUri, pageIndex, options.quality);
  }

  async rasterizeAllPages(
    pdfUri: string,
    options: { quality: number }
  ): Promise<RasterizedPage[]> {
    const info = await this.getDocumentInfo(pdfUri);
    if (info.pageCount > MAX_EAGER_PAGE_COUNT) {
      throw new Error(
        `rasterizeAllPages is a small-document fast path (<= ${MAX_EAGER_PAGE_COUNT} pages); ` +
          `got ${info.pageCount} pages. Use rasterizePage per-page (via pageBitmapCache) instead.`
      );
    }
    return PdfThumbnail.generateAllPages(pdfUri, options.quality);
  }
}

export const pdfThumbnailRasterizer: PdfPageRasterizer = new PdfThumbnailRasterizer();
