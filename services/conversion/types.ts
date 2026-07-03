import type { SourceFormat } from '@/types/library';

export interface ConversionInput {
  jobId: string;
  fileId: string;
  sourceUri: string;
  sourceFormat: SourceFormat;
  displayName: string;
}

export interface ConversionResult {
  pdfUri: string;
  sizeBytes: number;
}

export interface ConversionProvider {
  readonly supportedFormats: readonly SourceFormat[];
  convert(
    input: ConversionInput,
    onProgress: (progress: number) => void,
    signal: AbortSignal
  ): Promise<ConversionResult>;
}
