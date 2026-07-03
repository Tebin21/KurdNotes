import type { SourceFormat } from '@/types/library';

const EXTENSION_TO_FORMAT: Record<string, SourceFormat> = {
  pdf: 'pdf',
  doc: 'doc',
  docx: 'docx',
  ppt: 'ppt',
  pptx: 'pptx',
  txt: 'txt',
  rtf: 'rtf',
  odt: 'odt',
};

export const SUPPORTED_EXTENSIONS = Object.keys(EXTENSION_TO_FORMAT);

/** Used to filter the native document picker down to formats this app can import. */
export const SUPPORTED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'application/rtf',
  'text/rtf',
  'application/vnd.oasis.opendocument.text',
];

export class UnsupportedFormatError extends Error {
  constructor(public readonly filename: string) {
    super(`Unsupported file format: ${filename}`);
    this.name = 'UnsupportedFormatError';
  }
}

/** Derives display name (without extension) and source format from a picked filename. */
export function parseFilename(filename: string): {
  displayName: string;
  sourceFormat: SourceFormat;
} {
  const lastDot = filename.lastIndexOf('.');
  if (lastDot <= 0) {
    throw new UnsupportedFormatError(filename);
  }

  const extension = filename.slice(lastDot + 1).toLowerCase();
  const sourceFormat = EXTENSION_TO_FORMAT[extension];
  if (!sourceFormat) {
    throw new UnsupportedFormatError(filename);
  }

  return { displayName: filename.slice(0, lastDot), sourceFormat };
}
