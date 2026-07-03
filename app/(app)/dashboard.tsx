import type { ReactElement } from 'react';
import { FolderBrowserScreen } from '@/features/dashboard/screens/FolderBrowserScreen';

export default function DashboardRoute(): ReactElement {
  return <FolderBrowserScreen folderId={null} />;
}
