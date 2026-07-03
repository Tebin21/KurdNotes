import type { ReactElement } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { FolderBrowserScreen } from '@/features/dashboard/screens/FolderBrowserScreen';

export default function FolderRoute(): ReactElement {
  const { folderId } = useLocalSearchParams<{ folderId: string }>();
  return <FolderBrowserScreen folderId={folderId} />;
}
