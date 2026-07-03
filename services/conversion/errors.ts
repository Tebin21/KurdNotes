import type { SourceFormat } from '@/types/library';

/** Thrown by a provider that has no real conversion implementation configured yet (the pluggable seam). */
export class ConversionProviderUnavailableError extends Error {
  constructor(public readonly sourceFormat: SourceFormat) {
    super(`No conversion provider is configured for .${sourceFormat} files yet.`);
    this.name = 'ConversionProviderUnavailableError';
  }
}

export class ConversionCancelledError extends Error {
  constructor() {
    super('Conversion was cancelled.');
    this.name = 'ConversionCancelledError';
  }
}
