import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { IconButton } from '@/components/ui/IconButton';
import { SearchBar } from '@/features/dashboard/components/SearchBar';
import { spacing } from '@/theme/spacing';

interface DashboardTopBarProps {
  searchQuery: string;
  onSearchChange: (text: string) => void;
  onPressSettings: () => void;
  onPressCreateFolder: () => void;
  onPressCreateFile: () => void;
}

export function DashboardTopBar({
  searchQuery,
  onSearchChange,
  onPressSettings,
  onPressCreateFolder,
  onPressCreateFile,
}: DashboardTopBarProps): ReactElement {
  const { t } = useTranslation();

  return (
    <View style={styles.row}>
      <View style={styles.actions}>
        <IconButton
          name="settings"
          accessibilityLabel={t('dashboard.topBar.settings')}
          onPress={onPressSettings}
        />
        <IconButton
          name="folder-plus"
          accessibilityLabel={t('dashboard.topBar.createFolder')}
          onPress={onPressCreateFolder}
        />
        <IconButton
          name="file-plus"
          accessibilityLabel={t('dashboard.topBar.createFile')}
          onPress={onPressCreateFile}
        />
      </View>
      <SearchBar value={searchQuery} onChangeText={onSearchChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
