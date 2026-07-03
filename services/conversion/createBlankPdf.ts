import * as Print from 'expo-print';
import { finalizePdf } from '@/services/library/fileStorage';

const BLANK_PAGE_HTML = '<!doctype html><html><body></body></html>';

/** "Create File" flow — renders a real, empty, single-page PDF via expo-print. */
export async function createBlankPdf(fileId: string): Promise<{ uri: string; sizeBytes: number }> {
  const { uri } = await Print.printToFileAsync({ html: BLANK_PAGE_HTML });
  return finalizePdf(fileId, uri);
}
