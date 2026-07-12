import { useCallback, useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { PageStack } from '@/features/pdfWorkspace/components/canvas/PageStack';
import { WorkspaceChrome } from '@/features/pdfWorkspace/components/toolbar/WorkspaceChrome';
import { AnnotationToolbar } from '@/features/pdfWorkspace/components/toolbar/AnnotationToolbar';
import { UndoRedoControl } from '@/features/pdfWorkspace/components/toolbar/UndoRedoControl';
import { AnnotationDocumentProvider } from '@/features/pdfWorkspace/state/AnnotationDocumentProvider';
import type { WorkspaceMode } from '@/features/pdfWorkspace/state/workspaceMode';
import { pdfThumbnailRasterizer } from '@/services/pdfWorkspace/pdfThumbnailRasterizer';
import { useTheme } from '@/providers/ThemeProvider';
import { useLibraryStore } from '@/store/libraryStore';
import { useAnnotationStore } from '@/store/annotationStore';

interface PdfWorkspaceScreenProps {
  fileId: string;
}

export function PdfWorkspaceScreen({ fileId }: PdfWorkspaceScreenProps): ReactElement {
  const { t } = useTranslation();
  const router = useRouter();
  const { colors } = useTheme();

  const file = useLibraryStore((state) => state.files[fileId]);
  const [pageSizes, setPageSizes] = useState<Array<{ width: number; height: number }> | null>(
    () => useAnnotationStore.getState().getManifest(fileId)?.pageSizes ?? null
  );
  const [loadError, setLoadError] = useState(false);
  const [mode, setMode] = useState<WorkspaceMode>('read');
  const activeTool = useAnnotationStore((state) => state.toolPreferences.activeTool);
  const setActiveTool = useAnnotationStore((state) => state.setActiveTool);

  useEffect(() => {
    useLibraryStore.getState().markFileOpened(fileId);
  }, [fileId]);

  useEffect(() => {
    if (!file?.pdfUri || pageSizes) return;
    let cancelled = false;
    pdfThumbnailRasterizer
      .getDocumentInfo(file.pdfUri)
      .then((info) => {
        if (cancelled) return;
        useAnnotationStore.getState().ensureManifest(fileId);
        useAnnotationStore.getState().updateManifest(fileId, {
          pdfPageCount: info.pageCount,
          pageSizes: info.pageSizes,
        });
        setPageSizes(info.pageSizes);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [file?.pdfUri, fileId, pageSizes]);

  const toggleMode = useCallback(() => {
    setMode((current) => (current === 'read' ? 'edit' : 'read'));
  }, []);

  if (!file || !file.pdfUri) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.centered}>
          <Text style={{ color: colors.textSecondary }}>{t('pdfWorkspace.notFound')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <AnnotationDocumentProvider fileId={fileId}>
        <WorkspaceChrome
          title={file.name}
          mode={mode}
          pageCount={pageSizes?.length ?? null}
          onBack={() => router.back()}
          onToggleMode={toggleMode}
        />

        <View style={styles.canvasArea}>
          {loadError ? (
            <View style={styles.centered}>
              <Text style={{ color: colors.textSecondary }}>{t('pdfWorkspace.loadError')}</Text>
            </View>
          ) : pageSizes ? (
            <PageStack
              fileId={fileId}
              pdfUri={file.pdfUri}
              pageSizes={pageSizes}
              rasterizer={pdfThumbnailRasterizer}
            />
          ) : (
            <View style={styles.centered}>
              <ActivityIndicator color={colors.primary} />
            </View>
          )}

          {mode === 'edit' ? (
            <>
              <AnnotationToolbar activeTool={activeTool} onSelectTool={setActiveTool} />
              <UndoRedoControl />
            </>
          ) : null}
        </View>
      </AnnotationDocumentProvider>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  canvasArea: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
