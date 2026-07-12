export function getFolderRoute(folderId: string): string {
  return `/folder/${folderId}`;
}

export function getNoteEditorRoute(fileId: string): string {
  return `/note/${fileId}`;
}

export function getPdfWorkspaceRoute(fileId: string): string {
  return `/pdf/${fileId}`;
}

export const HOME_ROUTE = '/dashboard';
export const FAVORITES_ROUTE = '/favorites';
export const SETTINGS_ROUTE = '/settings';
