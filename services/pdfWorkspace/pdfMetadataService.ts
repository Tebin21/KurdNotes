import { File } from 'expo-file-system';
import { PDFDocument } from 'pdf-lib';
import type { PdfDocumentInfo } from './pdfPageRasterizer';

/**
 * Page-count + per-page point-dimensions, without rasterizing anything.
 * react-native-pdf-thumbnail has no page-count API, and calling its
 * generateAllPages() on a 1000-page PDF just to learn the count would
 * rasterize all 1000 pages eagerly — defeating lazy loading outright. This
 * is the reason pdf-lib is a dependency: it parses just the page tree.
 */
export async function getDocumentInfo(pdfUri: string): Promise<PdfDocumentInfo> {
  const file = new File(pdfUri);
  const bytes = await file.arrayBuffer();
  const document = await PDFDocument.load(bytes, { updateMetadata: false });
  const pageSizes = document.getPages().map((page) => {
    const { width, height } = page.getSize();
    return { width, height };
  });
  return { pageCount: pageSizes.length, pageSizes };
}
