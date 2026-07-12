import { useState } from 'react';
import { useAnimatedReaction, runOnJS, type SharedValue } from 'react-native-reanimated';
import type { PageLayoutEntry } from '@/features/pdfWorkspace/utils/pageLayout';

const OVERSCAN_PAGES = 2;

export interface VisiblePageRange {
  firstIndex: number;
  lastIndex: number;
}

/** First index where page.y + page.height >= contentTop (pages sorted by y ascending). */
function findFirstVisibleIndex(pages: PageLayoutEntry[], contentTop: number): number {
  'worklet';
  let lo = 0;
  let hi = pages.length - 1;
  let result = pages.length;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (pages[mid].y + pages[mid].height >= contentTop) {
      result = mid;
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }
  return result;
}

/** Last index where page.y <= contentBottom. */
function findLastVisibleIndex(pages: PageLayoutEntry[], contentBottom: number): number {
  'worklet';
  let lo = 0;
  let hi = pages.length - 1;
  let result = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (pages[mid].y <= contentBottom) {
      result = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return result;
}

/**
 * Derives which page indices intersect the viewport (± overscan) from the live
 * transform via binary search — O(log n) per frame during an active gesture, so
 * this stays cheap even at 1000+ pages. Committed to plain useState (not a
 * shared value) since mounting/unmounting PageSlots is inherently a React/JS-
 * thread concern, not a UI-thread one.
 */
export function useVisiblePageRange(
  pages: PageLayoutEntry[],
  translateY: SharedValue<number>,
  scale: SharedValue<number>,
  viewportHeight: SharedValue<number>
): VisiblePageRange {
  const [range, setRange] = useState<VisiblePageRange>({ firstIndex: 0, lastIndex: -1 });

  useAnimatedReaction(
    () => ({ ty: translateY.value, s: scale.value, vh: viewportHeight.value }),
    (current) => {
      if (pages.length === 0 || current.s === 0) {
        runOnJS(setRange)({ firstIndex: 0, lastIndex: -1 });
        return;
      }
      // screenY = ty + contentY * s  =>  contentY = (screenY - ty) / s
      const contentTop = -current.ty / current.s;
      const contentBottom = (current.vh - current.ty) / current.s;

      const first = findFirstVisibleIndex(pages, contentTop);
      const last = findLastVisibleIndex(pages, contentBottom);

      if (first > last || first >= pages.length || last < 0) {
        runOnJS(setRange)({ firstIndex: 0, lastIndex: -1 });
        return;
      }

      runOnJS(setRange)({
        firstIndex: Math.max(0, first - OVERSCAN_PAGES),
        lastIndex: Math.min(pages.length - 1, last + OVERSCAN_PAGES),
      });
    },
    [pages]
  );

  return range;
}
