import { ConversionProviderUnavailableError } from '@/services/conversion/errors';
import type { ConversionProvider } from '@/services/conversion/types';

/**
 * The pluggable seam: DOC/DOCX/PPT/PPTX/ODT have no viable on-device conversion
 * path today. A real cloud provider can replace this file's registration in
 * `registry.ts` later with zero UI/store changes — every caller already treats
 * conversion as async, cancellable, and retryable.
 */
export const remoteUnavailableProvider: ConversionProvider = {
  supportedFormats: ['doc', 'docx', 'ppt', 'pptx', 'odt'],
  async convert(input) {
    throw new ConversionProviderUnavailableError(input.sourceFormat);
  },
};
