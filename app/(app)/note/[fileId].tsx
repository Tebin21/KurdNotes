import type { ReactElement } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { NoteEditorScreen } from '@/features/notes/screens/NoteEditorScreen';

export default function NoteRoute(): ReactElement {
  const { fileId } = useLocalSearchParams<{ fileId: string }>();
  return <NoteEditorScreen fileId={fileId} />;
}
