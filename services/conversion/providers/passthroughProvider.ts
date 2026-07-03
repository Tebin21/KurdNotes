import { finalizePdf } from '@/services/library/fileStorage';
import { ConversionCancelledError } from '@/services/conversion/errors';
import type { ConversionProvider } from '@/services/conversion/types';

/** Real PDFs need no conversion — just moved into permanent storage. */
export const passthroughProvider: ConversionProvider = {
  supportedFormats: ['pdf'],
  async convert(input, onProgress, signal) {
    if (signal.aborted) throw new ConversionCancelledError();
    onProgress(0.5);
    const { uri, sizeBytes } = finalizePdf(input.fileId, input.sourceUri);
    onProgress(1);
    return { pdfUri: uri, sizeBytes };
  },
};
