import { useRef } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import i18n from '@/services/i18n';
import { useUndoRedoController } from '@/features/pdfWorkspace/state/AnnotationDocumentProvider';
import { copyPickedImageIntoLibrary } from '@/services/pdfWorkspace/imageStorage';
import { generateId } from '@/utils/id';
import type { PageLayoutEntry } from '@/features/pdfWorkspace/utils/pageLayout';
import type { Frame, ImageAnnotation } from '@/types/annotation';

/** Newly placed images are capped to this box (native PDF points) and
 *  centered on the tapped point, preserving the source's aspect ratio —
 *  resizing afterward isn't implemented this pass, the same documented
 *  scope decision as stroke/shape resize (see PageStack.tsx). */
const MAX_PLACED_WIDTH = 260;
const MAX_PLACED_HEIGHT = 260;
const FALLBACK_ASPECT_RATIO = 1;

interface UseImagePlacementParams {
  fileId: string;
  layoutPages: PageLayoutEntry[];
  pageSizes: Array<{ width: number; height: number }> | null;
}

export interface ImagePlacement {
  onImageTap: (pageIndex: number, contentX: number, contentY: number) => void;
}

function fitWithinBox(width: number, height: number): { width: number; height: number } {
  const aspectRatio = width > 0 && height > 0 ? width / height : FALLBACK_ASPECT_RATIO;
  const scale = Math.min(MAX_PLACED_WIDTH / (width || MAX_PLACED_WIDTH), MAX_PLACED_HEIGHT / (height || MAX_PLACED_HEIGHT), 1);
  const fittedWidth = (width || MAX_PLACED_WIDTH) * scale;
  return { width: fittedWidth, height: fittedWidth / aspectRatio };
}

/**
 * Tap-to-place, mirroring useTextEditing's tap flow — but the "content" here
 * (a picked photo) comes from an async OS picker rather than typed text, so
 * there's no live editor overlay: the picker itself is the placement UI, and
 * the annotation object is only created once a real image is chosen.
 */
export function useImagePlacement({ fileId, layoutPages, pageSizes }: UseImagePlacementParams): ImagePlacement {
  const undoController = useUndoRedoController();
  const inFlightRef = useRef(false);

  const scaleFactorForPage = (pageIndex: number): number | null => {
    const page = layoutPages[pageIndex];
    const nativeWidth = pageSizes?.[pageIndex]?.width;
    if (!page || !nativeWidth) return null;
    return page.width / nativeWidth;
  };

  const onImageTap = (pageIndex: number, contentX: number, contentY: number) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;

    (async () => {
      try {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert(i18n.t('pdfWorkspace.imagePermissionDeniedTitle'), i18n.t('pdfWorkspace.imagePermissionDeniedBody'));
          return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });
        if (result.canceled || result.assets.length === 0) return;

        const asset = result.assets[0];
        const scaleFactor = scaleFactorForPage(pageIndex);
        if (!scaleFactor) return;

        const imageId = generateId();
        const persistedUri = await copyPickedImageIntoLibrary(fileId, asset.uri, imageId);

        const { width, height } = fitWithinBox(asset.width, asset.height);
        const nativeX = contentX / scaleFactor - width / 2;
        const nativeY = (contentY - (layoutPages[pageIndex]?.y ?? 0)) / scaleFactor - height / 2;
        const frame: Frame = { x: nativeX, y: nativeY, width, height, rotation: 0 };

        const now = Date.now();
        const image: ImageAnnotation = {
          kind: 'image',
          id: imageId,
          groupId: null,
          createdAt: now,
          updatedAt: now,
          frame,
          uri: persistedUri,
          cropRect: { x: 0, y: 0, width: 1, height: 1 },
          flipHorizontal: false,
          flipVertical: false,
          opacity: 1,
          borderWidth: 0,
          borderColor: '#1C1C1E',
          cornerRadius: 0,
          shadow: null,
        };
        undoController.getState().commitCommand({ type: 'addObject', pageIndex, object: image });
      } finally {
        inFlightRef.current = false;
      }
    })();
  };

  return { onImageTap };
}
