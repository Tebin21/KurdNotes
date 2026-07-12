export interface PageLayoutEntry {
  pageIndex: number;
  /** Top offset in content space (unscaled — the live zoom transform scales this). */
  y: number;
  width: number;
  height: number;
}

export interface PageLayout {
  pages: PageLayoutEntry[];
  totalHeight: number;
  contentWidth: number;
}

const PAGE_GAP = 12;

/**
 * Pure layout math, independent of gestures/React — pages stacked vertically,
 * each scaled to fill contentWidth while preserving its own aspect ratio (PDFs
 * can mix page sizes/orientations within one document).
 */
export function computePageLayout(
  pageSizes: Array<{ width: number; height: number }>,
  contentWidth: number
): PageLayout {
  let y = 0;
  const pages: PageLayoutEntry[] = pageSizes.map((size, pageIndex) => {
    const scale = size.width > 0 ? contentWidth / size.width : 1;
    const height = size.height * scale;
    const entry: PageLayoutEntry = { pageIndex, y, width: contentWidth, height };
    y += height + PAGE_GAP;
    return entry;
  });
  return { pages, totalHeight: Math.max(0, y - PAGE_GAP), contentWidth };
}
