import type { PageLayoutEntry } from '@/features/pdfWorkspace/utils/pageLayout';

/**
 * Binary search for the page containing a content-space Y coordinate (pages
 * sorted by y ascending, no gaps assumed — falls in the nearest page's span
 * or the gap immediately after it). Returns null if contentY is above the
 * first page or below the last. Worklet-safe (no closures over non-worklet
 * functions) so it can be called directly from gesture callbacks.
 */
export function findPageAtContentY(pages: PageLayoutEntry[], contentY: number): PageLayoutEntry | null {
  'worklet';
  if (pages.length === 0) return null;
  let lo = 0;
  let hi = pages.length - 1;
  let result = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (pages[mid].y <= contentY) {
      result = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  if (result === -1) return null;
  const page = pages[result];
  if (contentY > page.y + page.height) return null;
  return page;
}

/** Screen space -> content space, using the same live pan/zoom transform the
 *  page stack itself is rendered with. */
export function screenToContent(
  screenX: number,
  screenY: number,
  translateX: number,
  translateY: number,
  scale: number
): { x: number; y: number } {
  'worklet';
  return { x: (screenX - translateX) / scale, y: (screenY - translateY) / scale };
}

/**
 * Content-space point -> that page's own native PDF point-space (the
 * coordinate system StrokePoint/Frame are stored in — see types/annotation.ts).
 * Layout-space and native-space share an origin (page's top-left) and differ
 * only by a uniform scale factor, since computePageLayout scales each page's
 * native size to fill contentWidth while preserving aspect ratio.
 */
export function contentToPageNative(
  contentX: number,
  contentY: number,
  page: PageLayoutEntry,
  nativeWidth: number
): { x: number; y: number } {
  'worklet';
  const scaleFactor = page.width / nativeWidth;
  // Pages are always left-aligned at content-x 0 (computePageLayout stacks them
  // in a single column), so only the y offset needs subtracting.
  return { x: contentX / scaleFactor, y: (contentY - page.y) / scaleFactor };
}

export interface PageFrameGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Inverse of contentToPageNative — used by renderers to map stored native-space
 *  geometry back to the page's current layout-space frame for drawing. */
export function pageNativeToLayoutScale(page: PageLayoutEntry, nativeWidth: number): number {
  return page.width / nativeWidth;
}
