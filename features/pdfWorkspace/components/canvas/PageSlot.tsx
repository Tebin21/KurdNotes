import { useEffect } from 'react';
import type { ReactElement } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, type SharedValue } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { usePageBitmap } from '@/features/pdfWorkspace/hooks/usePageBitmap';
import { AnnotationCanvas } from '@/features/pdfWorkspace/components/canvas/AnnotationCanvas';
import { LiveStrokeLayer } from '@/features/pdfWorkspace/components/canvas/LiveStrokeLayer';
import { TextObjectsLayer } from '@/features/pdfWorkspace/components/canvas/TextObjectsLayer';
import { useAnnotationDocumentStoreApi } from '@/features/pdfWorkspace/state/AnnotationDocumentProvider';
import type { PageLayoutEntry } from '@/features/pdfWorkspace/utils/pageLayout';
import type { PdfPageRasterizer } from '@/services/pdfWorkspace/pdfPageRasterizer';
import type { StrokePoint } from '@/types/annotation';
import { radius } from '@/theme/radius';
import { shadows } from '@/theme/shadows';

interface LiveStrokeStyle {
  color: string;
  width: number;
  opacity: number;
  blendMode: 'srcOver' | 'multiply' | 'clear';
}

interface PageSlotProps {
  fileId: string;
  pdfUri: string;
  layout: PageLayoutEntry;
  nativeWidth: number;
  rasterizer: PdfPageRasterizer;
  liveStrokePageIndex: SharedValue<number | null>;
  liveStrokePoints: SharedValue<StrokePoint[]>;
  liveStrokeStyle: LiveStrokeStyle;
  editingTextObjectId: string | null;
}

/**
 * One page: bitmap image, then AnnotationCanvas (committed objects),
 * LiveStrokeLayer (in-progress stroke), in that order — an ordered layer
 * list, each layer self-contained, so a future MagnifierOverlay/
 * RulerGuideLayer/SelectionOverlay is appended here without touching how the
 * existing layers work.
 */
export function PageSlot({
  fileId,
  pdfUri,
  layout,
  nativeWidth,
  rasterizer,
  liveStrokePageIndex,
  liveStrokePoints,
  liveStrokeStyle,
  editingTextObjectId,
}: PageSlotProps): ReactElement {
  const { t } = useTranslation();
  const { uri } = usePageBitmap(fileId, layout.pageIndex, pdfUri, rasterizer);
  const documentStore = useAnnotationDocumentStoreApi();

  useEffect(() => {
    documentStore.getState().loadPageIfNeeded(layout.pageIndex);
  }, [documentStore, layout.pageIndex]);

  const scaleFactor = nativeWidth > 0 ? layout.width / nativeWidth : 1;

  return (
    <View
      style={[
        styles.frame,
        {
          top: layout.y,
          width: layout.width,
          height: layout.height,
        },
      ]}
    >
      <View style={[styles.placeholder, { borderRadius: radius.sm }]} />
      {uri ? (
        <Animated.View
          entering={FadeIn.duration(180)}
          style={[styles.imageWrap, { borderRadius: radius.sm }]}
          accessible
          accessibilityRole="image"
          accessibilityLabel={t('pdfWorkspace.pageLabel', { number: layout.pageIndex + 1 })}
        >
          <Image source={{ uri }} style={styles.image} resizeMode="contain" />
        </Animated.View>
      ) : null}
      <AnnotationCanvas pageIndex={layout.pageIndex} scaleFactor={scaleFactor} />
      <TextObjectsLayer
        pageIndex={layout.pageIndex}
        scaleFactor={scaleFactor}
        editingObjectId={editingTextObjectId}
      />
      <LiveStrokeLayer
        pageIndex={layout.pageIndex}
        liveStrokePageIndex={liveStrokePageIndex}
        liveStrokePoints={liveStrokePoints}
        color={liveStrokeStyle.color}
        width={liveStrokeStyle.width * scaleFactor}
        opacity={liveStrokeStyle.opacity}
        blendMode={liveStrokeStyle.blendMode}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    position: 'absolute',
    left: 0,
    ...shadows.soft,
  },
  placeholder: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#F4F4F5',
  },
  imageWrap: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
