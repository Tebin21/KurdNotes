import type { ReactElement } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { PdfWorkspaceScreen } from '@/features/pdfWorkspace/screens/PdfWorkspaceScreen';

export default function PdfRoute(): ReactElement {
  const { fileId } = useLocalSearchParams<{ fileId: string }>();
  return <PdfWorkspaceScreen fileId={fileId} />;
}
