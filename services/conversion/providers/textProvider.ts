import * as Print from 'expo-print';
import { File } from 'expo-file-system';
import { finalizePdf } from '@/services/library/fileStorage';
import { ConversionCancelledError } from '@/services/conversion/errors';
import type { ConversionProvider } from '@/services/conversion/types';

/**
 * Best-effort RTF control-word stripping — not a full RTF parser. Good enough
 * to recover readable plain text from the simple RTF documents this app can
 * realistically receive; complex RTF (tables, embedded objects) will look rough.
 */
function stripRtf(content: string): string {
  return content
    .replace(/\\par[d]?\b/g, '\n')
    .replace(/\\[a-zA-Z]+-?\d* ?/g, '')
    .replace(/[{}]/g, '')
    .replace(/\\'[0-9a-fA-F]{2}/g, '')
    .trim();
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildHtml(title: string, body: string): string {
  const paragraphs = escapeHtml(body)
    .split(/\r?\n/)
    .map((line) => `<p>${line.length > 0 ? line : '&nbsp;'}</p>`)
    .join('\n');
  return `<!doctype html><html><head><meta charset="utf-8" /><style>
    body { font-family: -apple-system, Roboto, sans-serif; font-size: 14px; line-height: 1.6; padding: 32px; color: #1A1A1A; }
    h1 { font-size: 18px; margin-bottom: 16px; }
    p { margin: 0 0 8px; white-space: pre-wrap; }
  </style></head><body><h1>${escapeHtml(title)}</h1>${paragraphs}</body></html>`;
}

/** Real, local, no-network conversion: renders TXT/RTF content as HTML and prints it to a PDF file. */
export const textProvider: ConversionProvider = {
  supportedFormats: ['txt', 'rtf'],
  async convert(input, onProgress, signal) {
    if (signal.aborted) throw new ConversionCancelledError();
    const raw = await new File(input.sourceUri).text();
    const body = input.sourceFormat === 'rtf' ? stripRtf(raw) : raw;
    onProgress(0.3);

    if (signal.aborted) throw new ConversionCancelledError();
    const { uri } = await Print.printToFileAsync({ html: buildHtml(input.displayName, body) });
    onProgress(0.7);

    if (signal.aborted) throw new ConversionCancelledError();
    const finalized = finalizePdf(input.fileId, uri);
    onProgress(1);
    return { pdfUri: finalized.uri, sizeBytes: finalized.sizeBytes };
  },
};
