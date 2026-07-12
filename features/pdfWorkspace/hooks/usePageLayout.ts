import { useMemo } from 'react';
import { computePageLayout, type PageLayout } from '@/features/pdfWorkspace/utils/pageLayout';

export function usePageLayout(
  pageSizes: Array<{ width: number; height: number }> | null,
  contentWidth: number
): PageLayout {
  return useMemo(() => {
    if (!pageSizes || pageSizes.length === 0 || contentWidth <= 0) {
      return { pages: [], totalHeight: 0, contentWidth };
    }
    return computePageLayout(pageSizes, contentWidth);
  }, [pageSizes, contentWidth]);
}
