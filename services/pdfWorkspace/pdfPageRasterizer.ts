export interface RasterizedPage {
  uri: string;
  width: number;
  height: number;
}

export interface PdfDocumentInfo {
  pageCount: number;
  pageSizes: Array<{ width: number; height: number }>;
}

/**
 * Swappable rasterization boundary. Today's implementation (pdfThumbnailRasterizer.ts,
 * wrapping the already-installed react-native-pdf-thumbnail) has a known limitation:
 * it renders a page at exactly its point-size in pixels, with no device-scale
 * multiplier, so bitmaps can look soft near ordinary 100% zoom on high-density
 * screens. Nothing above this interface (the virtualized page list, the gesture
 * system, the Skia annotation layer) knows or cares — they only ever consume
 * `RasterizedPage`/`PdfDocumentInfo`. Upgrading to a resolution-controlled native
 * renderer later means writing one new file that implements this interface.
 */
export interface PdfPageRasterizer {
  getDocumentInfo(pdfUri: string): Promise<PdfDocumentInfo>;
  rasterizePage(
    pdfUri: string,
    pageIndex: number,
    options: { quality: number }
  ): Promise<RasterizedPage>;
  /** Opportunistic fast path for small documents only — never call for 1000-page docs. */
  rasterizeAllPages(pdfUri: string, options: { quality: number }): Promise<RasterizedPage[]>;
  // Reserved, not called by anything this pass: a future OCR/AI/translation feature
  // or a text-aware native module would add
  //   extractPageText?(pdfUri: string, pageIndex: number): Promise<string>;
  // to this same interface. The canvas/gesture/annotation layers only ever consume
  // bitmaps + vector objects, so they need zero changes when that lands.
}
