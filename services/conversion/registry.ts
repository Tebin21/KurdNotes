import type { SourceFormat } from '@/types/library';
import type { ConversionProvider } from '@/services/conversion/types';
import { passthroughProvider } from '@/services/conversion/providers/passthroughProvider';
import { textProvider } from '@/services/conversion/providers/textProvider';
import { remoteUnavailableProvider } from '@/services/conversion/providers/remoteUnavailableProvider';

const registry: Record<SourceFormat, ConversionProvider> = {
  pdf: passthroughProvider,
  txt: textProvider,
  rtf: textProvider,
  doc: remoteUnavailableProvider,
  docx: remoteUnavailableProvider,
  ppt: remoteUnavailableProvider,
  pptx: remoteUnavailableProvider,
  odt: remoteUnavailableProvider,
  // Blank files are created directly with conversionStatus: 'succeeded' and never enter this pipeline — never actually invoked.
  note: remoteUnavailableProvider,
};

export function getProviderForFormat(format: SourceFormat): ConversionProvider {
  return registry[format];
}
