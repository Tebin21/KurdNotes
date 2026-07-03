import * as Sharing from 'expo-sharing';
import { File } from 'expo-file-system';
import JSZip from 'jszip';
import { newExportZipTarget } from '@/services/library/fileStorage';
import { selectDescendantFolderIds, type LibraryRecords } from '@/store/librarySelectors';
import { useLibraryStore } from '@/store/libraryStore';
import type { FileEntity, FolderEntity } from '@/types/library';

export async function shareFile(file: FileEntity): Promise<void> {
  if (!file.pdfUri) return;
  const available = await Sharing.isAvailableAsync();
  if (!available) return;
  await Sharing.shareAsync(file.pdfUri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
}

/** Path of `targetParentId` relative to `rootFolder`, used to preserve nested structure inside the zip. */
function buildRelativePath(
  state: LibraryRecords,
  rootFolder: FolderEntity,
  targetParentId: string
): string {
  if (targetParentId === rootFolder.id) return '';
  const segments: string[] = [];
  let current = state.folders[targetParentId];
  while (current && current.id !== rootFolder.id) {
    segments.unshift(current.name);
    current = current.parentId ? state.folders[current.parentId] : (undefined as never);
  }
  return segments.join('/');
}

/** Compresses a folder (recursively, PDFs only — originals are never stored) into a ZIP and shares it. */
export async function shareFolder(folder: FolderEntity): Promise<void> {
  const state = useLibraryStore.getState();
  const folderIds = new Set([folder.id, ...selectDescendantFolderIds(state, folder.id)]);
  const files = Object.values(state.files).filter(
    (file): file is FileEntity & { pdfUri: string; parentId: string } =>
      file.parentId !== null && folderIds.has(file.parentId) && Boolean(file.pdfUri)
  );

  const zip = new JSZip();
  for (const file of files) {
    const base64 = await new File(file.pdfUri).base64();
    const relativeDir = buildRelativePath(state, folder, file.parentId);
    const zipPath = relativeDir ? `${relativeDir}/${file.name}.pdf` : `${file.name}.pdf`;
    zip.file(zipPath, base64, { base64: true });
  }

  const base64Zip = await zip.generateAsync({ type: 'base64' });
  const target = newExportZipTarget(folder.name);
  target.create();
  target.write(base64Zip, { encoding: 'base64' });

  const available = await Sharing.isAvailableAsync();
  if (!available) return;
  await Sharing.shareAsync(target.uri, { mimeType: 'application/zip' });
}
