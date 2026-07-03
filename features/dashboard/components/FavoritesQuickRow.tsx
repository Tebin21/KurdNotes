import type { ReactElement } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { FolderCard } from '@/features/dashboard/components/FolderCard';
import { PdfListRow } from '@/features/dashboard/components/PdfListRow';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import type { FolderEntity, FileEntity } from '@/types/library';

interface FavoritesQuickRowProps {
  folders: FolderEntity[];
  files: FileEntity[];
  fileCountByFolderId: Record<string, number>;
  onOpenFolder: (folderId: string) => void;
  onOpenFile: (file: FileEntity) => void;
  onPressFolderMenu: (folder: FolderEntity) => void;
  onPressFileMenu: (file: FileEntity) => void;
}

const CARD_WIDTH = 160;

export function FavoritesQuickRow({
  folders,
  files,
  fileCountByFolderId,
  onOpenFolder,
  onOpenFile,
  onPressFolderMenu,
  onPressFileMenu,
}: FavoritesQuickRowProps): ReactElement | null {
  const { t } = useTranslation();
  const router = useRouter();

  if (folders.length === 0 && files.length === 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('dashboard.favorites.title')}</Text>
        <Pressable onPress={() => router.push('/favorites')}>
          <Text style={styles.seeAll}>{t('dashboard.favorites.seeAll')}</Text>
        </Pressable>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {folders.map((folder) => (
          <View key={folder.id} style={{ width: CARD_WIDTH }}>
            <FolderCard
              folder={folder}
              fileCount={fileCountByFolderId[folder.id] ?? 0}
              onPress={() => onOpenFolder(folder.id)}
              onPressMenu={() => onPressFolderMenu(folder)}
            />
          </View>
        ))}
        {files.map((file) => (
          <View key={file.id} style={styles.listItem}>
            <PdfListRow
              file={file}
              onPress={() => onOpenFile(file)}
              onPressMenu={() => onPressFileMenu(file)}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.heading2,
    color: colors.textPrimary,
  },
  seeAll: {
    ...typography.bodySmall,
    color: colors.primary,
  },
  row: {
    gap: spacing.sm,
  },
  listItem: {
    width: 220,
    backgroundColor: colors.surface,
    borderRadius: 16,
  },
});
