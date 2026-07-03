import PdfThumbnail from 'react-native-pdf-thumbnail';
import { finalizeThumbnail } from '@/services/library/fileStorage';
import { useLibraryStore } from '@/store/libraryStore';

const THUMBNAIL_QUALITY = 80;
const FIRST_PAGE = 0;

/**
 * Generates a real first-page thumbnail and persists it. Throws on failure —
 * callers (the conversion queue) treat that as non-fatal and leave the file's
 * `thumbnailUri` null, falling back to a generic PDF glyph in the UI.
 */
export async function generateThumbnail(fileId: string, pdfUri: string): Promise<void> {
  const { uri } = await PdfThumbnail.generate(pdfUri, FIRST_PAGE, THUMBNAIL_QUALITY);
  const permanentUri = finalizeThumbnail(fileId, uri);
  useLibraryStore.getState().setFileThumbnail(fileId, permanentUri);
}
