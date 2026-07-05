import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { PressableScale } from '@/components/ui/PressableScale';
import { Icon, type IconName } from '@/components/ui/Icon';
import { SearchBar } from '@/features/dashboard/components/SearchBar';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useTheme } from '@/providers/ThemeProvider';
import { shadows } from '@/theme/shadows';

interface DashboardTopBarProps {
  searchQuery: string;
  onSearchChange: (text: string) => void;
  onPressSettings: () => void;
  onPressCreateFolder: () => void;
  onPressCreateFile: () => void;
  onPressFavorites: () => void;
}

interface TopBarIconButtonProps {
  icon: IconName;
  iconColor: string;
  size: number;
  accessibilityLabel: string;
  onPress: () => void;
  isDark: boolean;
}

/** Fixed per-action accent, independent of theme/text color — mirrors the iOS Settings-app convention of a distinct hue per glyph so the four actions stay instantly distinguishable inside identical white circles. */
const ACCENT = {
  settings: '#8E6FEB',
  folder: '#FF9F0A',
  file: '#0A84FF',
  heart: '#FF375F',
} as const;

/** Soft floating circle per the "premium" toolbar spec: white card, hairline border, gentle shadow. Kept local to this bar rather than folded into the shared `IconButton` so no other screen's buttons are affected. */
function TopBarIconButton({
  icon,
  iconColor,
  size,
  accessibilityLabel,
  onPress,
  isDark,
}: TopBarIconButtonProps): ReactElement {
  const circleStyle = isDark ? styles.circleDark : styles.circleLight;

  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.circle,
        circleStyle,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <Icon name={icon} size={Math.round(size * 0.44)} color={iconColor} />
    </PressableScale>
  );
}

export function DashboardTopBar({
  searchQuery,
  onSearchChange,
  onPressSettings,
  onPressCreateFolder,
  onPressCreateFile,
  onPressFavorites,
}: DashboardTopBarProps): ReactElement {
  const { t } = useTranslation();
  const tokens = useResponsiveTokens();
  const { mode } = useTheme();
  const isDark = mode === 'dark';

  const controlSize = Math.round(52 * tokens.scale);
  const buttonGap = tokens.spacing('md') + tokens.spacing('xs');

  return (
    <View style={{ gap: tokens.spacing('lg') }}>
      <View style={[styles.actions, { gap: buttonGap }]}>
        <TopBarIconButton
          icon="settings"
          iconColor={ACCENT.settings}
          size={controlSize}
          accessibilityLabel={t('dashboard.topBar.settings')}
          onPress={onPressSettings}
          isDark={isDark}
        />
        <TopBarIconButton
          icon="folder-plus"
          iconColor={ACCENT.folder}
          size={controlSize}
          accessibilityLabel={t('dashboard.topBar.createFolder')}
          onPress={onPressCreateFolder}
          isDark={isDark}
        />
        <TopBarIconButton
          icon="file-plus"
          iconColor={ACCENT.file}
          size={controlSize}
          accessibilityLabel={t('dashboard.topBar.createFile')}
          onPress={onPressCreateFile}
          isDark={isDark}
        />
        <TopBarIconButton
          icon="heart-filled"
          iconColor={ACCENT.heart}
          size={controlSize}
          accessibilityLabel={t('dashboard.topBar.favorites')}
          onPress={onPressFavorites}
          isDark={isDark}
        />
      </View>
      <SearchBar value={searchQuery} onChangeText={onSearchChange} height={controlSize} />
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleLight: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F1F1F3',
    ...shadows.soft,
  },
  circleDark: {
    backgroundColor: '#242426',
    borderWidth: 1,
    borderColor: '#2C2C2E',
    ...shadows.soft,
  },
});
