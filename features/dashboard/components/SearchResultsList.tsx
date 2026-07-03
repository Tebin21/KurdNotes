import type { ReactElement } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import type {
  SearchResultFile,
  SearchResultFolder,
} from '@/features/dashboard/hooks/useLibrarySearch';

interface SearchResultsListProps {
  query: string;
  folders: SearchResultFolder[];
  files: SearchResultFile[];
  onOpenFolder: (folderId: string) => void;
  onOpenFile: (file: SearchResultFile['file']) => void;
}

export function SearchResultsList({
  query,
  folders,
  files,
  onOpenFolder,
  onOpenFile,
}: SearchResultsListProps): ReactElement {
  const { t } = useTranslation();

  if (folders.length === 0 && files.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyLabel}>{t('dashboard.search.noResults', { query })}</Text>
      </View>
    );
  }

  return (
    <View style={styles.list}>
      {folders.map(({ folder, pathLabel }) => (
        <Pressable key={folder.id} onPress={() => onOpenFolder(folder.id)} style={styles.row}>
          <View style={styles.iconWrap}>
            <Icon name="folder" size={20} color={colors.primary} />
          </View>
          <View style={styles.textBlock}>
            <Text style={styles.name} numberOfLines={1}>
              {folder.name}
            </Text>
            {pathLabel ? (
              <Text style={styles.path} numberOfLines={1}>
                {t('dashboard.search.resultsIn', { path: pathLabel })}
              </Text>
            ) : null}
          </View>
        </Pressable>
      ))}
      {files.map(({ file, pathLabel }) => (
        <Pressable key={file.id} onPress={() => onOpenFile(file)} style={styles.row}>
          <View style={styles.iconWrap}>
            <Icon name="pdf-file" size={20} color={colors.danger} />
          </View>
          <View style={styles.textBlock}>
            <Text style={styles.name} numberOfLines={1}>
              {file.name}
            </Text>
            {pathLabel ? (
              <Text style={styles.path} numberOfLines={1}>
                {t('dashboard.search.resultsIn', { path: pathLabel })}
              </Text>
            ) : null}
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    marginTop: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    flex: 1,
  },
  name: {
    ...typography.body,
    color: colors.textPrimary,
  },
  path: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  empty: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
  },
  emptyLabel: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
