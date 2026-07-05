import type { ReactElement } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { PressableScale } from '@/components/ui/PressableScale';
import { FolderCard } from '@/features/dashboard/components/FolderCard';
import { PdfListRow } from '@/features/dashboard/components/PdfListRow';
import { radius } from '@/theme/radius';
import { shadows } from '@/theme/shadows';
import { typography } from '@/theme/typography';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useTheme } from '@/providers/ThemeProvider';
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
  const { colors, fontFamilyForToken } = useTheme();
  const tokens = useResponsiveTokens();
  const router = useRouter();

  const cardWidth = Math.round(160 * tokens.scale);
  const listItemWidth = Math.round(220 * tokens.scale);

  if (folders.length === 0 && files.length === 0) {
    return null;
  }

  return (
    <View style={[styles.section, { marginTop: tokens.spacing('xxl') }]}>
      <View style={[styles.header, { marginBottom: tokens.spacing('md') }]}>
        <Text
          style={[styles.title, { color: colors.textPrimary, fontFamily: fontFamilyForToken('heading2') }]}
        >
          {t('dashboard.favorites.title')}
        </Text>
        <PressableScale onPress={() => router.push('/favorites')} hitSlop={12}>
          <Text
            style={[styles.seeAll, { color: colors.primary, fontFamily: fontFamilyForToken('bodySmall') }]}
          >
            {t('dashboard.favorites.seeAll')}
          </Text>
        </PressableScale>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.row, { gap: tokens.spacing('sm') }]}
      >
        {folders.map((folder) => (
          <View key={folder.id} style={{ width: cardWidth }}>
            <FolderCard
              folder={folder}
              fileCount={fileCountByFolderId[folder.id] ?? 0}
              onPress={() => onOpenFolder(folder.id)}
              onPressMenu={() => onPressFolderMenu(folder)}
            />
          </View>
        ))}
        {files.map((file) => (
          <View
            key={file.id}
            style={[styles.listItem, { width: listItemWidth, backgroundColor: colors.background }, shadows.soft]}
          >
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
  section: {},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    ...typography.heading2,
  },
  seeAll: {
    ...typography.bodySmall,
  },
  row: {},
  listItem: {
    borderRadius: radius.xxl,
  },
});
